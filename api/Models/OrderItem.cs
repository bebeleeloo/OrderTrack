namespace OrderTrack.Api.Models;

/// <summary>
/// Represents a single line item within an order.
/// </summary>
public class OrderItem
{
    /// <summary>Unique identifier.</summary>
    public Guid Id { get; set; }
    /// <summary>ID of the parent order.</summary>
    public Guid OrderId { get; set; }
    /// <summary>ID of the product.</summary>
    public Guid ProductId { get; set; }
    /// <summary>Product name snapshot at the time of order.</summary>
    public string ProductName { get; set; } = string.Empty;
    /// <summary>Quantity ordered.</summary>
    public int Quantity { get; set; }
    /// <summary>Unit price at the time of order.</summary>
    public decimal UnitPrice { get; set; }
    /// <summary>Discount applied to this line item.</summary>
    public decimal Discount { get; set; }
    /// <summary>Total for this line item (unitPrice * quantity - discount).</summary>
    public decimal Total { get; set; }

    /// <summary>Parent order.</summary>
    public Order Order { get; set; } = null!;
    /// <summary>Referenced product.</summary>
    public Product Product { get; set; } = null!;
}
