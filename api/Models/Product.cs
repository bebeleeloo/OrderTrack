namespace OrderTrack.Api.Models;

/// <summary>
/// Represents a product in the store inventory.
/// </summary>
public class Product
{
    /// <summary>Unique identifier.</summary>
    public Guid Id { get; set; }
    /// <summary>Product display name.</summary>
    public string Name { get; set; } = string.Empty;
    /// <summary>Stock Keeping Unit code (unique).</summary>
    public string Sku { get; set; } = string.Empty;
    /// <summary>Product category (e.g. Electronics, Clothing).</summary>
    public string Category { get; set; } = string.Empty;
    /// <summary>Product description.</summary>
    public string Description { get; set; } = string.Empty;
    /// <summary>Selling price.</summary>
    public decimal Price { get; set; }
    /// <summary>Cost / wholesale price.</summary>
    public decimal CostPrice { get; set; }
    /// <summary>Current quantity in stock.</summary>
    public int StockQuantity { get; set; }
    /// <summary>Minimum stock level before low-stock alert.</summary>
    public int MinStockLevel { get; set; }
    /// <summary>Optional URL of the product image.</summary>
    public string? ImageUrl { get; set; }
}
