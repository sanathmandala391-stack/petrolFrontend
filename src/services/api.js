import axios from 'axios';

const API_URL = 'https://petrolbackend-2tr6.onrender.com/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  checkSetup: () => api.get('/auth/check-setup'),
  setup: (data) => api.post('/auth/setup', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  register: (data) => api.post('/auth/register', data),
  getOperators: () => api.get('/auth/operators')
};

// Public API
export const publicAPI = {
  getBunkInfo: () => api.get('/public/bunk'),
  getPrices: () => api.get('/public/prices')
};

// Dashboard API
export const dashboardAPI = {
  getManagerData: () => api.get('/dashboard/manager'),
  getOperatorData: () => api.get('/dashboard/operator'),
  getOperatorPerformance: () => api.get('/dashboard/operator-performance')
};

// Sales API
export const salesAPI = {
  create: (data) => api.post('/sales', data),
  getAll: (params) => api.get('/sales', { params }),
  getToday: () => api.get('/sales/today')
};

// Stock API
export const stockAPI = {
  getAll: () => api.get('/stock'),
  refill: (data) => api.post('/stock/refill', data),
  updatePrice: (data) => api.put('/stock/price', data),
  initialize: (data) => api.post('/stock/initialize', data)
};

// Shifts API
export const shiftsAPI = {
  getCurrent: () => api.get('/shifts/current'),
  getActive: () => api.get('/shifts/active'),
  end: () => api.post('/shifts/end'),
  getHistory: (params) => api.get('/shifts/history', { params })
};

// Attendance API
export const attendanceAPI = {
  getAll: (params) => api.get('/attendance', { params }),
  getToday: () => api.get('/attendance/today'),
  getMonthly: (year, month, userId) => 
    api.get(`/attendance/monthly/${year}/${month}`, { params: { userId } })
};

export default api;
