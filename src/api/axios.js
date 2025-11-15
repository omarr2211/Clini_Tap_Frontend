import axios from 'axios';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

const api = axios.create({
  baseURL: '/api', // Use Vite proxy instead of direct backend URL
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // send cookies for auth
});

// Configure NProgress for global loading bar
NProgress.configure({ showSpinner: false, trickleSpeed: 150 });

// Add token automatically if exists and start loader
api.interceptors.request.use(config => {
  NProgress.start();
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => Promise.reject(error));

// Stop loader on response
api.interceptors.response.use(
  (response) => {
    NProgress.done();
    return response;
  },
  (error) => {
    NProgress.done();
    
    // Handle 401 Unauthorized errors
    if (error.response?.status === 401) {
      // Clear invalid token - let AuthContext handle the redirect
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      try {
        window.dispatchEvent(new CustomEvent('auth:logout'));
      } catch {}
    }
    
    return Promise.reject(error);
  }
);

export default api;
