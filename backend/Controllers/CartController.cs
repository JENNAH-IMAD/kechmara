using Kechmara.API.DTOs.Cart;
using Kechmara.API.Helpers;
using Kechmara.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Kechmara.API.Controllers;

[ApiController]
[Route("api/cart")]
[Authorize]
[Produces("application/json")]
public class CartController : ControllerBase
{
    private readonly ICartService _cart;
    public CartController(ICartService cart) => _cart = cart;

    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        var cart = await _cart.GetCartAsync(GetUserId(), ct);
        return Ok(ApiResponse<CartDto>.Ok(cart));
    }

    [HttpPost("items")]
    public async Task<IActionResult> AddItem([FromBody] AddToCartRequest req, CancellationToken ct)
    {
        var cart = await _cart.AddToCartAsync(GetUserId(), req, ct); 
        return Ok(ApiResponse<CartDto>.Ok(cart, "Item added to cart."));
    }

    [HttpPut("items/{itemId:guid}")]
    public async Task<IActionResult> UpdateItem(Guid itemId, [FromBody] UpdateCartItemRequest req, CancellationToken ct)
    {
        var cart = await _cart.UpdateQuantityAsync(GetUserId(), itemId, req.Quantity, ct);
        return Ok(ApiResponse<CartDto>.Ok(cart, "Cart updated."));
    }

    [HttpDelete("items/{itemId:guid}")]
    public async Task<IActionResult> RemoveItem(Guid itemId, CancellationToken ct)
    {
        var cart = await _cart.RemoveItemAsync(GetUserId(), itemId, ct);
        return Ok(ApiResponse<CartDto>.Ok(cart, "Item removed."));
    }

    [HttpDelete]
    public async Task<IActionResult> Clear(CancellationToken ct)
    {
        await _cart.ClearCartAsync(GetUserId(), ct);
        return Ok(ApiResponse.Ok("Cart cleared."));
    }

    private Guid GetUserId() => Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
}
