using System.Text.Json.Serialization;

namespace OrderTrack.Api.Models;

/// <summary>
/// Represents the lifecycle status of an order.
/// </summary>
public enum OrderStatus
{
    /// <summary>Order has been created but not yet processed.</summary>
    Pending,
    /// <summary>Order is currently being processed.</summary>
    Processing,
    /// <summary>Order has been fulfilled and completed.</summary>
    Completed,
    /// <summary>Order was cancelled before completion.</summary>
    Cancelled,
    /// <summary>Order was completed but later refunded.</summary>
    Refunded
}

/// <summary>
/// Represents the payment method used for an order.
/// </summary>
public enum PaymentMethod
{
    /// <summary>Cash payment.</summary>
    Cash,
    /// <summary>Credit card payment.</summary>
    [JsonStringEnumMemberName("Credit Card")]
    CreditCard,
    /// <summary>Debit card payment.</summary>
    [JsonStringEnumMemberName("Debit Card")]
    DebitCard,
    /// <summary>Bank wire transfer.</summary>
    [JsonStringEnumMemberName("Bank Transfer")]
    BankTransfer,
    /// <summary>Payment by check.</summary>
    Check,
    /// <summary>Other payment method.</summary>
    Other
}
