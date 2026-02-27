namespace OrderTrack.Api.Models;

/// <summary>
/// Represents a customer order.
/// </summary>
public class Order
{
    /// <summary>Unique identifier.</summary>
    public Guid Id { get; set; }
    /// <summary>ID of the customer who placed this order.</summary>
    public Guid CustomerId { get; set; }
    /// <summary>Date and time when the order was placed (UTC).</summary>
    public DateTime OrderDate { get; set; }
    /// <summary>Current status of the order.</summary>
    public OrderStatus Status { get; set; }
    /// <summary>Total amount including tax minus discount.</summary>
    public decimal Total { get; set; }
    /// <summary>Tax amount applied to this order.</summary>
    public decimal Tax { get; set; }
    /// <summary>Discount amount applied to this order.</summary>
    public decimal Discount { get; set; }
    /// <summary>Optional notes about this order.</summary>
    public string? Notes { get; set; }
    /// <summary>Payment method used.</summary>
    public PaymentMethod PaymentMethod { get; set; }
    /// <summary>Invoice number (e.g. INV-1001).</summary>
    public string? InvoiceNumber { get; set; }

    /// <summary>Customer who placed this order.</summary>
    public Customer Customer { get; set; } = null!;
    /// <summary>Line items in this order.</summary>
    public List<OrderItem> Items { get; set; } = new();
}
