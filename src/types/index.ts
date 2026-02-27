// Define TypeScript interfaces for our data models
export interface Order {
  id: string;
  customerId: string;
  orderDate: string;
  items: OrderItem[];
  status: OrderStatus;
  total: number;
  tax: number;
  discount: number;
  notes?: string;
  paymentMethod: PaymentMethod;
  invoiceNumber?: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  description: string;
  price: number;
  costPrice: number;
  stockQuantity: number;
  minStockLevel: number;
  imageUrl?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  notes?: string;
  totalOrders: number;
  totalSpent: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export enum OrderStatus {
  Pending = 'Pending',
  Processing = 'Processing',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
  Refunded = 'Refunded',
}

export enum PaymentMethod {
  Cash = 'Cash',
  CreditCard = 'Credit Card',
  DebitCard = 'Debit Card',
  BankTransfer = 'Bank Transfer',
  Check = 'Check',
  Other = 'Other',
}

export enum UserRole {
  Admin = 'Admin',
  Manager = 'Manager',
  Cashier = 'Cashier',
  Viewer = 'Viewer',
}

export interface DashboardMetrics {
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  pendingOrders: number;
}