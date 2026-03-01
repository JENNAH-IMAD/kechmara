using Kechmara.API.DTOs.Admin;
using Kechmara.API.DTOs.Order;
using Kechmara.API.DTOs.Product;
using Kechmara.API.Helpers;
using Kechmara.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Kechmara.API.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
[Produces("application/json")]
public class AdminController : ControllerBase
{
    private readonly IAdminService _admin;
    private readonly IOrderService _orders;
    private readonly IProductService _products;

    public AdminController(IAdminService admin, IOrderService orders, IProductService products)
    {
        _admin = admin; _orders = orders; _products = products;
    }

    // ── Dashboard ─────────────────────────────────────────────────────────────
    [HttpGet("dashboard")]
    public async Task<IActionResult> Dashboard(CancellationToken ct)
    {
        var data = await _admin.GetDashboardAsync(ct);
        return Ok(ApiResponse<DashboardDto>.Ok(data));
    }

    // ── Orders ────────────────────────────────────────────────────────────────
    [HttpGet("orders")]
    public async Task<IActionResult> GetOrders(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20,
        [FromQuery] string? status = null, CancellationToken ct = default)
    {
        var orders = await _orders.GetAllOrdersAsync(page, pageSize, status, ct);
        return Ok(ApiResponse<PaginatedResult<OrderDto>>.Ok(orders));
    }

    [HttpGet("orders/{id:guid}")]
    public async Task<IActionResult> GetOrder(Guid id, CancellationToken ct)
    {
        var order = await _orders.GetOrderByIdAsync(id, Guid.Empty, ct);
        if (order is null) return NotFound(ApiResponse.Fail("Order not found."));
        return Ok(ApiResponse<OrderDto>.Ok(order));
    }

    [HttpPatch("orders/{id:guid}/status")]
    public async Task<IActionResult> UpdateOrderStatus(Guid id, [FromBody] UpdateOrderStatusRequest req, CancellationToken ct)
    {
        var order = await _orders.UpdateStatusAsync(id, req, ct);
        if (order is null) return NotFound(ApiResponse.Fail("Order not found."));
        return Ok(ApiResponse<OrderDto>.Ok(order, "Order status updated."));
    }

    // ── Products (admin — includes inactive) ──────────────────────────────────
    [HttpGet("products")]
    public async Task<IActionResult> GetProducts([FromQuery] ProductQueryParams query, CancellationToken ct)
    {
        var result = await _products.GetAllProductsAdminAsync(query, ct);
        return Ok(ApiResponse<PaginatedResult<ProductSummaryDto>>.Ok(result));
    }

    // ── Inventory ─────────────────────────────────────────────────────────────
    [HttpGet("inventory/low-stock")]
    public async Task<IActionResult> LowStock([FromQuery] int threshold = 10, CancellationToken ct = default)
    {
        var products = await _admin.GetLowStockProductsAsync(threshold, ct);
        return Ok(ApiResponse<List<LowStockProductDto>>.Ok(products));
    }

    [HttpPatch("inventory/stock/{productId:guid}")]
    public async Task<IActionResult> UpdateStock(Guid productId, [FromBody] UpdateStockRequest req, CancellationToken ct)
    {
        var ok = await _admin.UpdateStockAsync(productId, req.Quantity, ct);
        if (!ok) return NotFound(ApiResponse.Fail("Product not found."));
        return Ok(ApiResponse.Ok("Stock updated."));
    }

    // ── Analytics ─────────────────────────────────────────────────────────────
    [HttpGet("analytics/top-products")]
    public async Task<IActionResult> TopProducts([FromQuery] int count = 10, CancellationToken ct = default)
    {
        var products = await _admin.GetTopProductsAsync(count, ct);
        return Ok(ApiResponse<List<TopProductDto>>.Ok(products));
    }

    // ── Users ─────────────────────────────────────────────────────────────────
    [HttpGet("users")]
    public async Task<IActionResult> GetUsers(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 20,
        [FromQuery] string? role = null, [FromQuery] string? search = null,
        CancellationToken ct = default)
    {
        var users = await _admin.GetUsersAsync(page, pageSize, role, search, ct);
        return Ok(ApiResponse<PaginatedResult<AdminUserDto>>.Ok(users));
    }

