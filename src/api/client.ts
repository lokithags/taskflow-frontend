/** Axios client with JWT interceptor and error handling. */

import axios, { type InternalAxiosRequestConfig } from 'axios';
import { auth } from '../auth/token';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 15000,
});

// Request interceptor: attach JWT
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = auth.getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error),
);

// Response interceptor: handle 401 (expired token)
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            auth.removeToken();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    },
);

export default apiClient;
