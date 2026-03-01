using Kechmara.API.DTOs.Auth;
using Kechmara.API.DTOs.Product;
using Kechmara.API.DTOs.Cart;
using Kechmara.API.DTOs.Order;
using Kechmara.API.DTOs.Payment;
using Kechmara.API.DTOs.Admin;
using Kechmara.API.Helpers;

namespace Kechmara.API.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default);
    Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct = default);
    Task<AuthResponse> RefreshTokenAsync(string refreshToken, CancellationToken ct = default);
    Task LogoutAsync(Guid userId, CancellationToken ct = default);
    Task<bool> ForgotPasswordAsync(string email, CancellationToken ct = default);
}

public interface IProductService
{
    Task<PaginatedResult<ProductSummaryDto>> GetProductsAsync(ProductQueryParams query, CancellationToken ct = default);
    Task<PaginatedResult<ProductSummaryDto>> GetAllProductsAdminAsync(ProductQueryParams query, CancellationToken ct = default);
    Task<ProductDto?> GetProductByIdAsync(Guid id, CancellationToken ct = default);
    Task<ProductDto> CreateProductAsync(CreateProductRequest request, CancellationToken ct = default);
    Task<ProductDto?> UpdateProductAsync(Guid id, UpdateProductRequest request, CancellationToken ct = default);
    Task<bool> DeleteProductAsync(Guid id, CancellationToken ct = default);
    Task<List<ProductDto>> GetFeaturedProductsAsync(CancellationToken ct = default);
}

public interface ICategoryService
{
    Task<List<CategoryDto>> GetAllAsync(CancellationToken ct = default);
    Task<CategoryDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<CategoryDto> CreateAsync(CreateCategoryRequest request, CancellationToken ct = default);
    Task<CategoryDto?> UpdateAsync(Guid id, CreateCategoryRequest request, CancellationToken ct = default);
    Task<bool> DeleteAsync(Guid id, CancellationToken ct = default);
}

public interface ICartService
{
    Task<CartDto> GetCartAsync(Guid userId, CancellationToken ct = default);
    Task<CartDto> AddToCartAsync(Guid userId, AddToCartRequest request, CancellationToken ct = default);
    Task<CartDto> UpdateQuantityAsync(Guid userId, Guid itemId, int quantity, CancellationToken ct = default);
    Task<CartDto> RemoveItemAsync(Guid userId, Guid itemId, CancellationToken ct = default);
    Task ClearCartAsync(Guid userId, CancellationToken ct = default);
}

public interface IOrderService
{
    Task<OrderDto> CreateOrderAsync(Guid userId, CreateOrderRequest request, CancellationToken ct = default);
    Task<OrderDto> CreateGuestOrderAsync(CreateGuestOrderRequest request, CancellationToken ct = default);
    Task<OrderDto?> GetGuestOrderAsync(Guid id, string email, CancellationToken ct = default);
    Task<PaginatedResult<OrderDto>> GetUserOrdersAsync(Guid userId, int page, int pageSize, CancellationToken ct = default);
    Task<OrderDto?> GetOrderByIdAsync(Guid id, Guid userId, CancellationToken ct = default);
    Task<bool> CancelOrderAsync(Guid orderId, Guid userId, CancellationToken ct = default);
    Task<OrderDto?> UpdateStatusAsync(Guid orderId, UpdateOrderStatusRequest request, CancellationToken ct = default);
    Task<PaginatedResult<OrderDto>> GetAllOrdersAsync(int page, int pageSize, string? status, CancellationToken ct = default);
}

public interface IPaymentService
{
    Task<PaymentIntentResponse> CreatePaymentIntentAsync(Guid orderId, CancellationToken ct = default);
    Task<bool> ConfirmPaymentAsync(ConfirmPaymentRequest request, CancellationToken ct = default);
    Task<PaymentDto?> GetPaymentByOrderAsync(Guid orderId, CancellationToken ct = default);
}

public interface IAdminService
{
    Task<DashboardDto> GetDashboardAsync(CancellationToken ct = default);
    Task<List<LowStockProductDto>> GetLowStockProductsAsync(int threshold = 10, CancellationToken ct = default);
    Task<List<TopProductDto>> GetTopProductsAsync(int count = 5, CancellationToken ct = default);
    Task<PaginatedResult<AdminUserDto>> GetUsersAsync(int page, int pageSize, string? role, string? search, CancellationToken ct = default);
    Task<AdminUserDto?> GetUserByIdAsync(Guid id, CancellationToken ct = default);
    Task<AdminUserDto> CreateUserAsync(CreateAdminUserRequest request, CancellationToken ct = default);
    Task<AdminUserDto?> UpdateUserAsync(Guid id, UpdateAdminUserRequest request, CancellationToken ct = default);
    Task<bool> DeleteUserAsync(Guid id, CancellationToken ct = default);
    Task<List<CouponDto>> GetCouponsAsync(CancellationToken ct = default);
    Task<CouponDto> CreateCouponAsync(CreateCouponRequest request, CancellationToken ct = default);
    Task<CouponDto?> ToggleCouponAsync(Guid id, CancellationToken ct = default);
    Task<bool> DeleteCouponAsync(Guid id, CancellationToken ct = default);
    Task<bool> UpdateStockAsync(Guid productId, int quantity, CancellationToken ct = default);
}
