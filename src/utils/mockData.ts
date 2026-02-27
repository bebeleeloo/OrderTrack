import { Order, OrderStatus, PaymentMethod, Product, Customer, OrderItem } from '../types';

// Helper function to generate a random date within the last 90 days
const getRandomDate = (daysBack = 90) => {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * daysBack));
  return date.toISOString();
};

// Helper function to get a random element from an array
const getRandomElement = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

// Helper function to generate a random number between min and max
const getRandomNumber = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1) + min);
};

// Helper function to get a random decimal number with 2 decimal places
const getRandomDecimal = (min: number, max: number): number => {
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
};

// Generate mock orders
export const generateMockOrders = (count: number): Order[] => {
  const orders: Order[] = [];
  const statuses = Object.values(OrderStatus);
  const paymentMethods = Object.values(PaymentMethod);
  
  for (let i = 0; i < count; i++) {
    const orderItems: OrderItem[] = [];
    const itemCount = getRandomNumber(1, 5);
    
    for (let j = 0; j < itemCount; j++) {
      const unitPrice = getRandomDecimal(10, 200);
      const quantity = getRandomNumber(1, 10);
      const discount = getRandomDecimal(0, 20);
      const total = unitPrice * quantity - discount;
      
      orderItems.push({
        id: `item-${Math.random().toString(36).substring(2, 11)}`,
        productId: `prod-${Math.random().toString(36).substring(2, 11)}`,
        productName: `Product ${j + 1}`,
        quantity,
        unitPrice,
        discount,
        total,
      });
    }
    
    const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
    const tax = parseFloat((subtotal * 0.0825).toFixed(2)); // Assuming 8.25% tax rate
    const discount = getRandomDecimal(0, subtotal * 0.15);
    const total = subtotal + tax - discount;
    
    orders.push({
      id: `ord-${Math.random().toString(36).substring(2, 11)}`,
      customerId: `cust-${Math.random().toString(36).substring(2, 11)}`,
      orderDate: getRandomDate(),
      items: orderItems,
      status: getRandomElement(statuses),
      total,
      tax,
      discount,
      notes: Math.random() > 0.7 ? `Customer note ${i + 1}` : undefined,
      paymentMethod: getRandomElement(paymentMethods),
      invoiceNumber: `INV-${1000 + i}`,
    });
  }
  
  return orders;
};

// Generate mock products
export const generateMockProducts = (count: number): Product[] => {
  const products: Product[] = [];
  const categories = ['Electronics', 'Clothing', 'Home & Kitchen', 'Books', 'Toys', 'Sports', 'Beauty'];
  
  for (let i = 0; i < count; i++) {
    const price = getRandomDecimal(10, 500);
    const costPrice = price * 0.6; // 40% margin
    
    products.push({
      id: `prod-${Math.random().toString(36).substring(2, 11)}`,
      name: `Product ${i + 1}`,
      sku: `SKU-${1000 + i}`,
      category: getRandomElement(categories),
      description: `This is a description for Product ${i + 1}. It's a great product with many features.`,
      price,
      costPrice,
      stockQuantity: getRandomNumber(0, 100),
      minStockLevel: 10,
      imageUrl: i % 3 === 0 ? `https://picsum.photos/seed/${i}/200/200` : undefined,
    });
  }
  
  return products;
};

// Generate mock customers
export const generateMockCustomers = (count: number): Customer[] => {
  const customers: Customer[] = [];
  const states = ['CA', 'NY', 'TX', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI'];
  
  for (let i = 0; i < count; i++) {
    const totalOrders = getRandomNumber(1, 20);
    const totalSpent = getRandomDecimal(100, 5000);
    
    customers.push({
      id: `cust-${Math.random().toString(36).substring(2, 11)}`,
      name: `Customer ${i + 1}`,
      email: `customer${i + 1}@example.com`,
      phone: `(${getRandomNumber(100, 999)}) ${getRandomNumber(100, 999)}-${getRandomNumber(1000, 9999)}`,
      address: `${getRandomNumber(100, 9999)} Main St`,
      city: `City ${i + 1}`,
      state: getRandomElement(states),
      zip: `${getRandomNumber(10000, 99999)}`,
      notes: Math.random() > 0.7 ? `Note about customer ${i + 1}` : undefined,
      totalOrders,
      totalSpent,
    });
  }
  
  return customers;
};