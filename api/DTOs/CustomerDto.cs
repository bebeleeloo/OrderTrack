namespace OrderTrack.Api.DTOs;

/// <summary>Customer data returned by the API.</summary>
/// <param name="Id">Unique identifier.</param>
/// <param name="Name">Full name.</param>
/// <param name="Email">Email address.</param>
/// <param name="Phone">Phone number.</param>
/// <param name="Address">Street address.</param>
/// <param name="City">City.</param>
/// <param name="State">State abbreviation.</param>
/// <param name="Zip">ZIP code.</param>
/// <param name="Notes">Internal notes.</param>
/// <param name="TotalOrders">Number of orders placed by this customer.</param>
/// <param name="TotalSpent">Total amount spent across all orders.</param>
public record CustomerDto(
    string Id,
    string Name,
    string Email,
    string Phone,
    string Address,
    string City,
    string State,
    string Zip,
    string? Notes,
    int TotalOrders,
    decimal TotalSpent
);

/// <summary>Payload for creating a new customer.</summary>
/// <param name="Name">Full name (required).</param>
/// <param name="Email">Email address (required).</param>
/// <param name="Phone">Phone number.</param>
/// <param name="Address">Street address.</param>
/// <param name="City">City.</param>
/// <param name="State">State abbreviation.</param>
/// <param name="Zip">ZIP code.</param>
/// <param name="Notes">Optional internal notes.</param>
public record CreateCustomerDto(
    string Name,
    string Email,
    string Phone,
    string Address,
    string City,
    string State,
    string Zip,
    string? Notes
);

/// <summary>Payload for updating an existing customer. Only non-null fields are updated.</summary>
/// <param name="Name">Full name.</param>
/// <param name="Email">Email address.</param>
/// <param name="Phone">Phone number.</param>
/// <param name="Address">Street address.</param>
/// <param name="City">City.</param>
/// <param name="State">State abbreviation.</param>
/// <param name="Zip">ZIP code.</param>
/// <param name="Notes">Internal notes.</param>
public record UpdateCustomerDto(
    string? Name,
    string? Email,
    string? Phone,
    string? Address,
    string? City,
    string? State,
    string? Zip,
    string? Notes
);
