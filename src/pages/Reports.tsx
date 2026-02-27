import React, { useState } from 'react';
import { 
  BarChart3, 
  LineChart, 
  PieChart, 
  Download, 
  Calendar 
} from 'lucide-react';
import Card from '../components/ui/Card';
import ChartCard from '../components/dashboard/ChartCard';
import Button from '../components/ui/Button';

const Reports: React.FC = () => {
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('month');
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-500">View and analyze your business data</p>
        </div>
        <div className="mt-4 md:mt-0 space-x-2">
          <Button 
            variant="light" 
            size="sm" 
            icon={<Calendar size={16} />}
          >
            Custom Date Range
          </Button>
          <Button 
            variant="light" 
            size="sm" 
            icon={<Download size={16} />}
          >
            Export Reports
          </Button>
        </div>
      </div>
      
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        {[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
          { value: 'year', label: 'Year' },
        ].map((range) => (
          <button
            key={range.value}
            className={`px-4 py-2 text-sm font-medium rounded-md ${
              period === range.value
                ? 'bg-white shadow-sm text-gray-900'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setPeriod(range.value as typeof period)}
          >
            {range.label}
          </button>
        ))}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ChartCard
          title="Revenue Report"
          subtitle={`Revenue data for the last ${period}`}
        >
          <div className="h-full w-full flex items-center justify-center">
            <LineChart size={40} className="text-emerald-500 mr-3" />
            <div>
              <p className="text-lg font-medium">Revenue Chart</p>
              <p className="text-gray-500 text-sm">
                Total: $24,680.45
              </p>
            </div>
          </div>
        </ChartCard>
        
        <ChartCard
          title="Order Analytics"
          subtitle={`Order data for the last ${period}`}
        >
          <div className="h-full w-full flex items-center justify-center">
            <BarChart3 size={40} className="text-blue-500 mr-3" />
            <div>
              <p className="text-lg font-medium">Order Chart</p>
              <p className="text-gray-500 text-sm">
                Total: 258 orders
              </p>
            </div>
          </div>
        </ChartCard>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ChartCard
          title="Top Selling Products"
          subtitle="Products with highest sales"
        >
          <div className="h-full w-full flex items-center justify-center">
            <PieChart size={40} className="text-amber-500 mr-3" />
            <div>
              <p className="text-lg font-medium">Product Distribution</p>
              <p className="text-gray-500 text-sm">
                By sales volume
              </p>
            </div>
          </div>
        </ChartCard>
        
        <ChartCard
          title="Sales by Category"
          subtitle="Revenue distribution by category"
        >
          <div className="h-full w-full flex items-center justify-center">
            <PieChart size={40} className="text-indigo-500 mr-3" />
            <div>
              <p className="text-lg font-medium">Category Distribution</p>
              <p className="text-gray-500 text-sm">
                By revenue
              </p>
            </div>
          </div>
        </ChartCard>
        
        <ChartCard
          title="Customer Activity"
          subtitle="New vs returning customers"
        >
          <div className="h-full w-full flex items-center justify-center">
            <PieChart size={40} className="text-rose-500 mr-3" />
            <div>
              <p className="text-lg font-medium">Customer Types</p>
              <p className="text-gray-500 text-sm">
                New vs Returning
              </p>
            </div>
          </div>
        </ChartCard>
      </div>
      
      <Card title="Sales Trends">
        <div className="h-80 w-full flex items-center justify-center bg-gray-50 rounded-md border border-dashed border-gray-300">
          <div className="text-center">
            <BarChart3 size={40} className="mx-auto text-gray-400 mb-2" />
            <p className="text-gray-500">Monthly Sales Trend Visualization</p>
            <p className="text-xs text-gray-400 mt-1">
              (Add chart library for implementation)
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Reports;