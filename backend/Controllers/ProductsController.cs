using Kechmara.API.DTOs.Product;
using Kechmara.API.Helpers;
using Kechmara.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Kechmara.API.Controllers;

[ApiController]
[Route("api/products")]
[Produces("application/json")]
public class ProductsController : ControllerBase
{
    private readonly IProductService _products;
    public ProductsController(IProductService products) => _products = products;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] ProductQueryParams query, CancellationToken ct)
    {
        var result = await _products.GetProductsAsync(query, ct);
        return Ok(ApiResponse<PaginatedResult<ProductSummaryDto>>.Ok(result));
    }

    [HttpGet("featured")]
    public async Task<IActionResult> GetFeatured(CancellationToken ct)
    {
        var result = await _products.GetFeaturedProductsAsync(ct);
        return Ok(ApiResponse<List<ProductDto>>.Ok(result));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var product = await _products.GetProductByIdAsync(id, ct);
        if (product is null) return NotFound(ApiResponse.Fail("Product not found."));
        return Ok(ApiResponse<ProductDto>.Ok(product));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateProductRequest req, CancellationToken ct)
    {
        var product = await _products.CreateProductAsync(req, ct);
        return CreatedAtAction(nameof(GetById), new { id = product.Id },
            ApiResponse<ProductDto>.Ok(product, "Product created."));
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProductRequest req, CancellationToken ct)
    {
        var product = await _products.UpdateProductAsync(id, req, ct);
        if (product is null) return NotFound(ApiResponse.Fail("Product not found."));
        return Ok(ApiResponse<ProductDto>.Ok(product, "Product updated."));
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var deleted = await _products.DeleteProductAsync(id, ct);
        if (!deleted) return NotFound(ApiResponse.Fail("Product not found."));
        return Ok(ApiResponse.Ok("Product deleted."));
    }

    // ── Image Upload ──────────────────────────────────────────────────────────
    [HttpPost("upload-image")]
    [Authorize(Roles = "Admin")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UploadImage(IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
            return BadRequest(ApiResponse.Fail("No file provided."));

        var allowed = new[] { ".jpg", ".jpeg", ".png", ".webp", ".gif" };
        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!allowed.Contains(ext))
            return BadRequest(ApiResponse.Fail("Invalid file type. Allowed: jpg, png, webp, gif."));

        if (file.Length > 10 * 1024 * 1024)
            return BadRequest(ApiResponse.Fail("File too large. Max 10 MB."));

        var uploadsDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
        Directory.CreateDirectory(uploadsDir);

        var fileName = $"{Guid.NewGuid()}{ext}";
        var filePath = Path.Combine(uploadsDir, fileName);

        await using var stream = new FileStream(filePath, FileMode.Create);
        await file.CopyToAsync(stream, ct);

        var baseUrl = $"{Request.Scheme}://{Request.Host}";
        var url = $"{baseUrl}/uploads/{fileName}";

        return Ok(ApiResponse<object>.Ok(new { url, fileName }, "Image uploaded."));
    }

    [HttpDelete("upload-image/{fileName}")]
    [Authorize(Roles = "Admin")]
    public IActionResult DeleteImage(string fileName)
    {
        // Strip any directory component to prevent path traversal (e.g. "../../web.config")
        var safeName = Path.GetFileName(fileName);
        if (string.IsNullOrEmpty(safeName))
            return BadRequest(ApiResponse.Fail("Invalid file name."));

        var uploadsDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
        var filePath = Path.Combine(uploadsDir, safeName);
        if (System.IO.File.Exists(filePath)) System.IO.File.Delete(filePath);
        return Ok(ApiResponse.Ok("Image deleted."));
    }
}
