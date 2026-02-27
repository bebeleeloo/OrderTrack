import React from 'react';
import { 
  DollarSign, 
  ShoppingCart, 
  Package, 
  Users, 
  ShoppingBag, 
  Clock,
  AlertTriangle
} from 'lucide-react';
import MetricCard from '../components/dashboard/MetricCard';
import ChartCard from '../components/dashboard/ChartCard';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { useOrders } from '../context/OrderContext';
import { useProducts } from '../context/ProductContext';
import { useCustomers } from '../context/CustomerContext';
import { OrderStatus } from '../types';

const Dashboard: React.FC = () => {
  const { orders } = useOrders();
  const { products, lowStockProducts } = useProducts();
  const { customers } = useCustomers();
  
  // Calculate dashboard metrics
  const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
  const totalOrders = orders.length;
  const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
  const pendingOrders = orders.filter(o => o.status === OrderStatus.Pending).length;
  
  // Get recent orders
  const recentOrders = orders
    .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
    .slice(0, 5);
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Welcome back! Here's an overview of your store.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Sales"
          value={`$${totalSales.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          icon={<DollarSign size={24} />}
          change={7.2}
          changeText="from last month"
          isPositive={true}
        />
        <MetricCard
          title="Total Orders"
          value={totalOrders}
          icon={<ShoppingCart size={24} />}
          change={12.5}
          changeText="from last month"
          isPositive={true}
        />
        <MetricCard
          title="Products"
          value={products.length}
          icon={<Package size={24} />}
          changeText={`${lowStockProducts.length} low stock`}
          isPositive={lowStockProducts.length === 0}
        />
        <MetricCard
          title="Customers"
          value={customers.length}
          icon={<Users size={24} />}
          change={5.1}
          changeText="new this month"
          isPositive={true}
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ChartCard 
            title="Sales Overview" 
            subtitle="Revenue over the last 30 days"
          />
        </div>
        <div>
          <ChartCard 
            title="Orders by Status" 
            subtitle="Distribution of orders"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card title="Recent Orders">
            <Table
              headers={['Order ID', 'Customer', 'Date', 'Amount', 'Status', 'Actions']}
              data={recentOrders}
              keyField="id"
              renderRow={(order) => (
                <>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{order.id.substring(0, 8)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {order.customerId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(order.orderDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${order.total.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge
                      variant={
                        order.status === OrderStatus.Completed
                          ? 'success'
                          : order.status === OrderStatus.Cancelled || order.status === OrderStatus.Refunded
                          ? 'danger'
                          : order.status === OrderStatus.Processing
                          ? 'primary'
                          : 'warning'
                      }
                      rounded
                    >
                      {order.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <Button variant="link" size="sm">
                      View
                    </Button>
                  </td>
                </>
              )}
            />
            <div className="mt-4 flex justify-center">
              <Button 
                variant="light" 
                size="sm" 
                icon={<ShoppingCart size={16} />}
              >
                View All Orders
              </Button>
            </div>
          </Card>
        </div>
        
        <div>
          <Card title="Low Stock Products">
            {lowStockProducts.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-green-600 font-medium">All products are well stocked</p>
              </div>
            ) : (
              <div className="space-y-4">
                {lowStockProducts.slice(0, 5).map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-3 bg-red-50 rounded-md">
                    <div className="flex items-center">
                      <AlertTriangle size={16} className="text-red-500 mr-3" />
                      <div>
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                      </div>
                    </div>
                    <Badge variant="danger">
                      {product.stockQuantity} left
                    </Badge>
                  </div>
                ))}
                {lowStockProducts.length > 5 && (
                  <div className="mt-4 text-center">
                    <Button 
                      variant="light" 
                      size="sm" 
                      icon={<Package size={16} />}
                    >
                      View All ({lowStockProducts.length})
                    </Button>
                  </div>
                )}
              </div>
            )}
          </Card>
          
          <Card title="Pending Tasks" className="mt-6">
            <div className="space-y-3">
              <div className="flex items-center p-3 bg-amber-50 rounded-md">
                <Clock size={16} className="text-amber-500 mr-3" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Process pending orders</p>
                  <p className="text-xs text-gray-500">{pendingOrders} pending orders</p>
                </div>
              </div>
              <div className="flex items-center p-3 bg-emerald-50 rounded-md">
                <ShoppingBag size={16} className="text-emerald-500 mr-3" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Update inventory</p>
                  <p className="text-xs text-gray-500">Last updated 2 days ago</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;