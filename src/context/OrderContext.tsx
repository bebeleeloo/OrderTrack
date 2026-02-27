import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { Order, OrderStatus, PaymentMethod } from '../types';
import { apiFetch } from '../utils/api';

interface OrderContextType {
  orders: Order[];
  addOrder: (order: Omit<Order, 'id'>) => Promise<void>;
  updateOrder: (id: string, orderData: Partial<Order>) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  getOrderById: (id: string) => Order | undefined;
  filteredOrders: Order[];
  setFilterStatus: (status: OrderStatus | 'All') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    apiFetch<Order[]>('/orders')
      .then(setOrders)
      .catch(console.error);
  }, []);

  const addOrder = async (order: Omit<Order, 'id'>) => {
    try {
      const created = await apiFetch<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify(order),
      });
      setOrders([created, ...orders]);
    } catch (error) {
      console.error('Failed to create order:', error);
    }
  };

  const updateOrder = async (id: string, orderData: Partial<Order>) => {
    try {
      const updated = await apiFetch<Order>(`/orders/${id}`, {
        method: 'PUT',
        body: JSON.stringify(orderData),
      });
      setOrders(orders.map((o) => (o.id === id ? updated : o)));
    } catch (error) {
      console.error('Failed to update order:', error);
    }
  };

  const deleteOrder = async (id: string) => {
    try {
      await apiFetch<void>(`/orders/${id}`, { method: 'DELETE' });
      setOrders(orders.filter((order) => order.id !== id));
    } catch (error) {
      console.error('Failed to delete order:', error);
    }
  };

  const getOrderById = (id: string) => {
    return orders.find((order) => order.id === id);
  };

  // Filter and search orders
  const filteredOrders = orders.filter((order) => {
    const matchesStatus = filterStatus === 'All' || order.status === filterStatus;
    const matchesSearch =
      searchQuery === '' ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.invoiceNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.total.toString().includes(searchQuery);

    return matchesStatus && matchesSearch;
  });

  return (
    <OrderContext.Provider
      value={{
        orders,
        addOrder,
        updateOrder,
        deleteOrder,
        getOrderById,
        filteredOrders,
        setFilterStatus,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = (): OrderContextType => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};