    [HttpGet("users/{id:guid}")]
    public async Task<IActionResult> GetUser(Guid id, CancellationToken ct)
    {
        var user = await _admin.GetUserByIdAsync(id, ct);
        if (user is null) return NotFound(ApiResponse.Fail("User not found."));
        return Ok(ApiResponse<AdminUserDto>.Ok(user));
    }

    [HttpPost("users")]
    public async Task<IActionResult> CreateUser([FromBody] CreateAdminUserRequest req, CancellationToken ct)
    {
        var user = await _admin.CreateUserAsync(req, ct);
        return CreatedAtAction(nameof(GetUser), new { id = user.Id }, ApiResponse<AdminUserDto>.Ok(user, "User created."));
    }

    [HttpPut("users/{id:guid}")]
    public async Task<IActionResult> UpdateUser(Guid id, [FromBody] UpdateAdminUserRequest req, CancellationToken ct)
    {
        var user = await _admin.UpdateUserAsync(id, req, ct);
        if (user is null) return NotFound(ApiResponse.Fail("User not found."));
        return Ok(ApiResponse<AdminUserDto>.Ok(user, "User updated."));
    }

    [HttpDelete("users/{id:guid}")]
    public async Task<IActionResult> DeleteUser(Guid id, CancellationToken ct)
    {
        var ok = await _admin.DeleteUserAsync(id, ct);
        if (!ok) return NotFound(ApiResponse.Fail("User not found."));
        return Ok(ApiResponse.Ok("User deleted."));
    }

    // ── Coupons ───────────────────────────────────────────────────────────────
    [HttpGet("coupons")]
    public async Task<IActionResult> GetCoupons(CancellationToken ct)
    {
        var coupons = await _admin.GetCouponsAsync(ct);
        return Ok(ApiResponse<List<CouponDto>>.Ok(coupons));
    }

    [HttpPost("coupons")]
    public async Task<IActionResult> CreateCoupon([FromBody] CreateCouponRequest req, CancellationToken ct)
    {
        var coupon = await _admin.CreateCouponAsync(req, ct);
        return Ok(ApiResponse<CouponDto>.Ok(coupon, "Coupon created."));
    }

    [HttpPost("coupons/{id:guid}/toggle")]
    public async Task<IActionResult> ToggleCoupon(Guid id, CancellationToken ct)
    {
        var coupon = await _admin.ToggleCouponAsync(id, ct);
        if (coupon is null) return NotFound(ApiResponse.Fail("Coupon not found."));
        return Ok(ApiResponse<CouponDto>.Ok(coupon, "Coupon toggled."));
    }

    [HttpDelete("coupons/{id:guid}")]
    public async Task<IActionResult> DeleteCoupon(Guid id, CancellationToken ct)
    {
        var ok = await _admin.DeleteCouponAsync(id, ct);
        if (!ok) return NotFound(ApiResponse.Fail("Coupon not found."));
        return Ok(ApiResponse.Ok("Coupon deleted."));
    }

    // ── Categories ───────────────────────────────────────────────────────────
    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories([FromServices] ICategoryService cats, CancellationToken ct)
    {
        var result = await cats.GetAllAsync(ct);
        return Ok(ApiResponse<List<CategoryDto>>.Ok(result));
    }

    [HttpPost("categories")]
    public async Task<IActionResult> CreateCategory([FromServices] ICategoryService cats, [FromBody] CreateCategoryRequest req, CancellationToken ct)
    {
        var cat = await cats.CreateAsync(req, ct);
        return Ok(ApiResponse<CategoryDto>.Ok(cat, "Category created."));
    }

    [HttpPut("categories/{id:guid}")]
    public async Task<IActionResult> UpdateCategory([FromServices] ICategoryService cats, Guid id, [FromBody] CreateCategoryRequest req, CancellationToken ct)
    {
        var cat = await cats.UpdateAsync(id, req, ct);
        if (cat is null) return NotFound(ApiResponse.Fail("Category not found."));
        return Ok(ApiResponse<CategoryDto>.Ok(cat, "Category updated."));
    }

    [HttpDelete("categories/{id:guid}")]
    public async Task<IActionResult> DeleteCategory([FromServices] ICategoryService cats, Guid id, CancellationToken ct)
    {
        var ok = await cats.DeleteAsync(id, ct);
        if (!ok) return NotFound(ApiResponse.Fail("Category not found."));
        return Ok(ApiResponse.Ok("Category deleted."));
    }
}
