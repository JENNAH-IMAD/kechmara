using Kechmara.API.Data;
using Kechmara.API.DTOs.Order;
using Kechmara.API.DTOs.Payment;
using Kechmara.API.Entities;
using Kechmara.API.Helpers;
using Kechmara.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Kechmara.API.Services;

public class OrderService : IOrderService
{
    private readonly ApplicationDbContext _ctx;
    private readonly ILogger<OrderService> _logger;

    public OrderService(ApplicationDbContext ctx, ILogger<OrderService> logger)
    { _ctx = ctx; _logger = logger; }

    // ── Authenticated order ──────────────────────────────────────────────────

    /// <summary>
    /// Creates an order from the authenticated user's server-side cart.
    /// Validates stock, applies an optional coupon, deducts stock quantities,
    /// clears the cart, and persists a pending <see cref="Payment"/> record.
    /// </summary>
    public async Task<OrderDto> CreateOrderAsync(Guid userId, CreateOrderRequest req, CancellationToken ct = default)
    {
        var cart = await _ctx.Carts
            .Include(c => c.Items).ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId, ct)
            ?? throw new InvalidOperationException("Cart not found or empty.");

        if (!cart.Items.Any())
            throw new InvalidOperationException("Cannot place order with an empty cart.");

        foreach (var item in cart.Items)
            if (item.Product.StockQuantity < item.Quantity)
                throw new InvalidOperationException($"'{item.Product.Name}' only has {item.Product.StockQuantity} in stock.");

        decimal subtotal = cart.Items.Sum(i => (i.Product.DiscountPrice ?? i.Product.Price) * i.Quantity);
        decimal discount = await ApplyCouponAsync(req.CouponCode, subtotal, ct);
        decimal shipping = req.ShippingCost > 0 ? req.ShippingCost : 12m;
        decimal total = subtotal - discount + shipping;

        var order = new Order
        {
            OrderNumber = GenerateOrderNumber(),
            UserId = userId, IsGuestOrder = false,
            TotalAmount = total, ShippingCost = shipping,
            ShippingAddress = req.ShippingAddress, PaymentMethod = req.PaymentMethod,
            CouponCode = req.CouponCode?.ToUpper(),
            DiscountAmount = discount > 0 ? discount : null,
            Notes = req.Notes, Status = "Pending", PaymentStatus = "Unpaid",
        };

        foreach (var item in cart.Items)
        {
            order.Items.Add(new OrderItem
            {
                ProductId = item.ProductId, Quantity = item.Quantity,
                Price = item.Product.DiscountPrice ?? item.Product.Price,
                ProductName = item.Product.Name,
            });
            item.Product.StockQuantity -= item.Quantity;
        }

        _ctx.Orders.Add(order);
        _ctx.CartItems.RemoveRange(cart.Items);
        AddPaymentRecord(order, total);
        await _ctx.SaveChangesAsync(ct);

