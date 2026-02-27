using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderTrack.Api.Data;
using OrderTrack.Api.DTOs;
using OrderTrack.Api.Models;

namespace OrderTrack.Api.Controllers;

/// <summary>
/// Manages customer orders.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class OrdersController : ControllerBase
{
    private readonly AppDbContext _db;

    public OrdersController(AppDbContext db) => _db = db;

    /// <summary>Returns all orders, optionally filtered by status and/or search term.</summary>
    /// <param name="search">Search by order ID, customer ID, invoice number or total.</param>
    /// <param name="status">Filter by status. Use "All" or omit to return all statuses.</param>
    [HttpGet]
    [ProducesResponseType(typeof(List<OrderDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<List<OrderDto>>> GetAll(
        [FromQuery] string? search,
        [FromQuery] string? status)
    {
        var query = _db.Orders.Include(o => o.Items).AsQueryable();

        if (!string.IsNullOrWhiteSpace(status) && status != "All")
        {
            if (Enum.TryParse<OrderStatus>(status, out var parsed))
                query = query.Where(o => o.Status == parsed);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(o =>
                o.Id.ToString().ToLower().Contains(s) ||
                o.CustomerId.ToString().ToLower().Contains(s) ||
                (o.InvoiceNumber != null && o.InvoiceNumber.ToLower().Contains(s)) ||
                o.Total.ToString().Contains(s));
        }

        var orders = await query.OrderByDescending(o => o.OrderDate).ToListAsync();
        return orders.Select(ToDto).ToList();
    }

    /// <summary>Returns a single order by ID, including its line items.</summary>
    /// <param name="id">Order GUID.</param>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(OrderDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<OrderDto>> GetById(Guid id)
    {
        var order = await _db.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.Id == id);
        if (order is null) return NotFound();
        return ToDto(order);
    }

    /// <summary>Creates a new order with line items.</summary>
    /// <param name="dto">Order data including items.</param>
    /// <returns>The newly created order.</returns>
    [HttpPost]
    [ProducesResponseType(typeof(OrderDto), StatusCodes.Status201Created)]
    public async Task<ActionResult<OrderDto>> Create(CreateOrderDto dto)
    {
        var order = new Order
        {
            Id = Guid.NewGuid(),
            CustomerId = Guid.Parse(dto.CustomerId),
            OrderDate = dto.OrderDate is not null ? DateTime.Parse(dto.OrderDate).ToUniversalTime() : DateTime.UtcNow,
            Status = Enum.Parse<OrderStatus>(dto.Status),
            Total = dto.Total,
            Tax = dto.Tax,
            Discount = dto.Discount,
            Notes = dto.Notes,
            PaymentMethod = Enum.Parse<PaymentMethod>(dto.PaymentMethod.Replace(" ", "")),
            InvoiceNumber = dto.InvoiceNumber,
            Items = dto.Items.Select(i => new OrderItem
            {
                Id = Guid.NewGuid(),
                ProductId = Guid.Parse(i.ProductId),
                ProductName = i.ProductName,
                Quantity = i.Quantity,
                UnitPrice = i.UnitPrice,
                Discount = i.Discount,
                Total = i.Total
            }).ToList()
        };

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = order.Id }, ToDto(order));
    }

    /// <summary>Updates an existing order (status, notes, payment method, discount).</summary>
    /// <param name="id">Order GUID.</param>
    /// <param name="dto">Fields to update (non-null values only).</param>
    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(OrderDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<OrderDto>> Update(Guid id, UpdateOrderDto dto)
    {
        var order = await _db.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.Id == id);
        if (order is null) return NotFound();

        if (dto.Status is not null) order.Status = Enum.Parse<OrderStatus>(dto.Status);
        if (dto.Notes is not null) order.Notes = dto.Notes;
        if (dto.PaymentMethod is not null) order.PaymentMethod = Enum.Parse<PaymentMethod>(dto.PaymentMethod.Replace(" ", ""));
        if (dto.Discount.HasValue) order.Discount = dto.Discount.Value;

        await _db.SaveChangesAsync();
        return ToDto(order);
    }

    /// <summary>Deletes an order and all its line items.</summary>
    /// <param name="id">Order GUID.</param>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id)
    {
        var order = await _db.Orders.FindAsync(id);
        if (order is null) return NotFound();

        _db.Orders.Remove(order);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static OrderDto ToDto(Order o) => new(
        Id: o.Id.ToString(),
        CustomerId: o.CustomerId.ToString(),
        OrderDate: o.OrderDate.ToString("o"),
        Items: o.Items.Select(i => new OrderItemDto(
            Id: i.Id.ToString(),
            ProductId: i.ProductId.ToString(),
            ProductName: i.ProductName,
            Quantity: i.Quantity,
            UnitPrice: i.UnitPrice,
            Discount: i.Discount,
            Total: i.Total
        )).ToList(),
        Status: o.Status.ToString(),
        Total: o.Total,
        Tax: o.Tax,
        Discount: o.Discount,
        Notes: o.Notes,
        PaymentMethod: o.PaymentMethod switch
        {
            Models.PaymentMethod.CreditCard => "Credit Card",
            Models.PaymentMethod.DebitCard => "Debit Card",
            Models.PaymentMethod.BankTransfer => "Bank Transfer",
            _ => o.PaymentMethod.ToString()
        },
        InvoiceNumber: o.InvoiceNumber
    );
}
