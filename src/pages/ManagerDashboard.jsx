import React, { useState, useEffect, useCallback } from 'react';
import { dashboardAPI, stockAPI, authAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import Layout from '../components/Layout';
import StockDisplay from '../components/StockDisplay';
import OperatorCard from '../components/OperatorCard';
import toast from 'react-hot-toast';

const ManagerDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [operators, setOperators] = useState([]);
  const [showRefillModal, setShowRefillModal] = useState(false);
  const [refillData, setRefillData] = useState({ fuelType: '', amount: '' });
  const [showAddOperator, setShowAddOperator] = useState(false);
  const [newOperator, setNewOperator] = useState({ name: '', email: '', password: '' });
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [priceData, setPriceData] = useState({ fuelType: '', pricePerLiter: '' });

  const { socket } = useSocket();

  const fetchDashboard = useCallback(async () => {
    try {
      const [dashResponse, operatorsResponse] = await Promise.all([
        dashboardAPI.getManagerData(),
        authAPI.getOperators()
      ]);
      setDashboardData(dashResponse.data);
      setOperators(operatorsResponse.data);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [fetchDashboard]);

  useEffect(() => {
    if (!socket) return;

    socket.on('sales_update', (data) => {
      toast.success(`New sale by ${data.operator.name}: ₹${data.entry.totalAmount.toFixed(2)}`);
      fetchDashboard();
    });

    socket.on('low_stock_alert', (data) => {
      toast.error(`⚠️ Low stock alert: ${data.fuelType} - ${data.currentStock}L remaining`);
    });

    socket.on('operator_offline', (data) => {
      toast(`${data.name} has gone offline`, { icon: '👋' });
      fetchDashboard();
    });

    return () => {
      socket.off('sales_update');
      socket.off('low_stock_alert');
      socket.off('operator_offline');
    };
  }, [socket, fetchDashboard]);

  const handleRefill = async (e) => {
    e.preventDefault();
    try {
      await stockAPI.refill({
        fuelType: refillData.fuelType,
        amount: parseFloat(refillData.amount)
      });
      toast.success('Stock refilled successfully');
      setShowRefillModal(false);
      setRefillData({ fuelType: '', amount: '' });
      fetchDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Refill failed');
    }
  };

  const handleAddOperator = async (e) => {
    e.preventDefault();
    try {
      await authAPI.register({ ...newOperator, role: 'operator' });
      toast.success('Operator added successfully');
      setShowAddOperator(false);
      setNewOperator({ name: '', email: '', password: '' });
      fetchDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add operator');
    }
  };

  const handleUpdatePrice = async (e) => {
    e.preventDefault();
    try {
      await stockAPI.updatePrice({
        fuelType: priceData.fuelType,
        pricePerLiter: parseFloat(priceData.pricePerLiter)
      });
      toast.success('Price updated successfully');
      setShowPriceModal(false);
      setPriceData({ fuelType: '', pricePerLiter: '' });
      fetchDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update price');
    }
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

  const { today, monthly, activeOperators, stocks, attendance } = dashboardData || {};

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Manager Dashboard</h1>
          <button
            onClick={() => setShowAddOperator(true)}
            className="btn-primary"
          >
            + Add Operator
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
            <p className="text-green-100">Today's Earnings</p>
            <p className="text-3xl font-bold mt-2">
              ₹{(today?.totalAmount || 0).toLocaleString()}
            </p>
            <div className="mt-4 text-sm">
              <span className="text-green-100">Cash: </span>
              <span>₹{(today?.totalCash || 0).toLocaleString()}</span>
              <span className="text-green-100 ml-4">UPI: </span>
              <span>₹{(today?.totalUpi || 0).toLocaleString()}</span>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <p className="text-blue-100">Monthly Earnings</p>
            <p className="text-3xl font-bold mt-2">
              ₹{(monthly?.totalAmount || 0).toLocaleString()}
            </p>
            <div className="mt-4 text-sm">
              <span className="text-blue-100">Total Liters: </span>
              <span>{(monthly?.totalLiters || 0).toLocaleString()}L</span>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <p className="text-purple-100">Today's Fuel Sold</p>
            <p className="text-3xl font-bold mt-2">
              {(today?.totalLiters || 0).toLocaleString()}L
            </p>
            <div className="mt-4 text-sm">
              <span className="text-purple-100">Petrol: </span>
              <span>{(today?.petrolSold || 0).toLocaleString()}L</span>
              <span className="text-purple-100 ml-4">Diesel: </span>
              <span>{(today?.dieselSold || 0).toLocaleString()}L</span>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <p className="text-orange-100">Attendance</p>
            <p className="text-3xl font-bold mt-2">
              {attendance?.present || 0} / {attendance?.total || 0}
            </p>
            <div className="mt-4 text-sm">
              <span className="text-orange-100">Half-day: </span>
              <span>{attendance?.halfDay || 0}</span>
              <span className="text-orange-100 ml-4">Absent: </span>
              <span>{attendance?.absent || 0}</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Operators */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-semibold flex items-center">
              <span className="w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse" />
              Active Operators ({activeOperators?.length || 0})
            </h2>
            
            {activeOperators?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeOperators.map(op => (
                  <OperatorCard
                    key={op.id}
                    operator={op}
                    isOnline={true}
                  />
                ))}
              </div>
            ) : (
              <div className="card text-center py-8 text-gray-500">
                No operators currently active
              </div>
            )}

            {/* Inactive Operators */}
            <h2 className="text-xl font-semibold mt-6">All Operators</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {operators.map(op => {
                const isActive = activeOperators?.some(a => a.id === op._id);
                return (
                  <OperatorCard
                    key={op._id}
                    operator={op}
                    isOnline={isActive}
                  />
                );
              })}
            </div>
          </div>

          {/* Fuel Stock */}
          <div>
            <StockDisplay
              stocks={stocks || []}
              onRefill={(fuelType) => {
                setRefillData({ ...refillData, fuelType });
                setShowRefillModal(true);
              }}
              onUpdatePrice={(fuelType, currentPrice) => {
                setPriceData({ fuelType, pricePerLiter: currentPrice || '' });
                setShowPriceModal(true);
              }}
            />
          </div>
        </div>
      </div>

      {/* Refill Modal */}
      {showRefillModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Refill Stock</h3>
            <form onSubmit={handleRefill} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fuel Type
                </label>
                <select
                  value={refillData.fuelType}
                  onChange={(e) => setRefillData({ ...refillData, fuelType: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="">Select fuel type</option>
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount (Liters)
                </label>
                <input
                  type="number"
                  value={refillData.amount}
                  onChange={(e) => setRefillData({ ...refillData, amount: e.target.value })}
                  className="input-field"
                  placeholder="Enter liters"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">
                  Refill
                </button>
                <button
                  type="button"
                  onClick={() => setShowRefillModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Operator Modal */}
      {showAddOperator && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Add New Operator</h3>
            <form onSubmit={handleAddOperator} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={newOperator.name}
                  onChange={(e) => setNewOperator({ ...newOperator, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={newOperator.email}
                  onChange={(e) => setNewOperator({ ...newOperator, email: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={newOperator.password}
                  onChange={(e) => setNewOperator({ ...newOperator, password: e.target.value })}
                  className="input-field"
                  minLength={6}
                  required
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">
                  Add Operator
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddOperator(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Price Modal */}
      {showPriceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Update Fuel Price</h3>
            <form onSubmit={handleUpdatePrice} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fuel Type
                </label>
                <select
                  value={priceData.fuelType}
                  onChange={(e) => setPriceData({ ...priceData, fuelType: e.target.value })}
                  className="input-field"
                  required
                  disabled
                >
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Price (₹/L)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={priceData.pricePerLiter}
                  onChange={(e) => setPriceData({ ...priceData, pricePerLiter: e.target.value })}
                  className="input-field"
                  placeholder="Enter new price"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">
                  Update Price
                </button>
                <button
                  type="button"
                  onClick={() => setShowPriceModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ManagerDashboard;
