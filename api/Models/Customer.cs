namespace OrderTrack.Api.Models;

/// <summary>
/// Represents a customer in the store system.
/// </summary>
public class Customer
{
    /// <summary>Unique identifier.</summary>
    public Guid Id { get; set; }
    /// <summary>Full name of the customer.</summary>
    public string Name { get; set; } = string.Empty;
    /// <summary>Email address.</summary>
    public string Email { get; set; } = string.Empty;
    /// <summary>Phone number.</summary>
    public string Phone { get; set; } = string.Empty;
    /// <summary>Street address.</summary>
    public string Address { get; set; } = string.Empty;
    /// <summary>City name.</summary>
    public string City { get; set; } = string.Empty;
    /// <summary>State abbreviation (e.g. CA, NY).</summary>
    public string State { get; set; } = string.Empty;
    /// <summary>ZIP / postal code.</summary>
    public string Zip { get; set; } = string.Empty;
    /// <summary>Optional internal notes about this customer.</summary>
    public string? Notes { get; set; }

    /// <summary>Orders placed by this customer.</summary>
    public List<Order> Orders { get; set; } = new();
}
