import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginSelect = () => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-5xl">⛽</span>
          <h1 className="text-2xl font-bold mt-4 text-gray-800">Welcome</h1>
          <p className="text-gray-600 mt-2">Choose how you want to login</p>
        </div>

        <div className="space-y-3">
          <Link to="/login/manager" className="btn-primary w-full py-3 text-lg block text-center">
            Manager Login
          </Link>
          <Link to="/login/operator" className="btn-primary w-full py-3 text-lg block text-center">
            Operator Login
          </Link>
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          <Link to="/register/manager" className="text-primary-700 hover:underline">
            First time setup (Manager Register)
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginSelect;

