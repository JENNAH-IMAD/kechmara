using Kechmara.API.Data;
using Kechmara.API.DTOs.Cart;
using Kechmara.API.Entities;
using Kechmara.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Kechmara.API.Services;

public class CartService : ICartService
{
    private readonly ApplicationDbContext _ctx;
    public CartService(ApplicationDbContext ctx) => _ctx = ctx;

    // ── Public API ────────────────────────────────────────────────────────────

    /// <summary>
    /// Returns the cart for <paramref name="userId"/>, creating one if it does not yet exist.
    /// </summary>
    public async Task<CartDto> GetCartAsync(Guid userId, CancellationToken ct = default)
    {
        await EnsureCartExistsAsync(userId, ct);
        return await BuildCartDtoAsync(userId, ct);
    }

    /// <summary>
    /// Adds a product (or variant) to the user's cart, incrementing quantity if it is already present.
    /// Throws <see cref="InvalidOperationException"/> if the requested quantity exceeds available stock.
    /// </summary>
    public async Task<CartDto> AddToCartAsync(Guid userId, AddToCartRequest req, CancellationToken ct = default)
    {
        var cartId = await EnsureCartExistsAsync(userId, ct);

        // Load product using AsNoTracking — we never want the Product entity tracked in CartService
        var product = await _ctx.Products
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == req.ProductId && p.IsActive, ct)
            ?? throw new KeyNotFoundException("Product not found or inactive.");

        if (product.StockQuantity < req.Quantity)
            throw new InvalidOperationException($"Only {product.StockQuantity} item(s) in stock.");

        // Query the CartItem directly from the DB (not through a tracked Cart collection)
        var existing = await _ctx.CartItems
            .FirstOrDefaultAsync(i => i.CartId == cartId
                                   && i.ProductId == req.ProductId
                                   && i.VariantId == req.VariantId, ct);

        if (existing is not null)
        {
            var newQty = existing.Quantity + req.Quantity;
            if (newQty > product.StockQuantity)
                throw new InvalidOperationException(
                    $"Cannot add {req.Quantity} more. Only {product.StockQuantity} in stock.");
            existing.Quantity = newQty;
        }
        else
        {
            // Add the CartItem directly — avoids the tracked-collection concurrency trap
            _ctx.CartItems.Add(new CartItem
            {
                CartId      = cartId,
                ProductId   = req.ProductId,
                VariantId   = req.VariantId,
                VariantInfo = req.VariantInfo,
                Quantity    = req.Quantity,
            });
        }

        await _ctx.SaveChangesAsync(ct);
        return await BuildCartDtoAsync(userId, ct);
    }

    /// <summary>
    /// Sets the quantity of a cart item. Passing <c>quantity &lt;= 0</c> removes the item.
    /// </summary>
    public async Task<CartDto> UpdateQuantityAsync(Guid userId, Guid itemId, int quantity, CancellationToken ct = default)
    {
        var cartId = await EnsureCartExistsAsync(userId, ct);

        var item = await _ctx.CartItems
            .FirstOrDefaultAsync(i => i.Id == itemId && i.CartId == cartId, ct)
            ?? throw new KeyNotFoundException("Cart item not found.");

        if (quantity <= 0)
        {
            _ctx.CartItems.Remove(item);
        }
        else
        {
            var product = await _ctx.Products
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.Id == item.ProductId, ct);
            if (product is not null && quantity > product.StockQuantity)
                throw new InvalidOperationException($"Only {product.StockQuantity} in stock.");
            item.Quantity = quantity;
        }

        await _ctx.SaveChangesAsync(ct);
        return await BuildCartDtoAsync(userId, ct);
    }

    /// <summary>Removes a single item from the cart by its ID.</summary>
    public async Task<CartDto> RemoveItemAsync(Guid userId, Guid itemId, CancellationToken ct = default)
    {
        var cartId = await EnsureCartExistsAsync(userId, ct);

        var item = await _ctx.CartItems
            .FirstOrDefaultAsync(i => i.Id == itemId && i.CartId == cartId, ct)
            ?? throw new KeyNotFoundException("Cart item not found.");

        _ctx.CartItems.Remove(item);
        await _ctx.SaveChangesAsync(ct);
        return await BuildCartDtoAsync(userId, ct);
    }

    /// <summary>
    /// Deletes all items from the user's cart using a single bulk-delete statement.
    /// Silently succeeds if no cart exists.
    /// </summary>
    public async Task ClearCartAsync(Guid userId, CancellationToken ct = default)
    {
        var cartId = await _ctx.Carts
            .Where(c => c.UserId == userId)
            .Select(c => c.Id)
            .FirstOrDefaultAsync(ct);

        if (cartId == Guid.Empty) return;

        // ExecuteDeleteAsync issues a single DELETE statement — no entity tracking needed
        await _ctx.CartItems
            .Where(i => i.CartId == cartId)
            .ExecuteDeleteAsync(ct);
    }

    // ── Internals ─────────────────────────────────────────────────────────────

    /// <summary>
    /// Ensures a Cart row exists for this user and returns its ID.
    /// Deliberately does NOT load the Items collection to avoid the
    /// tracked-collection concurrency bug (DbUpdateConcurrencyException).
    /// </summary>
    private async Task<Guid> EnsureCartExistsAsync(Guid userId, CancellationToken ct)
    {
        var userExists = await _ctx.Users.AnyAsync(u => u.Id == userId, ct);
        if (!userExists)
            throw new UnauthorizedAccessException("User not found. Please log in again.");

        var cartId = await _ctx.Carts
            .Where(c => c.UserId == userId)
            .Select(c => c.Id)
            .FirstOrDefaultAsync(ct);

        if (cartId != Guid.Empty) return cartId;

        // No cart yet — create one
        var newCart = new Cart { UserId = userId };
        _ctx.Carts.Add(newCart);
        await _ctx.SaveChangesAsync(ct);
        return newCart.Id;
    }

    /// <summary>
    /// Returns a fully-populated CartDto using a single read-only (AsNoTracking) query.
    /// </summary>
    private async Task<CartDto> BuildCartDtoAsync(Guid userId, CancellationToken ct)
    {
        var cart = await _ctx.Carts
            .AsNoTracking()
            .Include(c => c.Items)
                .ThenInclude(i => i.Product)
                    .ThenInclude(p => p.Images)
            .FirstOrDefaultAsync(c => c.UserId == userId, ct);

        return cart is null ? new CartDto { UserId = userId } : MapToDto(cart);
    }

    private static CartDto MapToDto(Cart cart) => new()
    {
        Id     = cart.Id,
        UserId = cart.UserId,
        Items  = cart.Items.Select(i => new CartItemDto
        {
            Id          = i.Id,
            ProductId   = i.ProductId,
            VariantId   = i.VariantId,
            ProductName = i.Product?.Name ?? string.Empty,
            VariantInfo = i.VariantInfo,
            Price       = i.Product?.DiscountPrice ?? i.Product?.Price ?? 0,
            Quantity    = i.Quantity,
            InStock     = (i.Product?.StockQuantity ?? 0) >= i.Quantity,
            ImageUrl    = i.Product?.Images.FirstOrDefault(img => img.IsMain)?.ImageUrl
                       ?? i.Product?.Images.FirstOrDefault()?.ImageUrl,
        }).ToList(),
    };
}
