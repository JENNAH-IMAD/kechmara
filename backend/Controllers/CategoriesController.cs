using Kechmara.API.DTOs.Product;
using Kechmara.API.Helpers;
using Kechmara.API.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Kechmara.API.Controllers;

[ApiController]
[Route("api/categories")]
[Produces("application/json")]
public class CategoriesController : ControllerBase
{
    private readonly ICategoryService _cats;
    public CategoriesController(ICategoryService cats) => _cats = cats;

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var result = await _cats.GetAllAsync(ct);
        return Ok(ApiResponse<List<CategoryDto>>.Ok(result));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var cat = await _cats.GetByIdAsync(id, ct);
        if (cat is null) return NotFound(ApiResponse.Fail("Category not found."));
        return Ok(ApiResponse<CategoryDto>.Ok(cat));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateCategoryRequest req, CancellationToken ct)
    {
        var cat = await _cats.CreateAsync(req, ct);
        return CreatedAtAction(nameof(GetById), new { id = cat.Id }, ApiResponse<CategoryDto>.Ok(cat, "Category created."));
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(Guid id, [FromBody] CreateCategoryRequest req, CancellationToken ct)
    {
        var cat = await _cats.UpdateAsync(id, req, ct);
        if (cat is null) return NotFound(ApiResponse.Fail("Category not found."));
        return Ok(ApiResponse<CategoryDto>.Ok(cat, "Category updated."));
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var deleted = await _cats.DeleteAsync(id, ct);
        if (!deleted) return NotFound(ApiResponse.Fail("Category not found."));
        return Ok(ApiResponse.Ok("Category deleted."));
    }
}
