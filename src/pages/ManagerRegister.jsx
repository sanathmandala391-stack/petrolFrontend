import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ManagerRegister = () => {
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [manualLocation, setManualLocation] = useState(() => {
    try {
      const raw = localStorage.getItem('manualLocation');
      return raw ? JSON.parse(raw) : { latitude: '', longitude: '' };
    } catch {
      return { latitude: '', longitude: '' };
    }
  });
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const envFallback = useState(() => {
    const latitude = Number(process.env.REACT_APP_DEFAULT_LATITUDE);
    const longitude = Number(process.env.REACT_APP_DEFAULT_LONGITUDE);
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;
    return { latitude, longitude };
  })[0];

  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/dashboard', { replace: true });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    const run = async () => {
      try {
        const response = await authAPI.checkSetup();
        setSetupRequired(response.data.setupRequired);
      } catch (error) {
        console.error('Setup check failed:', error);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          setLocationError(null);
        },
        (error) => {
          console.error('Location error:', error);
          if (envFallback) {
            setLocation(envFallback);
            setLocationError('Location access denied. Using default bunk location.');
          } else {
            setLocationError('Location access denied. Location is needed to save bunk location.');
          }
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setLocationError('Geolocation is not supported by your browser.');
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const lat =
        location?.latitude ??
        (manualLocation.latitude !== '' ? Number(manualLocation.latitude) : undefined);
      const lon =
        location?.longitude ??
        (manualLocation.longitude !== '' ? Number(manualLocation.longitude) : undefined);

      if (lat === undefined || lon === undefined) {
        toast.error('Location is required. Allow location OR enter manual coordinates.');
        setSubmitting(false);
        return;
      }
      if (Number.isNaN(lat) || Number.isNaN(lon)) {
        toast.error('Please enter valid latitude/longitude numbers');
        setSubmitting(false);
        return;
      }

      if (!location?.latitude) {
        localStorage.setItem('manualLocation', JSON.stringify({ latitude: lat, longitude: lon }));
      }

      await authAPI.setup({
        ...formData,
        latitude: lat,
        longitude: lon
      });
      toast.success('Manager registered! Now login as manager.');
      navigate('/login/manager');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Setup failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (!setupRequired) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <h1 className="text-xl font-bold text-gray-800">Setup already completed</h1>
          <p className="mt-2 text-gray-600 text-sm">
            A manager account already exists. Please login.
          </p>
          <div className="mt-6 space-y-3">
            <Link to="/login/manager" className="btn-primary w-full py-3 text-lg block text-center">
              Manager Login
            </Link>
            <Link to="/login" className="w-full py-3 text-lg block text-center text-primary-700 hover:underline">
              Back
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-5xl">⛽</span>
          <h1 className="text-2xl font-bold mt-4 text-gray-800">Manager Register</h1>
          <p className="text-gray-600 mt-2">Create the first manager account</p>
        </div>

        {locationError && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-700 text-sm">
            ⚠️ {locationError}
          </div>
        )}

        {location && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center">
            <span className="mr-2">📍</span>
            Location detected (will be saved as bunk location)
          </div>
        )}

        {!location && (
          <div className="mb-4 p-4 bg-gray-50 border rounded-lg">
            <div className="text-sm font-semibold text-gray-800">Manual location (required)</div>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <input
                type="text"
                inputMode="decimal"
                placeholder="Latitude"
                className="input-field"
                value={manualLocation.latitude}
                onChange={(e) => setManualLocation((p) => ({ ...p, latitude: e.target.value }))}
                required
              />
              <input
                type="text"
                inputMode="decimal"
                placeholder="Longitude"
                className="input-field"
                value={manualLocation.longitude}
                onChange={(e) => setManualLocation((p) => ({ ...p, longitude: e.target.value }))}
                required
              />
            </div>
            <div className="mt-2 text-xs text-gray-600">
              If browser blocks location permission, enter bunk coordinates here.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              className="input-field"
              required
              autoComplete="name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className="input-field"
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="input-field"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3 text-lg">
            {submitting ? 'Please wait...' : 'Create Manager'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          <Link to="/login" className="text-primary-700 hover:underline">
            Back to login options
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ManagerRegister;

