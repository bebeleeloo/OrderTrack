import React from 'react';
import Card from '../ui/Card';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: number;
  changeText?: string;
  isPositive?: boolean;
  className?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon,
  change,
  changeText,
  isPositive = true,
  className = '',
}) => {
  return (
    <Card className={`${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
          
          {(change !== undefined || changeText) && (
            <div className="mt-2 flex items-center">
              {isPositive ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span
                className={`ml-1 text-sm font-medium ${
                  isPositive ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {change !== undefined && `${change > 0 ? '+' : ''}${change}%`}
                {changeText && (change !== undefined ? ' ' : '')}
                {changeText}
              </span>
            </div>
          )}
        </div>
        
        <div className="p-3 bg-emerald-100 rounded-full text-emerald-600">
          {icon}
        </div>
      </div>
    </Card>
  );
};

export default MetricCard;