        _logger.LogInformation("Order {Number} created for user {UserId}", order.OrderNumber, userId);
        return await LoadOrderDtoAsync(order.Id, ct);
    }

    // ── Guest order ──────────────────────────────────────────────────────────

    /// <summary>
    /// Creates an order for an unauthenticated guest from the supplied item list.
    /// Validates product availability, applies an optional coupon, deducts stock,
    /// and persists a pending <see cref="Payment"/> record.
    /// </summary>
    public async Task<OrderDto> CreateGuestOrderAsync(CreateGuestOrderRequest req, CancellationToken ct = default)
    {
        if (!req.Items.Any())
            throw new InvalidOperationException("Order must have at least one item.");

        var productIds = req.Items.Select(i => i.ProductId).Distinct().ToList();
        var products = await _ctx.Products
            .Where(p => productIds.Contains(p.Id) && p.IsActive)
            .ToListAsync(ct);

        foreach (var item in req.Items)
        {
            var product = products.FirstOrDefault(p => p.Id == item.ProductId)
                ?? throw new KeyNotFoundException($"Product not found.");
            if (product.StockQuantity < item.Quantity)
                throw new InvalidOperationException($"'{product.Name}' only has {product.StockQuantity} in stock.");
        }

        decimal subtotal = req.Items.Sum(i =>
        {
            var p = products.First(x => x.Id == i.ProductId);
            return (p.DiscountPrice ?? p.Price) * i.Quantity;
        });
        decimal discount = await ApplyCouponAsync(req.CouponCode, subtotal, ct);
        decimal shipping = req.ShippingCost > 0 ? req.ShippingCost : 12m;
        decimal total = subtotal - discount + shipping;

        var order = new Order
        {
            OrderNumber = GenerateOrderNumber(),
            UserId = null, IsGuestOrder = true,
            GuestEmail = req.GuestEmail.ToLower().Trim(),
            GuestFirstName = req.GuestFirstName.Trim(),
            GuestLastName = req.GuestLastName.Trim(),
            GuestPhone = req.GuestPhone,
            TotalAmount = total, ShippingCost = shipping,
            ShippingAddress = req.ShippingAddress, PaymentMethod = req.PaymentMethod,
            CouponCode = req.CouponCode?.ToUpper(),
            DiscountAmount = discount > 0 ? discount : null,
            Notes = req.Notes, Status = "Pending", PaymentStatus = "Unpaid",
        };

        foreach (var item in req.Items)
        {
            var product = products.First(p => p.Id == item.ProductId);
            order.Items.Add(new OrderItem
            {
                ProductId = item.ProductId, Quantity = item.Quantity,
                Price = product.DiscountPrice ?? product.Price,
                ProductName = product.Name,
            });
            product.StockQuantity -= item.Quantity;
        }

        _ctx.Orders.Add(order);
        AddPaymentRecord(order, total);
        await _ctx.SaveChangesAsync(ct);

        _logger.LogInformation("Guest order {Number} for {Email}", order.OrderNumber, req.GuestEmail);
        return await LoadOrderDtoAsync(order.Id, ct);
    }

    public async Task<OrderDto?> GetGuestOrderAsync(Guid id, string email, CancellationToken ct = default)
    {
        var order = await _ctx.Orders.AsNoTracking()
            .Include(o => o.Items).Include(o => o.Payment)
            .FirstOrDefaultAsync(o => o.Id == id && o.IsGuestOrder
                && o.GuestEmail != null && o.GuestEmail == email.ToLower().Trim(), ct);
        if (order is null) return null;
        var images = await LoadItemImagesAsync([order], ct);
        return MapToDto(order, images);
    }

    public async Task<PaginatedResult<OrderDto>> GetUserOrdersAsync(Guid userId, int page, int pageSize, CancellationToken ct = default)
    {
        var total = await _ctx.Orders.CountAsync(o => o.UserId == userId, ct);
        var orders = await _ctx.Orders.AsNoTracking()
            .Include(o => o.Items).Include(o => o.Payment).Include(o => o.User)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .ToListAsync(ct);
        var images = await LoadItemImagesAsync(orders, ct);
        return new PaginatedResult<OrderDto>
        {
            Items = orders.Select(o => MapToDto(o, images)).ToList(),
            TotalCount = total, Page = page, PageSize = pageSize,
        };
    }

    public async Task<OrderDto?> GetOrderByIdAsync(Guid id, Guid userId, CancellationToken ct = default)
    {
        var query = _ctx.Orders.AsNoTracking()
            .Include(o => o.Items).Include(o => o.Payment).Include(o => o.User).AsQueryable();
        if (userId != Guid.Empty) query = query.Where(o => o.UserId == userId);
        var order = await query.FirstOrDefaultAsync(o => o.Id == id, ct);
        if (order is null) return null;
        var images = await LoadItemImagesAsync([order], ct);
        return MapToDto(order, images);
    }

    public async Task<bool> CancelOrderAsync(Guid orderId, Guid userId, CancellationToken ct = default)
    {
        var order = await _ctx.Orders.Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId, ct)
            ?? throw new KeyNotFoundException("Order not found.");
        if (order.Status is "Shipped" or "Delivered")
            throw new InvalidOperationException("Cannot cancel a shipped or delivered order.");
        order.Status = "Cancelled"; order.UpdatedAt = DateTime.UtcNow;
        foreach (var item in order.Items)
        {
            var p = await _ctx.Products.FindAsync(new object[] { item.ProductId }, ct);
            if (p is not null) p.StockQuantity += item.Quantity;
        }
        await _ctx.SaveChangesAsync(ct);
        return true;
    }

    public async Task<OrderDto?> UpdateStatusAsync(Guid orderId, UpdateOrderStatusRequest req, CancellationToken ct = default)
    {
        // Load only the Order scalar data — Items/Payment are not needed for the mutation
        var order = await _ctx.Orders.FirstOrDefaultAsync(o => o.Id == orderId, ct);
        if (order is null) return null;
        order.Status = req.Status; order.UpdatedAt = DateTime.UtcNow;
        if (req.PaymentStatus is not null) order.PaymentStatus = req.PaymentStatus;
        if (req.TrackingNumber is not null) order.TrackingNumber = req.TrackingNumber;
        await _ctx.SaveChangesAsync(ct);
        return await LoadOrderDtoAsync(orderId, ct);
    }

    public async Task<PaginatedResult<OrderDto>> GetAllOrdersAsync(int page, int pageSize, string? status, CancellationToken ct = default)
    {
        var q = _ctx.Orders.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(status)) q = q.Where(o => o.Status == status);
        var total = await q.CountAsync(ct);
        var orders = await q.Include(o => o.Items).Include(o => o.Payment).Include(o => o.User)
            .OrderByDescending(o => o.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .ToListAsync(ct);
        var images = await LoadItemImagesAsync(orders, ct);
        return new PaginatedResult<OrderDto>
        {
            Items = orders.Select(o => MapToDto(o, images)).ToList(),
            TotalCount = total, Page = page, PageSize = pageSize,
        };
    }

    // ── Helpers ──────────────────────────────────────────────────────────────
    private async Task<decimal> ApplyCouponAsync(string? code, decimal subtotal, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(code)) return 0;
        var coupon = await _ctx.Coupons.FirstOrDefaultAsync(
            c => c.Code == code.ToUpper() && c.IsActive && c.ExpirationDate > DateTime.UtcNow
              && (c.MaxUsage == null || c.UsageCount < c.MaxUsage), ct)
            ?? throw new InvalidOperationException("Invalid or expired coupon code.");
        coupon.UsageCount++;
        return Math.Round(subtotal * (coupon.DiscountPercentage / 100), 2);
    }

    private void AddPaymentRecord(Order order, decimal total)
    {
        _ctx.Payments.Add(new Payment
        {
            OrderId = order.Id,
            PaymentProvider = order.PaymentMethod == "CashOnDelivery" ? "CashOnDelivery" : "Online",
            Amount = total, Status = "Pending",
        });
    }

    /// <summary>
    /// Loads the order with all sub-entities and maps it to a DTO including product images.
    /// Used after create/update mutations so the caller always receives a fully-populated response.
    /// </summary>
    private async Task<OrderDto> LoadOrderDtoAsync(Guid id, CancellationToken ct)
    {
        var order = await _ctx.Orders.AsNoTracking()
            .Include(o => o.Items).Include(o => o.Payment).Include(o => o.User)
            .FirstAsync(o => o.Id == id, ct);
        var images = await LoadItemImagesAsync([order], ct);
        return MapToDto(order, images);
    }

    /// <summary>
    /// Builds a dictionary of <c>ProductId → cover image URL</c> for all items across the
    /// supplied orders using a single DB query. Products that have no image map to <c>null</c>.
    /// </summary>
    private async Task<Dictionary<Guid, string?>> LoadItemImagesAsync(IEnumerable<Order> orders, CancellationToken ct)
    {
        var productIds = orders
            .SelectMany(o => o.Items)
            .Select(i => i.ProductId)
            .Distinct()
            .ToList();

        if (productIds.Count == 0) return new();

        return await _ctx.ProductImages
            .Where(img => productIds.Contains(img.ProductId))
            .GroupBy(img => img.ProductId)
            .Select(g => new
            {
                ProductId = g.Key,
                ImageUrl  = g.OrderByDescending(img => img.IsMain).Select(img => img.ImageUrl).FirstOrDefault(),
            })
            .ToDictionaryAsync(x => x.ProductId, x => x.ImageUrl, ct);
    }

    private static string GenerateOrderNumber() =>
        $"KM-{DateTime.UtcNow:yyyy}-{Random.Shared.Next(100000, 999999)}";

    /// <summary>
    /// Pure mapping from <see cref="Order"/> entity to <see cref="OrderDto"/>.
    /// Pass the optional <paramref name="images"/> lookup to populate <c>OrderItemDto.ImageUrl</c>;
    /// omit it (or pass null) to leave image URLs as null.
    /// </summary>
    private static OrderDto MapToDto(Order o, IReadOnlyDictionary<Guid, string?>? images = null) => new()
    {
        Id = o.Id, OrderNumber = o.OrderNumber, TotalAmount = o.TotalAmount,
        Status = o.Status, PaymentStatus = o.PaymentStatus,
        ShippingAddress = o.ShippingAddress, PaymentMethod = o.PaymentMethod,
        ShippingCost = o.ShippingCost,
        CouponCode = o.CouponCode, DiscountAmount = o.DiscountAmount, Notes = o.Notes,
        TrackingNumber = o.TrackingNumber,
        IsGuestOrder = o.IsGuestOrder,
        GuestEmail = o.GuestEmail,
        GuestName = o.IsGuestOrder ? $"{o.GuestFirstName} {o.GuestLastName}".Trim() : null,
        CustomerName = o.IsGuestOrder
            ? $"{o.GuestFirstName} {o.GuestLastName}".Trim()
            : o.User != null ? $"{o.User.FirstName} {o.User.LastName}".Trim() : "Unknown",
        CustomerEmail = o.IsGuestOrder ? o.GuestEmail : o.User?.Email,
        CreatedAt = o.CreatedAt,
        Items = o.Items.Select(i => new OrderItemDto
        {
            Id = i.Id, ProductId = i.ProductId, ProductName = i.ProductName,
            Quantity = i.Quantity, Price = i.Price,
            ImageUrl = images?.GetValueOrDefault(i.ProductId),
        }).ToList(),
        Payment = o.Payment is null ? null : new PaymentDto
        {
            Id = o.Payment.Id, OrderId = o.Payment.OrderId,
            PaymentProvider = o.Payment.PaymentProvider,
            TransactionId = o.Payment.TransactionId,
            Amount = o.Payment.Amount, Status = o.Payment.Status,
            CreatedAt = o.Payment.CreatedAt,
        },
    };
}
