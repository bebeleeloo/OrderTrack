using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderTrack.Api.Data;
using OrderTrack.Api.DTOs;
using OrderTrack.Api.Models;

namespace OrderTrack.Api.Controllers;

/// <summary>
/// Manages customer records.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class CustomersController : ControllerBase
{
    private readonly AppDbContext _db;

    public CustomersController(AppDbContext db) => _db = db;

    /// <summary>Returns all customers, optionally filtered by a search term.</summary>
    /// <param name="search">Search by name, email, phone or city.</param>
    /// <returns>List of customers.</returns>
    [HttpGet]
    [ProducesResponseType(typeof(List<CustomerDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<List<CustomerDto>>> GetAll([FromQuery] string? search)
    {
        var query = _db.Customers.Include(c => c.Orders).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(c =>
                c.Name.ToLower().Contains(s) ||
                c.Email.ToLower().Contains(s) ||
                c.Phone.Contains(s) ||
                c.City.ToLower().Contains(s));
        }

        var customers = await query.ToListAsync();
        return customers.Select(ToDto).ToList();
    }

    /// <summary>Returns a single customer by ID.</summary>
    /// <param name="id">Customer GUID.</param>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(CustomerDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CustomerDto>> GetById(Guid id)
    {
        var customer = await _db.Customers.Include(c => c.Orders).FirstOrDefaultAsync(c => c.Id == id);
        if (customer is null) return NotFound();
        return ToDto(customer);
    }

    /// <summary>Creates a new customer.</summary>
    /// <param name="dto">Customer data.</param>
    /// <returns>The newly created customer.</returns>
    [HttpPost]
    [ProducesResponseType(typeof(CustomerDto), StatusCodes.Status201Created)]
    public async Task<ActionResult<CustomerDto>> Create(CreateCustomerDto dto)
    {
        var customer = new Customer
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            Email = dto.Email,
            Phone = dto.Phone,
            Address = dto.Address,
            City = dto.City,
            State = dto.State,
            Zip = dto.Zip,
            Notes = dto.Notes
        };

        _db.Customers.Add(customer);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = customer.Id }, ToDto(customer));
    }

    /// <summary>Updates an existing customer.</summary>
    /// <param name="id">Customer GUID.</param>
    /// <param name="dto">Fields to update (non-null values only).</param>
    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(CustomerDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CustomerDto>> Update(Guid id, UpdateCustomerDto dto)
    {
        var customer = await _db.Customers.Include(c => c.Orders).FirstOrDefaultAsync(c => c.Id == id);
        if (customer is null) return NotFound();

        if (dto.Name is not null) customer.Name = dto.Name;
        if (dto.Email is not null) customer.Email = dto.Email;
        if (dto.Phone is not null) customer.Phone = dto.Phone;
        if (dto.Address is not null) customer.Address = dto.Address;
        if (dto.City is not null) customer.City = dto.City;
        if (dto.State is not null) customer.State = dto.State;
        if (dto.Zip is not null) customer.Zip = dto.Zip;
        if (dto.Notes is not null) customer.Notes = dto.Notes;

        await _db.SaveChangesAsync();
        return ToDto(customer);
    }

    /// <summary>Deletes a customer by ID.</summary>
    /// <param name="id">Customer GUID.</param>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id)
    {
        var customer = await _db.Customers.FindAsync(id);
        if (customer is null) return NotFound();

        _db.Customers.Remove(customer);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static CustomerDto ToDto(Customer c) => new(
        Id: c.Id.ToString(),
        Name: c.Name,
        Email: c.Email,
        Phone: c.Phone,
        Address: c.Address,
        City: c.City,
        State: c.State,
        Zip: c.Zip,
        Notes: c.Notes,
        TotalOrders: c.Orders.Count,
        TotalSpent: c.Orders.Sum(o => o.Total)
    );
}
