using Microsoft.EntityFrameworkCore;
using OrderTrack.Api.Models;

namespace OrderTrack.Api.Data;

public static class SeedData
{
    public static async Task Initialize(AppDbContext db)
    {
        if (await db.Customers.AnyAsync()) return;

        var random = new Random(42);

        // 15 Customers
        var customerNames = new[]
        {
            "Alice Johnson", "Bob Smith", "Carol Williams", "David Brown", "Eva Martinez",
            "Frank Garcia", "Grace Lee", "Henry Wilson", "Irene Taylor", "Jack Anderson",
            "Karen Thomas", "Leo Jackson", "Maria White", "Nathan Harris", "Olivia Clark"
        };
        var states = new[] { "CA", "NY", "TX", "FL", "IL", "PA", "OH", "GA", "NC", "MI" };
        var cities = new[]
        {
            "Los Angeles", "New York", "Houston", "Miami", "Chicago",
            "Philadelphia", "Columbus", "Atlanta", "Charlotte", "Detroit",
            "San Francisco", "Brooklyn", "Dallas", "Orlando", "Springfield"
        };

        var customers = new List<Customer>();
        for (int i = 0; i < customerNames.Length; i++)
        {
            var nameParts = customerNames[i].Split(' ');
            customers.Add(new Customer
            {
                Id = Guid.NewGuid(),
                Name = customerNames[i],
                Email = $"{nameParts[0].ToLower()}.{nameParts[1].ToLower()}@example.com",
                Phone = $"({random.Next(200, 999)}) {random.Next(200, 999)}-{random.Next(1000, 9999)}",
                Address = $"{random.Next(100, 9999)} Main St",
                City = cities[i],
                State = states[i % states.Length],
                Zip = $"{random.Next(10000, 99999)}",
                Notes = i % 3 == 0 ? $"Preferred customer since 2023" : null
            });
        }
        db.Customers.AddRange(customers);

        // 30 Products across 7 categories
        var categories = new[] { "Electronics", "Clothing", "Home & Kitchen", "Books", "Toys", "Sports", "Beauty" };
        var productNames = new Dictionary<string, string[]>
        {
            ["Electronics"] = new[] { "Wireless Headphones", "Bluetooth Speaker", "USB-C Hub", "Webcam HD", "Portable Charger" },
            ["Clothing"] = new[] { "Cotton T-Shirt", "Denim Jacket", "Running Shoes", "Wool Scarf", "Leather Belt" },
            ["Home & Kitchen"] = new[] { "Coffee Maker", "Blender Pro", "Toaster Oven", "Air Fryer", "Knife Set" },
            ["Books"] = new[] { "Programming Guide", "Science Fiction Novel", "Cookbook Deluxe", "History of Art" },
            ["Toys"] = new[] { "Building Blocks Set", "Remote Control Car", "Board Game Classic", "Puzzle 1000pc" },
            ["Sports"] = new[] { "Yoga Mat", "Resistance Bands", "Water Bottle Steel", "Jump Rope Pro" },
            ["Beauty"] = new[] { "Face Moisturizer", "Shampoo Organic", "Sunscreen SPF50", "Lip Balm Set" }
        };

        var products = new List<Product>();
        int skuIndex = 1000;
        foreach (var category in categories)
        {
            foreach (var name in productNames[category])
            {
                var price = Math.Round((decimal)(random.NextDouble() * 490 + 10), 2);
                products.Add(new Product
                {
                    Id = Guid.NewGuid(),
                    Name = name,
                    Sku = $"SKU-{skuIndex++}",
                    Category = category,
                    Description = $"High-quality {name.ToLower()}. Perfect for everyday use.",
                    Price = price,
                    CostPrice = Math.Round(price * 0.6m, 2),
                    StockQuantity = random.Next(0, 100),
                    MinStockLevel = 10,
                    ImageUrl = skuIndex % 3 == 0 ? $"https://picsum.photos/seed/{skuIndex}/200/200" : null
                });
            }
        }
        db.Products.AddRange(products);
        await db.SaveChangesAsync();

        // 30 Orders
        var orderStatuses = Enum.GetValues<OrderStatus>();
        var paymentMethods = Enum.GetValues<PaymentMethod>();

        for (int i = 0; i < 30; i++)
        {
            var customer = customers[random.Next(customers.Count)];
            var itemCount = random.Next(1, 6);
            var items = new List<OrderItem>();

            for (int j = 0; j < itemCount; j++)
            {
                var product = products[random.Next(products.Count)];
                var qty = random.Next(1, 10);
                var disc = Math.Round((decimal)(random.NextDouble() * 20), 2);
                var total = product.Price * qty - disc;
                if (total < 0) total = product.Price * qty;

                items.Add(new OrderItem
                {
                    Id = Guid.NewGuid(),
                    ProductId = product.Id,
                    ProductName = product.Name,
                    Quantity = qty,
                    UnitPrice = product.Price,
                    Discount = disc,
                    Total = Math.Round(total, 2)
                });
            }

            var subtotal = items.Sum(it => it.Total);
            var tax = Math.Round(subtotal * 0.0825m, 2);
            var orderDiscount = Math.Round((decimal)(random.NextDouble() * (double)(subtotal * 0.15m)), 2);

            db.Orders.Add(new Order
            {
                Id = Guid.NewGuid(),
                CustomerId = customer.Id,
                OrderDate = DateTime.UtcNow.AddDays(-random.Next(0, 90)),
                Status = orderStatuses[random.Next(orderStatuses.Length)],
                Items = items,
                Total = Math.Round(subtotal + tax - orderDiscount, 2),
                Tax = tax,
                Discount = orderDiscount,
                PaymentMethod = paymentMethods[random.Next(paymentMethods.Length)],
                InvoiceNumber = $"INV-{1000 + i}",
                Notes = random.NextDouble() > 0.7 ? $"Order note {i + 1}" : null
            });
        }

        await db.SaveChangesAsync();
    }
}
