import React from 'react';
import Card from '../ui/Card';

// This is a placeholder component since we can't implement actual charts without adding dependencies
interface ChartCardProps {
  title: string;
  subtitle?: string;
  height?: number;
  children?: React.ReactNode;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  height = 300,
  children,
}) => {
  return (
    <Card
      title={
        <div>
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      }
    >
      <div style={{ height }} className="w-full">
        {/* In a real implementation, we would render a chart library component here */}
        {children || (
          <div className="h-full w-full flex items-center justify-center bg-gray-50 rounded-md border border-dashed border-gray-300">
            <div className="text-center">
              <p className="text-gray-500">Chart visualization would appear here</p>
              <p className="text-xs text-gray-400 mt-1">
                (Add chart library like Chart.js, Recharts, or ApexCharts)
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default ChartCard;