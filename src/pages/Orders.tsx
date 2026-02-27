import React, { useState } from 'react';
import {
  Plus,
  Filter,
  Search,
  FileText,
  Edit,
  Trash2,
  Eye,
  Download,
  Save
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useOrders } from '../context/OrderContext';
import { useCustomers } from '../context/CustomerContext';
import { OrderStatus, PaymentMethod, Order } from '../types';

const Orders: React.FC = () => {
  const { filteredOrders, setFilterStatus, searchQuery, setSearchQuery, addOrder, updateOrder, deleteOrder } = useOrders();
  const { customers } = useCustomers();
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 10;

  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [editOrder, setEditOrder] = useState<Order | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formStatus, setFormStatus] = useState<string>(OrderStatus.Pending);
  const [formPayment, setFormPayment] = useState<string>(PaymentMethod.Cash);
  const [formCustomerId, setFormCustomerId] = useState<string>('');
  const [formNotes, setFormNotes] = useState<string>('');
  const [formDiscount, setFormDiscount] = useState<string>('0');

  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterStatus(e.target.value as OrderStatus | 'All');
    setCurrentPage(1);
  };

  const openAdd = () => {
    setEditOrder(null);
    setFormStatus(OrderStatus.Pending);
    setFormPayment(PaymentMethod.Cash);
    setFormCustomerId(customers.length > 0 ? customers[0].id : '');
    setFormNotes('');
    setFormDiscount('0');
    setIsFormOpen(true);
  };

  const openEdit = (order: Order) => {
    setEditOrder(order);
    setFormStatus(order.status);
    setFormPayment(order.paymentMethod);
    setFormCustomerId(order.customerId);
    setFormNotes(order.notes || '');
    setFormDiscount(order.discount.toString());
    setIsFormOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (editOrder) {
        await updateOrder(editOrder.id, {
          status: formStatus as OrderStatus,
          notes: formNotes,
          paymentMethod: formPayment as PaymentMethod,
          discount: parseFloat(formDiscount) || 0,
        });
      } else {
        await addOrder({
          customerId: formCustomerId,
          orderDate: new Date().toISOString(),
          items: [],
          status: formStatus as OrderStatus,
          total: 0,
          tax: 0,
          discount: parseFloat(formDiscount) || 0,
          notes: formNotes || undefined,
          paymentMethod: formPayment as PaymentMethod,
          invoiceNumber: `INV-${Date.now().toString().slice(-4)}`,
        });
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
      await deleteOrder(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setIsSaving(false);
    }
  };

  const statusVariant = (status: string) => {
    switch (status) {
      case OrderStatus.Completed: return 'success';
      case OrderStatus.Cancelled:
      case OrderStatus.Refunded: return 'danger';
      case OrderStatus.Processing: return 'primary';
      default: return 'warning';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-500">Manage and track all customer orders</p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button variant="primary" icon={<Plus size={16} />} onClick={openAdd}>
            New Order
          </Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input type="text" placeholder="Search orders..." value={searchQuery} onChange={handleSearchChange}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent w-full" />
            </div>
            <div className="flex items-center">
              <Filter size={18} className="text-gray-400 mr-2" />
              <select onChange={handleFilterChange}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                <option value="All">All Status</option>
                <option value={OrderStatus.Pending}>{OrderStatus.Pending}</option>
                <option value={OrderStatus.Processing}>{OrderStatus.Processing}</option>
                <option value={OrderStatus.Completed}>{OrderStatus.Completed}</option>
                <option value={OrderStatus.Cancelled}>{OrderStatus.Cancelled}</option>
                <option value={OrderStatus.Refunded}>{OrderStatus.Refunded}</option>
              </select>
            </div>
          </div>
          <div className="mt-4 md:mt-0 flex space-x-2">
            <Button variant="light" size="sm" icon={<FileText size={16} />}>Export</Button>
            <Button variant="light" size="sm" icon={<Download size={16} />}>Download PDF</Button>
          </div>
        </div>

        <Table
          headers={['Order ID', 'Customer', 'Date', 'Total', 'Status', 'Payment', 'Actions']}
          data={currentOrders}
          keyField="id"
          renderRow={(order) => (
            <>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{order.id.substring(0, 8)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.customerId.substring(0, 8)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(order.orderDate).toLocaleDateString()}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${order.total.toFixed(2)}</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <Badge variant={statusVariant(order.status)} rounded>{order.status}</Badge>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.paymentMethod}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div className="flex space-x-2">
                  <button className="text-emerald-600 hover:text-emerald-800" onClick={() => setViewOrder(order)}><Eye size={18} /></button>
                  <button className="text-blue-600 hover:text-blue-800" onClick={() => openEdit(order)}><Edit size={18} /></button>
                  <button className="text-red-600 hover:text-red-800" onClick={() => setDeleteTarget(order)}><Trash2 size={18} /></button>
                </div>
              </td>
            </>
          )}
          emptyMessage="No orders found. Try adjusting your search or filters."
        />

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 sm:px-6 mt-4">
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{indexOfFirstOrder + 1}</span> to{' '}
                  <span className="font-medium">{Math.min(indexOfLastOrder, filteredOrders.length)}</span>{' '}
                  of <span className="font-medium">{filteredOrders.length}</span> results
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
      <Modal isOpen={!!viewOrder} onClose={() => setViewOrder(null)} title="Order Details" size="lg">
        {viewOrder && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-gray-200">
              <div>
                <h4 className="text-lg font-semibold text-gray-900">#{viewOrder.id.substring(0, 8)}</h4>
                {viewOrder.invoiceNumber && <p className="text-sm text-gray-500">{viewOrder.invoiceNumber}</p>}
              </div>
              <Badge variant={statusVariant(viewOrder.status)} rounded>{viewOrder.status}</Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-gray-500">Date</p>
                <p className="text-sm font-medium">{new Date(viewOrder.orderDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Customer</p>
                <p className="text-sm font-medium">{viewOrder.customerId.substring(0, 8)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Payment</p>
                <p className="text-sm font-medium">{viewOrder.paymentMethod}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Total</p>
                <p className="text-sm font-bold text-emerald-600">${viewOrder.total.toFixed(2)}</p>
              </div>
            </div>

            {viewOrder.items.length > 0 && (
              <div className="pt-4 border-t border-gray-200">
                <h5 className="text-sm font-semibold text-gray-700 mb-2">Items</h5>
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 text-gray-500 font-medium">Product</th>
                      <th className="text-right py-2 text-gray-500 font-medium">Qty</th>
                      <th className="text-right py-2 text-gray-500 font-medium">Price</th>
                      <th className="text-right py-2 text-gray-500 font-medium">Discount</th>
                      <th className="text-right py-2 text-gray-500 font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewOrder.items.map((item) => (
                      <tr key={item.id} className="border-b border-gray-100">
                        <td className="py-2 text-gray-900">{item.productName}</td>
                        <td className="py-2 text-right text-gray-600">{item.quantity}</td>
                        <td className="py-2 text-right text-gray-600">${item.unitPrice.toFixed(2)}</td>
                        <td className="py-2 text-right text-gray-600">${item.discount.toFixed(2)}</td>
                        <td className="py-2 text-right font-medium text-gray-900">${item.total.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-gray-900">${viewOrder.tax.toFixed(2)}</p>
                <p className="text-xs text-gray-500">Tax</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-red-600">-${viewOrder.discount.toFixed(2)}</p>
                <p className="text-xs text-gray-500">Discount</p>
              </div>
              <div className="bg-emerald-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-emerald-600">${viewOrder.total.toFixed(2)}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
            </div>

            {viewOrder.notes && (
              <div className="pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500 mb-1">Notes</p>
                <p className="text-sm text-gray-700">{viewOrder.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} title={editOrder ? 'Edit Order' : 'New Order'}>
        <div className="space-y-4">
          {!editOrder && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Customer</label>
              <select value={formCustomerId} onChange={e => setFormCustomerId(e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md">
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <select value={formStatus} onChange={e => setFormStatus(e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md">
                {Object.values(OrderStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Payment Method</label>
              <select value={formPayment} onChange={e => setFormPayment(e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md">
                {Object.values(PaymentMethod).map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Discount</label>
              <input type="number" step="0.01" value={formDiscount} onChange={e => setFormDiscount(e.target.value)}
                className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Notes</label>
            <textarea rows={3} value={formNotes} onChange={e => setFormNotes(e.target.value)}
              className="mt-1 shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 rounded-md" />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="light" onClick={() => setIsFormOpen(false)}>Cancel</Button>
            <Button variant="primary" icon={<Save size={16} />} onClick={handleSave} isLoading={isSaving}>
              {editOrder ? 'Save Changes' : 'Create Order'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Order"
        message={`Are you sure you want to delete order #${deleteTarget?.id.substring(0, 8)}? This action cannot be undone.`}
        isLoading={isSaving}
      />
    </div>
  );
};

export default Orders;
