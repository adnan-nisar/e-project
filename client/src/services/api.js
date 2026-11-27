import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const customError = {
      status: error.response?.status,
      message: error.response?.data?.message || error.message || 'Something went wrong',
      errors: error.response?.data?.errors,
    };

    if (error.response?.status === 401) {
      // Don't auto-redirect if we're just checking current user on initial load
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        // let AuthContext handle session expiry gracefully
      }
    }

    return Promise.reject(customError);
  }
);

export default api;
