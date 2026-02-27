using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderTrack.Api.Data;
using OrderTrack.Api.DTOs;
using OrderTrack.Api.Models;

namespace OrderTrack.Api.Controllers;

/// <summary>
/// Manages the product inventory.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ProductsController(AppDbContext db) => _db = db;

    /// <summary>Returns all products, optionally filtered by search term and/or category.</summary>
    /// <param name="search">Search by name, SKU or description.</param>
    /// <param name="category">Filter by category. Use "All" or omit to return all categories.</param>
    [HttpGet]
    [ProducesResponseType(typeof(List<ProductDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<List<ProductDto>>> GetAll(
        [FromQuery] string? search,
        [FromQuery] string? category)
    {
        var query = _db.Products.AsQueryable();

        if (!string.IsNullOrWhiteSpace(category) && category != "All")
            query = query.Where(p => p.Category == category);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(p =>
                p.Name.ToLower().Contains(s) ||
                p.Sku.ToLower().Contains(s) ||
                p.Description.ToLower().Contains(s));
        }

        var products = await query.ToListAsync();
        return products.Select(ToDto).ToList();
    }

    /// <summary>Returns a single product by ID.</summary>
    /// <param name="id">Product GUID.</param>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProductDto>> GetById(Guid id)
    {
        var product = await _db.Products.FindAsync(id);
        if (product is null) return NotFound();
        return ToDto(product);
    }

    /// <summary>Creates a new product.</summary>
    /// <param name="dto">Product data.</param>
    /// <returns>The newly created product.</returns>
    [HttpPost]
    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status201Created)]
    public async Task<ActionResult<ProductDto>> Create(CreateProductDto dto)
    {
        var product = new Product
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            Sku = dto.Sku,
            Category = dto.Category,
            Description = dto.Description,
            Price = dto.Price,
            CostPrice = dto.CostPrice,
            StockQuantity = dto.StockQuantity,
            MinStockLevel = dto.MinStockLevel,
            ImageUrl = dto.ImageUrl
        };

        _db.Products.Add(product);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = product.Id }, ToDto(product));
    }

    /// <summary>Updates an existing product.</summary>
    /// <param name="id">Product GUID.</param>
    /// <param name="dto">Fields to update (non-null values only).</param>
    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProductDto>> Update(Guid id, UpdateProductDto dto)
    {
        var product = await _db.Products.FindAsync(id);
        if (product is null) return NotFound();

        if (dto.Name is not null) product.Name = dto.Name;
        if (dto.Sku is not null) product.Sku = dto.Sku;
        if (dto.Category is not null) product.Category = dto.Category;
        if (dto.Description is not null) product.Description = dto.Description;
        if (dto.Price.HasValue) product.Price = dto.Price.Value;
        if (dto.CostPrice.HasValue) product.CostPrice = dto.CostPrice.Value;
        if (dto.StockQuantity.HasValue) product.StockQuantity = dto.StockQuantity.Value;
        if (dto.MinStockLevel.HasValue) product.MinStockLevel = dto.MinStockLevel.Value;
        if (dto.ImageUrl is not null) product.ImageUrl = dto.ImageUrl;

        await _db.SaveChangesAsync();
        return ToDto(product);
    }

    /// <summary>Deletes a product by ID.</summary>
    /// <param name="id">Product GUID.</param>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id)
    {
        var product = await _db.Products.FindAsync(id);
        if (product is null) return NotFound();

        _db.Products.Remove(product);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static ProductDto ToDto(Product p) => new(
        Id: p.Id.ToString(),
        Name: p.Name,
        Sku: p.Sku,
        Category: p.Category,
        Description: p.Description,
        Price: p.Price,
        CostPrice: p.CostPrice,
        StockQuantity: p.StockQuantity,
        MinStockLevel: p.MinStockLevel,
        ImageUrl: p.ImageUrl
    );
}
