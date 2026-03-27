import React, { useState, useEffect, useCallback } from 'react';
import { dashboardAPI, salesAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import ShiftTimer from '../components/ShiftTimer';
import SalesForm from '../components/SalesForm';
import toast from 'react-hot-toast';

const OperatorDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [recentSales, setRecentSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shiftEnded, setShiftEnded] = useState(false);

  const { socket } = useSocket();
  const { shift } = useAuth();

  const fetchDashboard = useCallback(async () => {
    try {
      const [dashResponse, salesResponse] = await Promise.all([
        dashboardAPI.getOperatorData(),
        salesAPI.getAll({ limit: 10 })
      ]);
      setDashboardData(dashResponse.data);
      setRecentSales(salesResponse.data);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    if (!socket) return;

    socket.on('price_update', (data) => {
      toast(`${data.fuelType} price updated to ₹${data.pricePerLiter}/L`, { icon: '💰' });
      fetchDashboard();
    });

    return () => {
      socket.off('price_update');
    };
  }, [socket, fetchDashboard]);

  const handleShiftEnd = () => {
    setShiftEnded(true);
    toast.error('Your shift has ended! Please complete entries and logout.');
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" />
        </div>
      </Layout>
    );
  }

  const { user, currentShift, today, fuelPrices } = dashboardData || {};

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Welcome, {user?.name}
            </h1>
            <p className="text-gray-600">Operator Dashboard</p>
          </div>
          {fuelPrices && (
            <div className="flex gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Petrol</p>
                <p className="font-bold text-lg">₹{fuelPrices.petrol}/L</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Diesel</p>
                <p className="font-bold text-lg">₹{fuelPrices.diesel}/L</p>
              </div>
            </div>
          )}
        </div>

        {/* Shift Alert */}
        {shiftEnded && (
          <div className="bg-red-100 border border-red-300 rounded-lg p-4 text-red-700">
            ⚠️ Your shift has ended. Please complete any pending entries and logout.
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card text-center">
            <p className="text-gray-600 text-sm">Today's Sales</p>
            <p className="text-2xl font-bold text-green-600">
              ₹{(today?.totalAmount || 0).toLocaleString()}
            </p>
          </div>
          <div className="card text-center">
            <p className="text-gray-600 text-sm">Liters Sold</p>
            <p className="text-2xl font-bold text-blue-600">
              {(today?.totalLiters || 0).toLocaleString()}L
            </p>
          </div>
          <div className="card text-center">
            <p className="text-gray-600 text-sm">Cash Collected</p>
            <p className="text-2xl font-bold text-purple-600">
              ₹{(today?.totalCash || 0).toLocaleString()}
            </p>
          </div>
          <div className="card text-center">
            <p className="text-gray-600 text-sm">UPI Collected</p>
            <p className="text-2xl font-bold text-orange-600">
              ₹{(today?.totalUpi || 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sales Form */}
          <div className="lg:col-span-2">
            <SalesForm onSaleComplete={fetchDashboard} />
          </div>

          {/* Shift Timer */}
          <div className="space-y-6">
            {currentShift && (
              <ShiftTimer
                startTime={currentShift.startTime}
                endTime={currentShift.scheduledEndTime}
                onShiftEnd={handleShiftEnd}
              />
            )}

            {/* Shift Stats */}
            {currentShift && (
              <div className="card">
                <h3 className="text-lg font-semibold mb-4">Current Shift</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Sales</span>
                    <span className="font-semibold text-green-600">
                      ₹{(currentShift.totalSales || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cash</span>
                    <span className="font-semibold">
                      ₹{(currentShift.totalCash || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">UPI</span>
                    <span className="font-semibold">
                      ₹{(currentShift.totalUpi || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Petrol</span>
                      <span className="font-semibold">
                        {(currentShift.fuelSold?.petrol || 0).toLocaleString()}L
                      </span>
                    </div>
                    <div className="flex justify-between mt-2">
                      <span className="text-gray-600">Diesel</span>
                      <span className="font-semibold">
                        {(currentShift.fuelSold?.diesel || 0).toLocaleString()}L
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Sales */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Recent Sales</h3>
          {recentSales.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">Time</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">Fuel</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">Pump</th>
                    <th className="text-right py-2 px-3 text-sm font-medium text-gray-600">Liters</th>
                    <th className="text-right py-2 px-3 text-sm font-medium text-gray-600">Cash</th>
                    <th className="text-right py-2 px-3 text-sm font-medium text-gray-600">UPI</th>
                    <th className="text-right py-2 px-3 text-sm font-medium text-gray-600">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSales.map(sale => (
                    <tr key={sale._id} className="border-b hover:bg-gray-50">
                      <td className="py-2 px-3 text-sm">
                        {new Date(sale.entryTime).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="py-2 px-3 text-sm capitalize">{sale.fuelType}</td>
                      <td className="py-2 px-3 text-sm">#{sale.pumpNumber}</td>
                      <td className="py-2 px-3 text-sm text-right">{sale.litersSold.toFixed(2)}L</td>
                      <td className="py-2 px-3 text-sm text-right">₹{sale.cashAmount}</td>
                      <td className="py-2 px-3 text-sm text-right">₹{sale.upiAmount}</td>
                      <td className="py-2 px-3 text-sm text-right font-semibold">
                        ₹{sale.totalAmount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No sales recorded yet</p>
          )}
        </div>

        {/* Lifetime Stats */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Your Performance (All Time)</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-3xl font-bold text-primary-600">
                {(user?.totalFuelSold || 0).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">Liters Sold</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-3xl font-bold text-green-600">
                ₹{(user?.totalCashCollected || 0).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">Cash Collected</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-3xl font-bold text-purple-600">
                ₹{(user?.totalUpiCollected || 0).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">UPI Collected</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-3xl font-bold text-orange-600">
                {user?.totalEntries || 0}
              </p>
              <p className="text-sm text-gray-600">Total Entries</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default OperatorDashboard;
