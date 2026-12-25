import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

axiosClient.interceptors.request.use((config) => {
  try {
    const saved = localStorage.getItem('sharespace_user');
    const user = saved ? JSON.parse(saved) : null;
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
  } catch {
    // ignore malformed localStorage
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthEndpoint = error.config?.url?.includes('/auth/');

    if ((status === 401 || status === 403) && !isAuthEndpoint) {
      localStorage.removeItem('sharespace_user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }

    let message = 'Something went wrong. Please try again.';

    if (error.response?.data) {
      const data = error.response.data;
      if (typeof data === 'string') {
        message = data;
      } else if (data.error) {
        message = data.error;
      } else if (data.message) {
        message = data.message;
      } else if (typeof data === 'object') {
        const values = Object.values(data).filter(Boolean);
        if (values.length > 0) {
          message = values.join(' • ');
        }
      }
    } else if (status === 401 || status === 403) {
      message = 'Your session has expired. Please log in again.';
    } else if (error.request) {
      message = import.meta.env.DEV
        ? 'Cannot reach server. Make sure the backend is running on http://localhost:8080.'
        : 'Cannot reach the server right now. Please try again in a moment.';
    } else if (error.message) {
      message = error.message;
    }

    const normalizedError = new Error(message);
    normalizedError.status = status;
    return Promise.reject(normalizedError);
  }
);

export default axiosClient;
