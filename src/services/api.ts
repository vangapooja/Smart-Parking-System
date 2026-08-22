import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

// Storage key for JWT token
export const JWT_STORAGE_KEY = 'parkiq_jwt_token';

// Create central Axios client
export const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor: Attach JWT token if present
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    try {
      const token = localStorage.getItem(JWT_STORAGE_KEY);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.warn('Could not read JWT token from storage', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Catch 401 Unauthorized / Token Expiration
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Check if this is an expired token on protected route (exclude login endpoint)
      const url = error.config?.url || '';
      if (!url.includes('/auth/login')) {
        try {
          localStorage.removeItem(JWT_STORAGE_KEY);
          // Dispatch custom event for app-level session expiration handling
          window.dispatchEvent(new CustomEvent('parkiq:session_expired'));
        } catch (e) {
          // ignore
        }
      }
    }
    return Promise.reject(error);
  }
);
