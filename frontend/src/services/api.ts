import axios from 'axios';

// Environment variable for API URL (defaults to localhost:8000)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Refresh Token (Basic)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const { data } = await axios.post(`${API_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          });

          localStorage.setItem('access_token', data.access);
          originalRequest.headers.Authorization = `Bearer ${data.access}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Logout if refresh fails
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Error parsing utility
export interface ApiError {
  fieldErrors: Record<string, string[]>;
  generalError: string;
}

export const parseApiError = (error: any): ApiError => {
  if (error.response?.data) {
    const data = error.response.data;
    const fieldErrors: Record<string, string[]> = {};
    let generalError = '';

    // Check for field-level errors
    Object.keys(data).forEach(key => {
      if (Array.isArray(data[key])) {
        fieldErrors[key] = data[key];
      } else if (typeof data[key] === 'string') {
        if (key === 'detail' || key === 'non_field_errors') {
          generalError = data[key];
        } else {
          fieldErrors[key] = [data[key]];
        }
      }
    });

    return { fieldErrors, generalError: generalError || 'An error occurred' };
  }
  return { fieldErrors: {}, generalError: 'An unexpected error occurred' };
};

// Pagination helper
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export const buildQueryString = (params: Record<string, any>): string => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, String(value));
    }
  });
  return query.toString();
};

export default api;
