namespace OrderTrack.Api.DTOs;

/// <summary>Order data returned by the API.</summary>
/// <param name="Id">Unique identifier.</param>
/// <param name="CustomerId">ID of the customer.</param>
/// <param name="OrderDate">ISO 8601 date string.</param>
/// <param name="Items">Line items in this order.</param>
/// <param name="Status">Order status (Pending, Processing, Completed, Cancelled, Refunded).</param>
/// <param name="Total">Total amount.</param>
/// <param name="Tax">Tax amount.</param>
/// <param name="Discount">Discount amount.</param>
/// <param name="Notes">Optional notes.</param>
/// <param name="PaymentMethod">Payment method used.</param>
/// <param name="InvoiceNumber">Invoice number (e.g. INV-1001).</param>
public record OrderDto(
    string Id,
    string CustomerId,
    string OrderDate,
    List<OrderItemDto> Items,
    string Status,
    decimal Total,
    decimal Tax,
    decimal Discount,
    string? Notes,
    string PaymentMethod,
    string? InvoiceNumber
);

/// <summary>Order line item data.</summary>
/// <param name="Id">Unique identifier.</param>
/// <param name="ProductId">ID of the product.</param>
/// <param name="ProductName">Product name at the time of order.</param>
/// <param name="Quantity">Quantity ordered.</param>
/// <param name="UnitPrice">Unit price at the time of order.</param>
/// <param name="Discount">Discount on this item.</param>
/// <param name="Total">Line item total.</param>
public record OrderItemDto(
    string Id,
    string ProductId,
    string ProductName,
    int Quantity,
    decimal UnitPrice,
    decimal Discount,
    decimal Total
);

/// <summary>Payload for creating a new order.</summary>
/// <param name="CustomerId">ID of the customer placing the order.</param>
/// <param name="OrderDate">Optional order date (defaults to now).</param>
/// <param name="Items">Line items to include.</param>
/// <param name="Status">Initial order status.</param>
/// <param name="Total">Computed total amount.</param>
/// <param name="Tax">Tax amount.</param>
/// <param name="Discount">Discount amount.</param>
/// <param name="Notes">Optional notes.</param>
/// <param name="PaymentMethod">Payment method.</param>
/// <param name="InvoiceNumber">Optional invoice number.</param>
public record CreateOrderDto(
    string CustomerId,
    string? OrderDate,
    List<CreateOrderItemDto> Items,
    string Status,
    decimal Total,
    decimal Tax,
    decimal Discount,
    string? Notes,
    string PaymentMethod,
    string? InvoiceNumber
);

/// <summary>Line item data for order creation.</summary>
/// <param name="ProductId">Product ID.</param>
/// <param name="ProductName">Product name.</param>
/// <param name="Quantity">Quantity.</param>
/// <param name="UnitPrice">Unit price.</param>
/// <param name="Discount">Discount.</param>
/// <param name="Total">Line total.</param>
public record CreateOrderItemDto(
    string ProductId,
    string ProductName,
    int Quantity,
    decimal UnitPrice,
    decimal Discount,
    decimal Total
);

/// <summary>Payload for updating an existing order. Only non-null fields are updated.</summary>
/// <param name="Status">New order status.</param>
/// <param name="Notes">Updated notes.</param>
/// <param name="PaymentMethod">Updated payment method.</param>
/// <param name="Discount">Updated discount.</param>
public record UpdateOrderDto(
    string? Status,
    string? Notes,
    string? PaymentMethod,
    decimal? Discount
);
