import React from 'react';

const StockDisplay = ({ stocks, onRefill, onUpdatePrice }) => {
  const getStockColor = (percentage, isLow) => {
    if (isLow || percentage < 20) return 'bg-red-500';
    if (percentage < 40) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <span className="mr-2">🛢️</span>
        Fuel Stock
      </h3>

      <div className="space-y-4">
        {stocks.map(stock => (
          <div key={stock.fuelType} className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-medium capitalize">{stock.fuelType}</span>
              <span className="text-sm text-gray-600">
                {stock.currentStock.toLocaleString()} / {stock.capacity.toLocaleString()} L
              </span>
            </div>
            
            <div className="relative h-4 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`absolute h-full transition-all duration-500 ${getStockColor(stock.percentage, stock.isLow)}`}
                style={{ width: `${stock.percentage}%` }}
              />
            </div>
            
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">₹{stock.pricePerLiter}/L</span>
              {stock.isLow && (
                <span className="text-red-600 font-medium flex items-center">
                  ⚠️ Low Stock
                </span>
              )}
            </div>

            <div className="flex gap-2 w-full mt-2">
              {onRefill && (
                <button
                  onClick={() => onRefill(stock.fuelType)}
                  className="btn-secondary flex-1 text-sm"
                >
                  Refill Stock
                </button>
              )}
              {onUpdatePrice && (
                <button
                  onClick={() => onUpdatePrice(stock.fuelType, stock.pricePerLiter)}
                  className="btn-primary flex-1 text-sm"
                >
                  Update Price
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StockDisplay;
