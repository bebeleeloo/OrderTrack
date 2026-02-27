namespace OrderTrack.Api.DTOs;

/// <summary>Product data returned by the API.</summary>
/// <param name="Id">Unique identifier.</param>
/// <param name="Name">Product display name.</param>
/// <param name="Sku">Stock Keeping Unit code.</param>
/// <param name="Category">Product category.</param>
/// <param name="Description">Product description.</param>
/// <param name="Price">Selling price.</param>
/// <param name="CostPrice">Cost / wholesale price.</param>
/// <param name="StockQuantity">Current quantity in stock.</param>
/// <param name="MinStockLevel">Minimum stock level for alerts.</param>
/// <param name="ImageUrl">Product image URL.</param>
public record ProductDto(
    string Id,
    string Name,
    string Sku,
    string Category,
    string Description,
    decimal Price,
    decimal CostPrice,
    int StockQuantity,
    int MinStockLevel,
    string? ImageUrl
);

/// <summary>Payload for creating a new product.</summary>
/// <param name="Name">Product name (required).</param>
/// <param name="Sku">SKU code (required, unique).</param>
/// <param name="Category">Category name.</param>
/// <param name="Description">Description text.</param>
/// <param name="Price">Selling price.</param>
/// <param name="CostPrice">Cost price.</param>
/// <param name="StockQuantity">Initial stock quantity.</param>
/// <param name="MinStockLevel">Minimum stock level for alerts.</param>
/// <param name="ImageUrl">Optional image URL.</param>
public record CreateProductDto(
    string Name,
    string Sku,
    string Category,
    string Description,
    decimal Price,
    decimal CostPrice,
    int StockQuantity,
    int MinStockLevel,
    string? ImageUrl
);

/// <summary>Payload for updating an existing product. Only non-null fields are updated.</summary>
/// <param name="Name">Product name.</param>
/// <param name="Sku">SKU code.</param>
/// <param name="Category">Category name.</param>
/// <param name="Description">Description text.</param>
/// <param name="Price">Selling price.</param>
/// <param name="CostPrice">Cost price.</param>
/// <param name="StockQuantity">Stock quantity.</param>
/// <param name="MinStockLevel">Minimum stock level.</param>
/// <param name="ImageUrl">Image URL.</param>
public record UpdateProductDto(
    string? Name,
    string? Sku,
    string? Category,
    string? Description,
    decimal? Price,
    decimal? CostPrice,
    int? StockQuantity,
    int? MinStockLevel,
    string? ImageUrl
);
