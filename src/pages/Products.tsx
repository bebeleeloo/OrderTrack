import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  FileText,
  Eye,
  Edit,
  Trash2,
  Save,
  Package
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useProducts } from '../context/ProductContext';
import { Product } from '../types';

const categories = ['Electronics', 'Clothing', 'Home & Kitchen', 'Books', 'Toys', 'Sports', 'Beauty'];

const emptyForm = {
  name: '', sku: '', category: 'Electronics', description: '',
  price: '', costPrice: '', stockQuantity: '', minStockLevel: '10', imageUrl: ''
};

const Products: React.FC = () => {
  const {
    filteredProducts, products, searchQuery, setSearchQuery,
    categoryFilter, setCategoryFilter,
    addProduct, updateProduct, deleteProduct
  } = useProducts();
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 10;

  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const allCategories = Array.from(new Set(['All', ...products.map(p => p.category)]));

  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCategoryFilter(e.target.value);
    setCurrentPage(1);
  };

  const openAdd = () => {
    setEditProduct(null);
    setFormData(emptyForm);
    setIsFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      category: product.category,
      description: product.description,
      price: product.price.toString(),
      costPrice: product.costPrice.toString(),
      stockQuantity: product.stockQuantity.toString(),
      minStockLevel: product.minStockLevel.toString(),
      imageUrl: product.imageUrl || '',
    });
    setIsFormOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const data = {
        name: formData.name,
        sku: formData.sku,
        category: formData.category,
        description: formData.description,
        price: parseFloat(formData.price) || 0,
        costPrice: parseFloat(formData.costPrice) || 0,
        stockQuantity: parseInt(formData.stockQuantity) || 0,
        minStockLevel: parseInt(formData.minStockLevel) || 10,
        imageUrl: formData.imageUrl || undefined,
      };
      if (editProduct) {
        await updateProduct(editProduct.id, data);
      } else {
        await addProduct(data);
      }
      setIsFormOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsSaving(true);
    try {
      await deleteProduct(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500">Manage your product inventory</p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button variant="primary" icon={<Plus size={16} />} onClick={openAdd}>
            Add Product
          </Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input type="text" placeholder="Search products..." value={searchQuery} onChange={handleSearchChange}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent w-full" />
            </div>
            <div className="flex items-center">
              <Filter size={18} className="text-gray-400 mr-2" />
              <select value={categoryFilter} onChange={handleCategoryChange}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-4 md:mt-0">
            <Button variant="light" size="sm" icon={<FileText size={16} />}>Export to CSV</Button>
          </div>
        </div>

        <Table
          headers={['Product', 'SKU', 'Category', 'Price', 'Stock', 'Status', 'Actions']}
          data={currentProducts}
          keyField="id"
          renderRow={(product) => (
            <>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                <div className="flex items-center">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="h-10 w-10 rounded-md object-cover mr-3" />
                  ) : (
                    <div className="h-10 w-10 rounded-md bg-gray-200 flex items-center justify-center mr-3">
                      <span className="text-gray-500 text-xs">{product.name.charAt(0)}</span>
                    </div>
                  )}
                  <span>{product.name}</span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.sku}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.category}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${product.price.toFixed(2)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.stockQuantity}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <Badge variant={product.stockQuantity === 0 ? 'danger' : product.stockQuantity <= product.minStockLevel ? 'warning' : 'success'} rounded>
                  {product.stockQuantity === 0 ? 'Out of Stock' : product.stockQuantity <= product.minStockLevel ? 'Low Stock' : 'In Stock'}
                </Badge>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div className="flex space-x-2">
                  <button className="text-emerald-600 hover:text-emerald-800" onClick={() => setViewProduct(product)}><Eye size={18} /></button>
                  <button className="text-blue-600 hover:text-blue-800" onClick={() => openEdit(product)}><Edit size={18} /></button>
                  <button className="text-red-600 hover:text-red-800" onClick={() => setDeleteTarget(product)}><Trash2 size={18} /></button>
                </div>
              </td>
            </>
          )}
          emptyMessage="No products found. Try adjusting your search or filters."
        />

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 sm:px-6 mt-4">
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{indexOfFirstProduct + 1}</span> to{' '}
                  <span className="font-medium">{Math.min(indexOfLastProduct, filteredProducts.length)}</span>{' '}
                  of <span className="font-medium">{filteredProducts.length}</span> results
                </p>
              </div>
              <div>
                <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                  <button onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))} disabled={currentPage === 1}
                    className={`relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 ${currentPage === 1 ? 'cursor-not-allowed' : ''}`}>
                    <span className="sr-only">Previous</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" /></svg>
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button key={page} onClick={() => setCurrentPage(page)}
                      className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${page === currentPage ? 'z-10 bg-emerald-600 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600' : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0'}`}>
                      {page}
                    </button>
                  ))}
                  <button onClick={() => setCurrentPage(Math.min(currentPage + 1, totalPages))} disabled={currentPage === totalPages}
                    className={`relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 ${currentPage === totalPages ? 'cursor-not-allowed' : ''}`}>
                    <span className="sr-only">Next</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" /></svg>
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* View Modal */}
      <Modal isOpen={!!viewProduct} onClose={() => setViewProduct(null)} title="Product Details">
        {viewProduct && (
          <div className="space-y-4">
            <div className="flex items-start space-x-4 pb-4 border-b border-gray-200">
              {viewProduct.imageUrl ? (
                <img src={viewProduct.imageUrl} alt={viewProduct.name} className="h-20 w-20 rounded-lg object-cover" />
              ) : (
                <div className="h-20 w-20 rounded-lg bg-gray-100 flex items-center justify-center">
                  <Package size={32} className="text-gray-400" />
                </div>
              )}
              <div>
                <h4 className="text-lg font-semibold text-gray-900">{viewProduct.name}</h4>
                <p className="text-sm text-gray-500">SKU: {viewProduct.sku}</p>
                <Badge variant={viewProduct.stockQuantity === 0 ? 'danger' : viewProduct.stockQuantity <= viewProduct.minStockLevel ? 'warning' : 'success'} rounded>
                  {viewProduct.stockQuantity === 0 ? 'Out of Stock' : viewProduct.stockQuantity <= viewProduct.minStockLevel ? 'Low Stock' : 'In Stock'}
                </Badge>
              </div>
            </div>
            <p className="text-sm text-gray-600">{viewProduct.description}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-gray-900">${viewProduct.price.toFixed(2)}</p>
                <p className="text-xs text-gray-500">Price</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-gray-900">${viewProduct.costPrice.toFixed(2)}</p>
                <p className="text-xs text-gray-500">Cost</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-gray-900">{viewProduct.stockQuantity}</p>
                <p className="text-xs text-gray-500">In Stock</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-gray-900">{viewProduct.minStockLevel}</p>
                <p className="text-xs text-gray-500">Min Level</p>
              </div>
            </div>
            <div className="pt-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                {viewProduct.category}
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} title={editProduct ? 'Edit Product' : 'Add Product'}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input type="text" value={formData.name} onChange={e => updateField('name', e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">SKU</label>
              <input type="text" value={formData.sku} onChange={e => updateField('sku', e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Category</label>
              <select value={formData.category} onChange={e => updateField('category', e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Price</label>
              <input type="number" step="0.01" value={formData.price} onChange={e => updateField('price', e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Cost Price</label>
              <input type="number" step="0.01" value={formData.costPrice} onChange={e => updateField('costPrice', e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Stock Quantity</label>
              <input type="number" value={formData.stockQuantity} onChange={e => updateField('stockQuantity', e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Min Stock Level</label>
              <input type="number" value={formData.minStockLevel} onChange={e => updateField('minStockLevel', e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Image URL</label>
              <input type="text" value={formData.imageUrl} onChange={e => updateField('imageUrl', e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea rows={3} value={formData.description} onChange={e => updateField('description', e.target.value)}
              className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md" />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="light" onClick={() => setIsFormOpen(false)}>Cancel</Button>
            <Button variant="primary" icon={<Save size={16} />} onClick={handleSave} isLoading={isSaving}>
              {editProduct ? 'Save Changes' : 'Add Product'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        isLoading={isSaving}
      />
    </div>
  );
};

export default Products;
