/**
 * Protected Route Component
 * 
 * Wraps routes that require authentication and/or specific roles.
 * Redirects to login if not authenticated, or to home if unauthorized.
 * 
 * Usage:
 *   <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
 *   <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminPanel /></ProtectedRoute>} />
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, roles = [] }) => {
    const { user, isAuthenticated, loading } = useAuth();
    const location = useLocation();

    // Show loading state while checking auth
    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    // Not authenticated - redirect to login
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Check role requirements if specified
    if (roles.length > 0 && !roles.includes(user?.role)) {
        // Redirect based on user role
        if (user?.role === 'admin') {
            return <Navigate to="/admin" replace />;
        } else if (user?.role === 'umkm') {
            return <Navigate to="/umkm" replace />;
        } else {
            return <Navigate to="/" replace />;
        }
    }

    // Authorized - render children
    return children;
};

export default ProtectedRoute;
