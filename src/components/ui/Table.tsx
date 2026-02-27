import React from 'react';

interface TableProps {
  headers: string[];
  data: Record<string, any>[];
  renderRow: (item: Record<string, any>, index: number) => React.ReactNode;
  keyField: string;
  isLoading?: boolean;
  emptyMessage?: string;
}

const Table: React.FC<TableProps> = ({
  headers,
  data,
  renderRow,
  keyField,
  isLoading = false,
  emptyMessage = 'No data available',
}) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {headers.map((header, index) => (
              <th
                key={index}
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {isLoading ? (
            <tr>
              <td 
                colSpan={headers.length} 
                className="px-6 py-4 text-center text-sm text-gray-500"
              >
                <div className="flex justify-center items-center">
                  <svg className="animate-spin h-5 w-5 mr-3 text-emerald-500" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading...
                </div>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td 
                colSpan={headers.length} 
                className="px-6 py-4 text-center text-sm text-gray-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <tr key={item[keyField] || index}>{renderRow(item, index)}</tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;