import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const Navbar = () => {
  const { user, logout, isManager } = useAuth();
  const { isConnected } = useSocket();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-primary-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">⛽</span>
              <span className="font-bold text-xl">PetrolBunk</span>
            </Link>
            
            {user && (
              <div className="hidden md:flex space-x-4">
                <Link 
                  to="/dashboard" 
                  className="px-3 py-2 rounded-md hover:bg-primary-700 transition-colors"
                >
                  Dashboard
                </Link>
                {isManager && (
                  <>
                    <Link 
                      to="/attendance" 
                      className="px-3 py-2 rounded-md hover:bg-primary-700 transition-colors"
                    >
                      Attendance
                    </Link>
                    <Link 
                      to="/operators" 
                      className="px-3 py-2 rounded-md hover:bg-primary-700 transition-colors"
                    >
                      Operators
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {user && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
                <span className="text-sm opacity-75">
                  {isConnected ? 'Live' : 'Offline'}
                </span>
              </div>
              
              <div className="hidden sm:block">
                <span className="text-sm opacity-75">{user.name}</span>
                <span className="ml-2 px-2 py-1 bg-primary-900 rounded text-xs uppercase">
                  {user.role}
                </span>
              </div>
              
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors text-sm"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
