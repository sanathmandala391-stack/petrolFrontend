import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const RoleLogin = ({ role }) => {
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
  const [formData, setFormData] = useState({ email: '', password: '' });

  const { login, user, loading } = useAuth();
  const navigate = useNavigate();

  const title = useMemo(() => (role === 'manager' ? 'Manager Login' : 'Operator Login'), [role]);
  const envFallback = useMemo(() => {
    const latitude = Number(process.env.REACT_APP_DEFAULT_LATITUDE);
    const longitude = Number(process.env.REACT_APP_DEFAULT_LONGITUDE);
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;
    return { latitude, longitude };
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
            setLocationError('Location access denied. You may not be able to login.');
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

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const lat = location?.latitude ?? (manualLocation.latitude !== '' ? Number(manualLocation.latitude) : undefined);
      const lon = location?.longitude ?? (manualLocation.longitude !== '' ? Number(manualLocation.longitude) : undefined);

      if ((lat !== undefined && Number.isNaN(lat)) || (lon !== undefined && Number.isNaN(lon))) {
        toast.error('Please enter valid latitude/longitude numbers');
        setSubmitting(false);
        return;
      }

      if (!location?.latitude && lat !== undefined && lon !== undefined) {
        localStorage.setItem('manualLocation', JSON.stringify({ latitude: lat, longitude: lon }));
      }

      await login(
        formData.email,
        formData.password,
        lat,
        lon,
        role
      );
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-5xl">⛽</span>
          <h1 className="text-2xl font-bold mt-4 text-gray-800">{title}</h1>
          <p className="text-gray-600 mt-2">Login to continue</p>
        </div>

        {locationError && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-700 text-sm">
            ⚠️ {locationError}
          </div>
        )}

        {location && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center">
            <span className="mr-2">📍</span>
            Location detected
          </div>
        )}

        {!location && (
          <div className="mb-4 p-4 bg-gray-50 border rounded-lg">
            <div className="text-sm font-semibold text-gray-800">Manual location (optional)</div>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <input
                type="text"
                inputMode="decimal"
                placeholder="Latitude"
                className="input-field"
                value={manualLocation.latitude}
                onChange={(e) => setManualLocation((p) => ({ ...p, latitude: e.target.value }))}
              />
              <input
                type="text"
                inputMode="decimal"
                placeholder="Longitude"
                className="input-field"
                value={manualLocation.longitude}
                onChange={(e) => setManualLocation((p) => ({ ...p, longitude: e.target.value }))}
              />
            </div>
            <div className="mt-2 text-xs text-gray-600">
              If location permission is denied, enter your coordinates here.
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
              autoComplete="username"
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
              autoComplete="current-password"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3 text-lg">
            {submitting ? 'Please wait...' : 'Login'}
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

export default RoleLogin;

