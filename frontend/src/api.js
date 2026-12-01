import axios from 'axios';

// Automatically uses your live Railway backend in production and VITE_API_URL if overridden
const API_URL = import.meta.env.VITE_API_URL || "https://palan-backend-production.up.railway.app";

const API = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Automatically attach authorization token to requests if available
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Redirect to /login if an authenticated request gets 401 (expired/invalid token)
API.interceptors.response.use(
    (response) => response,
    (error) => {
        const url = error.config?.url || '';
        const isAuthEndpoint = url.includes('/api/auth/');
        if (error.response?.status === 401 && !isAuthEndpoint) {
            localStorage.removeItem('authToken');
            localStorage.removeItem('userName');
            if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default API;
