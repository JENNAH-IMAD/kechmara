using Kechmara.API.Data;
using Kechmara.API.DTOs.Product;
using Kechmara.API.Entities;
using Kechmara.API.Helpers;
using Kechmara.API.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Kechmara.API.Services;

public class ProductService : IProductService
{
    private readonly ApplicationDbContext _ctx;
    public ProductService(ApplicationDbContext ctx) => _ctx = ctx;

    public async Task<PaginatedResult<ProductSummaryDto>> GetProductsAsync(ProductQueryParams q, CancellationToken ct = default)
    {
        var query = _ctx.Products.Include(p => p.Images).Include(p => p.Category).Where(p => p.IsActive);
        return await ApplyFiltersAndProject(query, q, ct);
    }

    public async Task<PaginatedResult<ProductSummaryDto>> GetAllProductsAdminAsync(ProductQueryParams q, CancellationToken ct = default)
    {
        // Admin sees ALL products including inactive
        var query = _ctx.Products.Include(p => p.Images).Include(p => p.Category).AsQueryable();
        return await ApplyFiltersAndProject(query, q, ct);
    }

    private static async Task<PaginatedResult<ProductSummaryDto>> ApplyFiltersAndProject(
        IQueryable<Product> query, ProductQueryParams q, CancellationToken ct)
    {
        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var s = q.Search.ToLower();
            query = query.Where(p => p.Name.ToLower().Contains(s) || p.Description.ToLower().Contains(s)
                || (p.Brand != null && p.Brand.ToLower().Contains(s)));
        }
        if (q.CategoryId.HasValue) query = query.Where(p => p.CategoryId == q.CategoryId.Value);
        if (q.MinPrice.HasValue)   query = query.Where(p => (p.DiscountPrice ?? p.Price) >= q.MinPrice.Value);
        if (q.MaxPrice.HasValue)   query = query.Where(p => (p.DiscountPrice ?? p.Price) <= q.MaxPrice.Value);
        if (q.IsFeatured.HasValue) query = query.Where(p => p.IsFeatured == q.IsFeatured.Value);
        if (q.InStock.HasValue && q.InStock.Value) query = query.Where(p => p.StockQuantity > 0);
        if (!string.IsNullOrWhiteSpace(q.Brand))    query = query.Where(p => p.Brand     != null && p.Brand.ToLower()    == q.Brand.ToLower());
        if (!string.IsNullOrWhiteSpace(q.Gender))   query = query.Where(p => p.Gender    != null && p.Gender.ToLower()   == q.Gender.ToLower());
        if (!string.IsNullOrWhiteSpace(q.Material)) query = query.Where(p => p.Material  != null && p.Material.ToLower() == q.Material.ToLower());

        query = (q.SortBy?.ToLower(), q.SortOrder?.ToLower()) switch
        {
            ("price", "asc") => query.OrderBy(p => p.DiscountPrice ?? p.Price),
            ("price", _)     => query.OrderByDescending(p => p.DiscountPrice ?? p.Price),
            ("rating", _)    => query.OrderByDescending(p => p.Rating),
            ("name", "desc") => query.OrderByDescending(p => p.Name),
            ("name", _)      => query.OrderBy(p => p.Name),
            _                => query.OrderByDescending(p => p.CreatedAt),
        };

