using Kechmara.API.Data;
using Kechmara.API.DTOs.Admin;
using Kechmara.API.Entities;
using Kechmara.API.Helpers;
using Kechmara.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Kechmara.API.Services;

public class AdminService : IAdminService
{
    private readonly ApplicationDbContext _ctx;
    public AdminService(ApplicationDbContext ctx) => _ctx = ctx;

    // ── Dashboard ────────────────────────────────────────────────────────────

    /// <summary>
    /// Returns a full admin dashboard snapshot: revenue totals, order counters,
    /// top-selling products, recent orders, and 12-month revenue chart data.
    /// All monetary aggregates exclude cancelled orders.
    /// </summary>
    public async Task<DashboardDto> GetDashboardAsync(CancellationToken ct = default)
    {
        var totalRevenue = await _ctx.Orders
            .Where(o => o.Status != "Cancelled")
            .SumAsync(o => o.TotalAmount, ct);

        var totalOrders   = await _ctx.Orders.CountAsync(ct);
        var pendingOrders = await _ctx.Orders.CountAsync(o => o.Status == "Pending", ct);
        var totalUsers    = await _ctx.Users.CountAsync(ct);
        var totalProducts = await _ctx.Products.CountAsync(ct);
        var lowStock      = await _ctx.Products.CountAsync(p => p.IsActive && p.StockQuantity <= 10, ct);

        var recentOrders = await _ctx.Orders
            .Include(o => o.User)
            .OrderByDescending(o => o.CreatedAt)
            .Take(8)
            .Select(o => new RecentOrderDto
            {
                Id = o.Id, OrderNumber = o.OrderNumber,
                CustomerName = o.IsGuestOrder ? (o.GuestFirstName + " " + o.GuestLastName) : (o.User != null ? o.User.FirstName + " " + o.User.LastName : "Unknown"),
                TotalAmount = o.TotalAmount, Status = o.Status,
                IsGuestOrder = o.IsGuestOrder, CreatedAt = o.CreatedAt,
            })
            .ToListAsync(ct);

        // Single query for 12-month revenue — replaces the previous 24-round-trip loop
        var monthlyRevenue = await FetchMonthlyRevenueAsync(ct);

        return new DashboardDto
        {
            TotalRevenue = totalRevenue, TotalOrders = totalOrders,
            PendingOrders = pendingOrders, GuestOrders = await _ctx.Orders.CountAsync(o => o.IsGuestOrder, ct),
            TotalUsers = totalUsers, TotalProducts = totalProducts,
            LowStockCount = lowStock,
            TopProducts = await FetchTopProductsAsync(6, ct),
            RecentOrders = recentOrders,
            MonthlyRevenue = monthlyRevenue,
        };
    }

    public async Task<List<LowStockProductDto>> GetLowStockProductsAsync(int threshold = 10, CancellationToken ct = default) =>
        await _ctx.Products
            .Include(p => p.Category)
            .Where(p => p.IsActive && p.StockQuantity <= threshold)
            .OrderBy(p => p.StockQuantity)
            .Select(p => new LowStockProductDto
            {
                Id = p.Id, Name = p.Name, SKU = p.SKU,
                CategoryName = p.Category.Name,
                StockQuantity = p.StockQuantity,
            })
            .ToListAsync(ct);

    /// <summary>
    /// Returns the top <paramref name="count"/> best-selling products ordered by units sold.
    /// Delegates to <see cref="FetchTopProductsAsync"/> to avoid code duplication with the dashboard.
    /// </summary>
    public Task<List<TopProductDto>> GetTopProductsAsync(int count = 5, CancellationToken ct = default)
        => FetchTopProductsAsync(count, ct);

