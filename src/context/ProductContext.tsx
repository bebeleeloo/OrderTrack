import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { Product } from '../types';
import { apiFetch } from '../utils/api';

interface ProductContextType {
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, productData: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  getProductById: (id: string) => Product | undefined;
  lowStockProducts: Product[];
  filteredProducts: Product[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  useEffect(() => {
    apiFetch<Product[]>('/products')
      .then(setProducts)
      .catch(console.error);
  }, []);

  const addProduct = async (product: Omit<Product, 'id'>) => {
    try {
      const created = await apiFetch<Product>('/products', {
        method: 'POST',
        body: JSON.stringify(product),
      });
      setProducts([created, ...products]);
    } catch (error) {
      console.error('Failed to create product:', error);
    }
  };

  const updateProduct = async (id: string, productData: Partial<Product>) => {
    try {
      const updated = await apiFetch<Product>(`/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(productData),
      });
      setProducts(products.map((p) => (p.id === id ? updated : p)));
    } catch (error) {
      console.error('Failed to update product:', error);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await apiFetch<void>(`/products/${id}`, { method: 'DELETE' });
      setProducts(products.filter((product) => product.id !== id));
    } catch (error) {
      console.error('Failed to delete product:', error);
    }
  };

  const getProductById = (id: string) => {
    return products.find((product) => product.id === id);
  };

  // Products with stock quantity below min stock level
  const lowStockProducts = products.filter(
    (product) => product.stockQuantity <= product.minStockLevel
  );

  // Filter and search products
  const filteredProducts = products.filter((product) => {
    const matchesCategory = categoryFilter === 'All' || product.category === categoryFilter;
    const matchesSearch =
      searchQuery === '' ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <ProductContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        getProductById,
        lowStockProducts,
        filteredProducts,
        searchQuery,
        setSearchQuery,
        categoryFilter,
        setCategoryFilter,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = (): ProductContextType => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};
