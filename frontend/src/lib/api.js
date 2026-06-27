import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for handle 500 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 500) {
      console.error('API Error (500):', error.response.data);
      // Optional: Toast notification could be triggered here
    }
    return Promise.reject(error);
  }
);

/**
 * Agent API
 */
export const startSession = async (persona) => {
  const { data } = await api.post('/api/agent/start', { persona });
  return data;
};

export const sendMessage = async (sessionId, message) => {
  const { data } = await api.post('/api/agent/chat', { sessionId, message });
  return data;
};

export const resetSession = async (sessionId) => {
  const { data } = await api.post('/api/agent/reset', { sessionId });
  return data;
};

export const updateAgentSession = async (sessionId, updates) => {
  const { data } = await api.post('/api/agent/update', { sessionId, updates });
  return data;
};

/**
 * HR API
 */
export const getHRSessions = async () => {
  const { data } = await api.get('/api/hr/sessions');
  return data;
};

export const getSession = async (sessionId) => {
  const { data } = await api.get(`/api/hr/session/${sessionId}`);
  return data;
};

export const sendHREmail = async (sessionId) => {
  const { data } = await api.post('/api/hr/email', { sessionId });
  return data;
};

/**
 * Analytics API
 */
export const getAnalyticsOverview = async () => {
  const { data } = await api.get('/api/analytics/overview');
  return data;
};

/**
 * Auth API
 */
export const loginUser = async (credentials) => {
  const { data } = await api.post('/api/auth/login', credentials);
  return data;
};

export const registerUser = async (userData) => {
  const { data } = await api.post('/api/auth/register', userData);
  return data;
};

export const getUserSession = async () => {
  const { data } = await api.get('/api/user/session');
  return data;
};

export default api;