        var projected = query.Select(p => new ProductSummaryDto
        {
            Id            = p.Id,
            Name          = p.Name,
            Price         = p.Price,
            DiscountPrice = p.DiscountPrice,
            Rating        = p.Rating,
            ReviewCount   = p.ReviewCount,
            InStock       = p.StockQuantity > 0,
            StockQuantity = p.StockQuantity,
            SKU           = p.SKU,
            Brand         = p.Brand,
            Gender        = p.Gender,
            Material      = p.Material,
            IsFeatured    = p.IsFeatured,
            IsActive      = p.IsActive,
            CategoryName  = p.Category.Name,
            CategoryId    = p.CategoryId,
            CreatedAt     = p.CreatedAt,
            MainImageUrl  = p.Images.Where(i => i.IsMain).Select(i => i.ImageUrl).FirstOrDefault()
                         ?? p.Images.Select(i => i.ImageUrl).FirstOrDefault(),
        });
        return await projected.ToPaginatedAsync(q.Page, q.PageSize, ct);
    }

    public async Task<ProductDto?> GetProductByIdAsync(Guid id, CancellationToken ct = default)
    {
        var p = await _ctx.Products.Include(x => x.Images).Include(x => x.Category)
            .FirstOrDefaultAsync(x => x.Id == id, ct);
        return p is null ? null : MapToDto(p);
    }

    public async Task<List<ProductDto>> GetFeaturedProductsAsync(CancellationToken ct = default)
    {
        var products = await _ctx.Products.Include(x => x.Images).Include(x => x.Category)
            .Where(p => p.IsActive && p.IsFeatured).OrderByDescending(p => p.Rating).Take(8).ToListAsync(ct);
        return products.Select(MapToDto).ToList();
    }

    public async Task<ProductDto> CreateProductAsync(CreateProductRequest req, CancellationToken ct = default)
    {
        // Auto-generate SKU if empty
        var sku = string.IsNullOrWhiteSpace(req.SKU)
            ? $"KM-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(1000, 9999)}"
            : req.SKU.Trim().ToUpper();

        // Ensure SKU unique
        if (await _ctx.Products.AnyAsync(p => p.SKU == sku, ct))
            sku = $"{sku}-{Random.Shared.Next(100, 999)}";

        var product = new Product
        {
            Name = req.Name.Trim(), Description = req.Description.Trim(),
            Price = req.Price, DiscountPrice = req.DiscountPrice,
            StockQuantity = req.StockQuantity, SKU = sku,
            Brand = req.Brand?.Trim(), Gender = req.Gender, Material = req.Material,
            IsFeatured = req.IsFeatured, IsActive = req.IsActive, CategoryId = req.CategoryId,
        };
        for (int i = 0; i < req.ImageUrls.Count; i++)
            product.Images.Add(new ProductImage { ImageUrl = req.ImageUrls[i], IsMain = i == 0 });

        _ctx.Products.Add(product);
        await _ctx.SaveChangesAsync(ct);
        return (await GetProductByIdAsync(product.Id, ct))!;
    }

    public async Task<ProductDto?> UpdateProductAsync(Guid id, UpdateProductRequest req, CancellationToken ct = default)
    {
        var product = await _ctx.Products.Include(x => x.Images).Include(x => x.Category)
            .FirstOrDefaultAsync(x => x.Id == id, ct);
        if (product is null) return null;

        if (req.Name is not null) product.Name = req.Name.Trim();
        if (req.Description is not null) product.Description = req.Description.Trim();
        if (req.Price.HasValue) product.Price = req.Price.Value;
        if (req.DiscountPrice.HasValue) product.DiscountPrice = req.DiscountPrice == 0 ? null : req.DiscountPrice.Value;
        if (req.StockQuantity.HasValue) product.StockQuantity = req.StockQuantity.Value;
        if (req.SKU is not null) product.SKU = req.SKU.Trim().ToUpper();
        if (req.Brand is not null) product.Brand = req.Brand.Trim();
        if (req.Gender is not null) product.Gender = req.Gender;
        if (req.Material is not null) product.Material = req.Material;
        if (req.IsFeatured.HasValue) product.IsFeatured = req.IsFeatured.Value;
        if (req.IsActive.HasValue) product.IsActive = req.IsActive.Value;
        if (req.CategoryId.HasValue) product.CategoryId = req.CategoryId.Value;

        // Update images if provided
        if (req.ImageUrls is not null)
        {
            _ctx.ProductImages.RemoveRange(product.Images);
            product.Images.Clear();
            for (int i = 0; i < req.ImageUrls.Count; i++)
                product.Images.Add(new ProductImage { ProductId = product.Id, ImageUrl = req.ImageUrls[i], IsMain = i == 0 });
        }

        product.UpdatedAt = DateTime.UtcNow;
        await _ctx.SaveChangesAsync(ct);
        return MapToDto(product);
    }

    public async Task<bool> DeleteProductAsync(Guid id, CancellationToken ct = default)
    {
        var product = await _ctx.Products.FindAsync(new object[] { id }, ct);
        if (product is null) return false;
        _ctx.Products.Remove(product);
        await _ctx.SaveChangesAsync(ct);
        return true;
    }

    private static ProductDto MapToDto(Product p) => new()
    {
        Id = p.Id, Name = p.Name, Description = p.Description, Price = p.Price,
        DiscountPrice = p.DiscountPrice, StockQuantity = p.StockQuantity, SKU = p.SKU,
        Brand = p.Brand, Gender = p.Gender, Material = p.Material,
        Rating = p.Rating, ReviewCount = p.ReviewCount,
        IsFeatured = p.IsFeatured, IsActive = p.IsActive, CategoryId = p.CategoryId,
        CategoryName = p.Category?.Name ?? string.Empty, CreatedAt = p.CreatedAt,
        Images = p.Images.Select(i => new ProductImageDto { Id = i.Id, ImageUrl = i.ImageUrl, IsMain = i.IsMain }).ToList(),
    };
}

public class CategoryService : ICategoryService
{
    private readonly ApplicationDbContext _ctx;
    public CategoryService(ApplicationDbContext ctx) => _ctx = ctx;

    public async Task<List<CategoryDto>> GetAllAsync(CancellationToken ct = default) =>
        await _ctx.Categories.Select(c => new CategoryDto
        {
            Id = c.Id, Name = c.Name, Description = c.Description, ImageUrl = c.ImageUrl,
            ProductCount = c.Products.Count(p => p.IsActive),
        }).OrderBy(c => c.Name).ToListAsync(ct);

    public async Task<CategoryDto?> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        await _ctx.Categories.Where(c => c.Id == id).Select(c => new CategoryDto
        {
            Id = c.Id, Name = c.Name, Description = c.Description, ImageUrl = c.ImageUrl,
            ProductCount = c.Products.Count(p => p.IsActive),
        }).FirstOrDefaultAsync(ct);

    public async Task<CategoryDto> CreateAsync(CreateCategoryRequest req, CancellationToken ct = default)
    {
        var cat = new Category { Name = req.Name.Trim(), Description = req.Description?.Trim(), ImageUrl = req.ImageUrl };
        _ctx.Categories.Add(cat); await _ctx.SaveChangesAsync(ct);
        return (await GetByIdAsync(cat.Id, ct))!;
    }

    public async Task<CategoryDto?> UpdateAsync(Guid id, CreateCategoryRequest req, CancellationToken ct = default)
    {
        var cat = await _ctx.Categories.FindAsync(new object[] { id }, ct);
        if (cat is null) return null;
        cat.Name = req.Name.Trim(); cat.Description = req.Description?.Trim(); cat.ImageUrl = req.ImageUrl;
        await _ctx.SaveChangesAsync(ct);
        return await GetByIdAsync(id, ct);
    }

    public async Task<bool> DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var cat = await _ctx.Categories.FindAsync(new object[] { id }, ct);
        if (cat is null) return false;
        _ctx.Categories.Remove(cat);
        await _ctx.SaveChangesAsync(ct);
        return true;
    }
}
