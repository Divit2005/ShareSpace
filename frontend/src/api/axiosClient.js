import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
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
    } else if (error.request) {
      message = import.meta.env.DEV
        ? 'Cannot reach server. Make sure the backend is running on http://localhost:8080.'
        : 'Cannot reach the server right now. Please try again in a moment.';
    } else if (error.message) {
      message = error.message;
    }

    const normalizedError = new Error(message);
    normalizedError.status = error.response?.status;
    return Promise.reject(normalizedError);
  }
);

export default axiosClient;
