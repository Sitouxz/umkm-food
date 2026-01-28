/**
 * Authentication Context
 * 
 * Provides global authentication state and functions:
 * - user: Current logged-in user object
 * - token: JWT token
 * - login/logout: Auth functions
 * - isAuthenticated: Quick check for auth status
 * - hasRole: Role checking helper
 * 
 * Usage: const { user, login, logout } = useAuth();
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Initialize auth state from localStorage on mount
    useEffect(() => {
        const initAuth = async () => {
            const storedToken = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');

            if (storedToken && storedUser) {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));

                // Verify token is still valid by fetching profile
                try {
                    const response = await authAPI.getProfile();
                    setUser(response.data.user);
                    localStorage.setItem('user', JSON.stringify(response.data.user));
                } catch (err) {
                    // Token invalid, clear auth state
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    setToken(null);
                    setUser(null);
                }
            }

            setLoading(false);
        };

        initAuth();
    }, []);

    /**
     * Login user with credentials
     * @param {Object} credentials - { email, password }
     * @returns {Object} - User data on success
     */
    const login = async (credentials) => {
        setError(null);
        try {
            const response = await authAPI.login(credentials);
            const { token: newToken, user: userData } = response.data;

            // Store in localStorage
            localStorage.setItem('token', newToken);
            localStorage.setItem('user', JSON.stringify(userData));

            // Update state
            setToken(newToken);
            setUser(userData);

            return userData;
        } catch (err) {
            const message = err.response?.data?.message || 'Login failed';
            setError(message);
            throw new Error(message);
        }
    };

    /**
     * Register new user
     * @param {FormData} formData - Registration data (includes KTP for UMKM)
     * @returns {Object} - Response data
     */
    const register = async (formData) => {
        setError(null);
        try {
            const response = await authAPI.register(formData);

            // For students, auto-login after registration
            if (response.data.token) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                setToken(response.data.token);
                setUser(response.data.user);
            }

            return response.data;
        } catch (err) {
            const message = err.response?.data?.message || 'Registration failed';
            setError(message);
            throw new Error(message);
        }
    };

    /**
     * Logout user
     */
    const logout = useCallback(() => {
        // Clear localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        // Clear state
        setToken(null);
        setUser(null);
        setError(null);
    }, []);

    /**
     * Check if user is authenticated
     */
    const isAuthenticated = !!token && !!user;

    /**
     * Check if user has a specific role
     * @param {string|string[]} roles - Role or array of roles to check
     */
    const hasRole = useCallback((roles) => {
        if (!user) return false;

        if (Array.isArray(roles)) {
            return roles.includes(user.role);
        }

        return user.role === roles;
    }, [user]);

    /**
     * Refresh user data from server
     */
    const refreshUser = async () => {
        try {
            const response = await authAPI.getProfile();
            setUser(response.data.user);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            return response.data.user;
        } catch (err) {
            console.error('Failed to refresh user:', err);
        }
    };

    /**
     * Toggle UMKM open/closed status
     */
    const toggleOpen = async () => {
        try {
            const response = await authAPI.toggleOpen();
            // Update user state with new isOpen value
            const updatedUser = { ...user, isOpen: response.data.isOpen };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            return response.data;
        } catch (err) {
            const message = err.response?.data?.message || 'Failed to toggle status';
            throw new Error(message);
        }
    };

    const value = {
        user,
        token,
        loading,
        error,
        isAuthenticated,
        login,
        register,
        logout,
        hasRole,
        refreshUser,
        toggleOpen,
        clearError: () => setError(null)
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