    // ── Users ────────────────────────────────────────────────────────────────
    public async Task<PaginatedResult<AdminUserDto>> GetUsersAsync(int page, int pageSize, string? role, string? search, CancellationToken ct = default)
    {
        var q = _ctx.Users.AsQueryable();
        if (!string.IsNullOrWhiteSpace(role)) q = q.Where(u => u.Role == role);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            q = q.Where(u => u.FirstName.ToLower().Contains(s) || u.LastName.ToLower().Contains(s) || u.Email.ToLower().Contains(s));
        }
        q = q.OrderByDescending(u => u.CreatedAt);
        var projected = q.Select(u => new AdminUserDto
        {
            Id = u.Id, FirstName = u.FirstName, LastName = u.LastName, Email = u.Email,
            PhoneNumber = u.PhoneNumber, Role = u.Role, IsEmailVerified = u.IsEmailVerified,
            OrderCount = u.Orders.Count(), TotalSpent = u.Orders.Where(o => o.Status != "Cancelled").Sum(o => (decimal?)o.TotalAmount) ?? 0,
            CreatedAt = u.CreatedAt,
        });
        return await projected.ToPaginatedAsync(page, pageSize, ct);
    }

    public async Task<AdminUserDto?> GetUserByIdAsync(Guid id, CancellationToken ct = default) =>
        await _ctx.Users.Where(u => u.Id == id).Select(u => new AdminUserDto
        {
            Id = u.Id, FirstName = u.FirstName, LastName = u.LastName, Email = u.Email,
            PhoneNumber = u.PhoneNumber, Role = u.Role, IsEmailVerified = u.IsEmailVerified,
            OrderCount = u.Orders.Count(), TotalSpent = u.Orders.Where(o => o.Status != "Cancelled").Sum(o => (decimal?)o.TotalAmount) ?? 0,
            CreatedAt = u.CreatedAt,
        }).FirstOrDefaultAsync(ct);

    public async Task<AdminUserDto> CreateUserAsync(CreateAdminUserRequest req, CancellationToken ct = default)
    {
        if (await _ctx.Users.AnyAsync(u => u.Email == req.Email.ToLower(), ct))
            throw new InvalidOperationException("Email already in use.");
        var user = new User
        {
            FirstName = req.FirstName.Trim(), LastName = req.LastName.Trim(),
            Email = req.Email.ToLower().Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            PhoneNumber = req.PhoneNumber, Role = req.Role, IsEmailVerified = true,
        };
        _ctx.Users.Add(user);
        await _ctx.SaveChangesAsync(ct);
        return (await GetUserByIdAsync(user.Id, ct))!;
    }

    public async Task<AdminUserDto?> UpdateUserAsync(Guid id, UpdateAdminUserRequest req, CancellationToken ct = default)
    {
        var user = await _ctx.Users.FindAsync(new object[] { id }, ct);
        if (user is null) return null;
        if (req.FirstName is not null) user.FirstName = req.FirstName.Trim();
        if (req.LastName is not null) user.LastName = req.LastName.Trim();
        if (req.PhoneNumber is not null) user.PhoneNumber = req.PhoneNumber;
        if (req.Role is not null) user.Role = req.Role;
        if (req.IsEmailVerified.HasValue) user.IsEmailVerified = req.IsEmailVerified.Value;
        if (!string.IsNullOrWhiteSpace(req.Password)) user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password);
        await _ctx.SaveChangesAsync(ct);
        return await GetUserByIdAsync(id, ct);
    }

    public async Task<bool> DeleteUserAsync(Guid id, CancellationToken ct = default)
    {
        var user = await _ctx.Users.FindAsync(new object[] { id }, ct);
        if (user is null) return false;
        _ctx.Users.Remove(user);
        await _ctx.SaveChangesAsync(ct);
        return true;
    }

    // ── Coupons ──────────────────────────────────────────────────────────────
    public async Task<List<CouponDto>> GetCouponsAsync(CancellationToken ct = default) =>
        await _ctx.Coupons.OrderByDescending(c => c.CreatedAt)
            .Select(c => new CouponDto
            {
                Id = c.Id, Code = c.Code, DiscountPercentage = c.DiscountPercentage,
                ExpirationDate = c.ExpirationDate, IsActive = c.IsActive,
                MaxUsage = c.MaxUsage, UsageCount = c.UsageCount, CreatedAt = c.CreatedAt,
            }).ToListAsync(ct);

    public async Task<CouponDto> CreateCouponAsync(CreateCouponRequest req, CancellationToken ct = default)
    {
        var code = req.Code.ToUpper().Trim();
        if (await _ctx.Coupons.AnyAsync(c => c.Code == code, ct))
            throw new InvalidOperationException($"Coupon code '{code}' already exists.");
        var coupon = new Coupon
        {
            Code = code, DiscountPercentage = req.DiscountPercentage,
            ExpirationDate = req.ExpirationDate, IsActive = req.IsActive, MaxUsage = req.MaxUsage,
        };
        _ctx.Coupons.Add(coupon);
        await _ctx.SaveChangesAsync(ct);
        return new CouponDto { Id = coupon.Id, Code = coupon.Code, DiscountPercentage = coupon.DiscountPercentage, ExpirationDate = coupon.ExpirationDate, IsActive = coupon.IsActive, MaxUsage = coupon.MaxUsage, UsageCount = coupon.UsageCount, CreatedAt = coupon.CreatedAt };
    }

    public async Task<CouponDto?> ToggleCouponAsync(Guid id, CancellationToken ct = default)
    {
        var coupon = await _ctx.Coupons.FindAsync(new object[] { id }, ct);
        if (coupon is null) return null;
        coupon.IsActive = !coupon.IsActive;
        await _ctx.SaveChangesAsync(ct);
        return new CouponDto { Id = coupon.Id, Code = coupon.Code, DiscountPercentage = coupon.DiscountPercentage, ExpirationDate = coupon.ExpirationDate, IsActive = coupon.IsActive, MaxUsage = coupon.MaxUsage, UsageCount = coupon.UsageCount, CreatedAt = coupon.CreatedAt };
    }

    public async Task<bool> DeleteCouponAsync(Guid id, CancellationToken ct = default)
    {
        var coupon = await _ctx.Coupons.FindAsync(new object[] { id }, ct);
        if (coupon is null) return false;
        _ctx.Coupons.Remove(coupon);
        await _ctx.SaveChangesAsync(ct);
        return true;
    }

    // ── Stock ────────────────────────────────────────────────────────────────
    public async Task<bool> UpdateStockAsync(Guid productId, int quantity, CancellationToken ct = default)
    {
        var product = await _ctx.Products.FindAsync(new object[] { productId }, ct);
        if (product is null) return false;
        product.StockQuantity = quantity;
        await _ctx.SaveChangesAsync(ct);
        return true;
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    /// <summary>
    /// Fetches the top <paramref name="count"/> best-selling products with their cover images.
    /// Uses a single grouped DB query for sales data, then loads images in a small loop
    /// (acceptable because <paramref name="count"/> is always ≤ 10).
    /// Shared by <see cref="GetDashboardAsync"/> and <see cref="GetTopProductsAsync"/> to avoid
    /// code duplication.
    /// </summary>
    private async Task<List<TopProductDto>> FetchTopProductsAsync(int count, CancellationToken ct)
    {
        var items = await _ctx.OrderItems
            .GroupBy(i => new { i.ProductId, i.ProductName })
            .Select(g => new
            {
                g.Key.ProductId, g.Key.ProductName,
                TotalSold = g.Sum(x => x.Quantity),
                Revenue   = g.Sum(x => x.Price * x.Quantity),
            })
            .OrderByDescending(x => x.TotalSold)
            .Take(count)
            .ToListAsync(ct);

        var result = new List<TopProductDto>();
        foreach (var tp in items)
        {
            var img = await _ctx.ProductImages
                .Where(i => i.ProductId == tp.ProductId)
                .Select(i => i.ImageUrl)
                .FirstOrDefaultAsync(ct);
            result.Add(new TopProductDto
            {
                Id = tp.ProductId, Name = tp.ProductName,
                TotalSold = tp.TotalSold, Revenue = tp.Revenue, ImageUrl = img,
            });
        }
        return result;
    }

    /// <summary>
    /// Returns monthly revenue and order counts for the last 12 calendar months using a
    /// single <c>GROUP BY</c> query — replacing the previous loop that issued 24 DB round-trips.
    /// Months with no orders are filled with zeros so the chart always spans exactly 12 months.
    /// </summary>
    private async Task<List<MonthlyRevenueDto>> FetchMonthlyRevenueAsync(CancellationToken ct)
    {
        var now    = DateTime.UtcNow;
        var cutoff = new DateTime(now.AddMonths(-11).Year, now.AddMonths(-11).Month, 1);

        var rawData = await _ctx.Orders
            .Where(o => o.CreatedAt >= cutoff)
            .GroupBy(o => new { o.CreatedAt.Year, o.CreatedAt.Month })
            .Select(g => new
            {
                g.Key.Year,
                g.Key.Month,
                Revenue = g.Where(o => o.Status != "Cancelled").Sum(o => (decimal?)o.TotalAmount) ?? 0,
                Orders  = g.Count(),
            })
            .ToListAsync(ct);

        var result = new List<MonthlyRevenueDto>();
        for (int i = 11; i >= 0; i--)
        {
            var d   = now.AddMonths(-i);
            var row = rawData.FirstOrDefault(r => r.Year == d.Year && r.Month == d.Month);
            result.Add(new MonthlyRevenueDto
            {
                Month     = d.Month, Year = d.Year,
                MonthName = d.ToString("MMM"),
                Revenue   = row?.Revenue ?? 0,
                Orders    = row?.Orders  ?? 0,
            });
        }
        return result;
    }
}
