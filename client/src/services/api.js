/**
 * Axios API Configuration
 * 
 * Creates a pre-configured axios instance with:
 * - Base URL pointing to the backend
 * - Automatic JWT token attachment
 * - Response interceptors for error handling
 */

import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor - Add auth token to every request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - Handle common errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            // Handle 401 Unauthorized - Token expired or invalid
            if (error.response.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                // Only redirect if not already on login page
                if (window.location.pathname !== '/login') {
                    window.location.href = '/login';
                }
            }
        }
        return Promise.reject(error);
    }
);

// ======================
// AUTH API
// ======================

export const authAPI = {
    register: (formData) => api.post('/auth/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    login: (credentials) => api.post('/auth/login', credentials),
    getProfile: () => api.get('/auth/me'),
    updateProfile: (data) => {
        // If data is FormData, let axios set the content type
        const config = data instanceof FormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
        return api.put('/auth/me', data, config);
    },
    toggleOpenStatus: () => api.put('/auth/toggle-open')
};

// ======================
// MENU API
// ======================

export const menuAPI = {
    getAllUMKMs: () => api.get('/menus/all-umkms'),
    getMenusByUMKM: (umkmId) => api.get(`/menus/umkm/${umkmId}`),
    getMenuById: (id) => api.get(`/menus/${id}`),
    getMyMenus: () => api.get('/menus/my-menus'),
    createMenu: (formData) => api.post('/menus', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    updateMenu: (id, formData) => api.put(`/menus/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    updateStock: (id, dailyStock) => api.put(`/menus/${id}/stock`, { dailyStock }),
    deleteMenu: (id) => api.delete(`/menus/${id}`)
};

// ======================
// ORDER API
// ======================

export const orderAPI = {
    createOrder: (orderData) => api.post('/orders', orderData),
    getMyOrders: () => api.get('/orders/my-orders'),
    getUMKMOrders: (status) => api.get('/orders/umkm-orders', { params: { status } }),
    getUMKMStats: () => api.get('/orders/umkm-stats'),
    getOrderById: (id) => api.get(`/orders/${id}`),
    uploadPaymentProof: (id, formData) => api.post(`/orders/${id}/payment-proof`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
    cancelOrder: (id, reason) => api.put(`/orders/${id}/cancel`, { reason })
};

// ======================
// ADMIN API
// ======================

export const adminAPI = {
    getPendingUMKMs: () => api.get('/admin/pending-umkms'),
    getAllUMKMs: (status) => api.get('/admin/all-umkms', { params: { status } }),
    getUMKMDetails: (id) => api.get(`/admin/umkm/${id}`),
    approveUMKM: (id) => api.put(`/admin/approve-umkm/${id}`),
    rejectUMKM: (id, reason) => api.delete(`/admin/reject-umkm/${id}`, { data: { reason } }),
    getStats: () => api.get('/admin/stats')
};

/**
 * Helper to get the full image URL
 * If the path starts with data: (base64) or http, it's returned as is.
 * Otherwise, it's prepended with the server URL.
 */
export const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('data:') || imagePath.startsWith('http')) {
        return imagePath;
    }
    const baseURL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '');
    return `${baseURL}${imagePath}`;
};

export default api;
