import axios from 'axios';
import { handleClientMockRequest } from './clientMockEngine';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 3500
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cyber_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors with automatic fallback
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const isServerError = !error.response || 
                          error.response.status === 500 || 
                          error.response.status === 502 || 
                          error.response.status === 504 || 
                          error.code === 'ERR_NETWORK' ||
                          error.code === 'ECONNABORTED';

    if (isServerError && config) {
      try {
        let parsedData = config.data;
        if (typeof config.data === 'string') {
          try { parsedData = JSON.parse(config.data); } catch (e) {}
        }
        const mockData = handleClientMockRequest(config.url, config.method || 'get', parsedData);
        console.info(`🛡️ [Cyber Defender Engine] Serviced offline: ${config.method?.toUpperCase()} ${config.url}`);
        return { data: mockData, status: 200, statusText: 'OK (Local Engine)', headers: {}, config };
      } catch (mockErr) {
        return Promise.reject({
          response: { data: { error: mockErr.message || 'Operation failed' } },
          message: mockErr.message
        });
      }
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('cyber_token');
      localStorage.removeItem('cyber_user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
