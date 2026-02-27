import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { Customer } from '../types';
import { apiFetch } from '../utils/api';

interface CustomerContextType {
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'totalOrders' | 'totalSpent'>) => Promise<void>;
  updateCustomer: (id: string, customerData: Partial<Customer>) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  getCustomerById: (id: string) => Customer | undefined;
  filteredCustomers: Customer[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export const CustomerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    apiFetch<Customer[]>('/customers')
      .then(setCustomers)
      .catch(console.error);
  }, []);

  const addCustomer = async (customer: Omit<Customer, 'id' | 'totalOrders' | 'totalSpent'>) => {
    try {
      const created = await apiFetch<Customer>('/customers', {
        method: 'POST',
        body: JSON.stringify(customer),
      });
      setCustomers([created, ...customers]);
    } catch (error) {
      console.error('Failed to create customer:', error);
    }
  };

  const updateCustomer = async (id: string, customerData: Partial<Customer>) => {
    try {
      const updated = await apiFetch<Customer>(`/customers/${id}`, {
        method: 'PUT',
        body: JSON.stringify(customerData),
      });
      setCustomers(customers.map((c) => (c.id === id ? updated : c)));
    } catch (error) {
      console.error('Failed to update customer:', error);
    }
  };

  const deleteCustomer = async (id: string) => {
    try {
      await apiFetch<void>(`/customers/${id}`, { method: 'DELETE' });
      setCustomers(customers.filter((customer) => customer.id !== id));
    } catch (error) {
      console.error('Failed to delete customer:', error);
    }
  };

  const getCustomerById = (id: string) => {
    return customers.find((customer) => customer.id === id);
  };

  // Filter and search customers
  const filteredCustomers = customers.filter((customer) => {
    return (
      searchQuery === '' ||
      customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.phone.includes(searchQuery) ||
      customer.city.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <CustomerContext.Provider
      value={{
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        getCustomerById,
        filteredCustomers,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
};

export const useCustomers = (): CustomerContextType => {
  const context = useContext(CustomerContext);
  if (context === undefined) {
    throw new Error('useCustomers must be used within a CustomerProvider');
  }
  return context;
};
