using Kechmara.API.DTOs.Order;
using Kechmara.API.Helpers;
using Kechmara.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Kechmara.API.Controllers;

[ApiController]
[Route("api/orders")]
[Produces("application/json")]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orders;
    public OrdersController(IOrderService orders) => _orders = orders;

    // ── Authenticated ─────────────────────────────────────────────────────────
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create([FromBody] CreateOrderRequest req, CancellationToken ct)
    {
        var order = await _orders.CreateOrderAsync(GetUserId(), req, ct);
        return CreatedAtAction(nameof(GetById), new { id = order.Id },
            ApiResponse<OrderDto>.Ok(order, "Order placed successfully."));
    }

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetMine(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken ct = default)
    {
        var orders = await _orders.GetUserOrdersAsync(GetUserId(), page, pageSize, ct);
        return Ok(ApiResponse<PaginatedResult<OrderDto>>.Ok(orders));
    }

    [HttpGet("{id:guid}")]
    [Authorize]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var order = await _orders.GetOrderByIdAsync(id, GetUserId(), ct);
        if (order is null) return NotFound(ApiResponse.Fail("Order not found."));
        return Ok(ApiResponse<OrderDto>.Ok(order));
    }

    [HttpPost("{id:guid}/cancel")]
    [Authorize]
    public async Task<IActionResult> Cancel(Guid id, CancellationToken ct)
    {
        await _orders.CancelOrderAsync(id, GetUserId(), ct);
        return Ok(ApiResponse.Ok("Order cancelled."));
    }

    // ── Guest (no auth required) ──────────────────────────────────────────────
    [HttpPost("guest")]
    [AllowAnonymous]
    public async Task<IActionResult> CreateGuest([FromBody] CreateGuestOrderRequest req, CancellationToken ct)
    {
        var order = await _orders.CreateGuestOrderAsync(req, ct);
        return CreatedAtAction(nameof(GetGuestOrder), new { id = order.Id, email = order.GuestEmail },
            ApiResponse<OrderDto>.Ok(order, "Order placed successfully."));
    }

    [HttpGet("guest/{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetGuestOrder(Guid id, [FromQuery] string email, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(email))
            return BadRequest(ApiResponse.Fail("Email is required."));
        var order = await _orders.GetGuestOrderAsync(id, email, ct);
        if (order is null) return NotFound(ApiResponse.Fail("Order not found."));
        return Ok(ApiResponse<OrderDto>.Ok(order));
    }

    private Guid GetUserId() => Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
}
