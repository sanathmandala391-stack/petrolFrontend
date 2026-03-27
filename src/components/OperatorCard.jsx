import React from 'react';

const OperatorCard = ({ operator, isOnline }) => {
  const getTimeElapsed = (startTime) => {
    const start = new Date(startTime);
    const now = new Date();
    const diff = now - start;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className={`card ${isOnline ? 'border-green-200' : 'border-gray-200'}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
            isOnline ? 'bg-green-500' : 'bg-gray-400'
          }`}>
            {operator.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h4 className="font-medium">{operator.name}</h4>
            <p className="text-sm text-gray-600">{operator.email}</p>
          </div>
        </div>
        
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          isOnline 
            ? 'bg-green-100 text-green-700' 
            : 'bg-gray-100 text-gray-700'
        }`}>
          {isOnline ? '● Active' : '○ Offline'}
        </span>
      </div>

      {isOnline && operator.shiftStart && (
        <div className="mt-4 pt-4 border-t space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Shift Duration</span>
            <span className="font-medium">{getTimeElapsed(operator.shiftStart)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Today's Sales</span>
            <span className="font-medium text-green-600">
              ₹{(operator.totalSales || 0).toLocaleString()}
            </span>
          </div>
        </div>
      )}

      <div className="mt-4 pt-4 border-t grid grid-cols-2 gap-4 text-center">
        <div>
          <p className="text-2xl font-bold text-primary-600">
            {(operator.totalFuelSold || 0).toLocaleString()}
          </p>
          <p className="text-xs text-gray-600">Total Liters</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-green-600">
            {operator.totalEntries || 0}
          </p>
          <p className="text-xs text-gray-600">Total Entries</p>
        </div>
      </div>
    </div>
  );
};

export default OperatorCard;
