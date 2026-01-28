/**
 * Main App Component
 * 
 * Sets up routing for all pages based on user roles:
 * - Public routes: Home, Login, Register
 * - Student routes: Menu browsing, Cart, Orders
 * - UMKM routes: Dashboard, Menu management, Order management
 * - Admin routes: UMKM verification, Statistics
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Student Pages
import Home from './pages/student/Home';
import UMKMMenu from './pages/student/UMKMMenu';
import Cart from './pages/student/Cart';
import StudentOrders from './pages/student/Orders';
import OrderDetail from './pages/student/OrderDetail';
import Favorites from './pages/student/Favorites';
import Profile from './pages/student/Profile';

// UMKM Pages
import UMKMDashboard from './pages/umkm/Dashboard';
import MenuManagement from './pages/umkm/MenuManagement';
import UMKMOrders from './pages/umkm/Orders';
import UMKMProfile from './pages/umkm/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import PendingUMKMs from './pages/admin/PendingUMKMs';
import AllUMKMs from './pages/admin/AllUMKMs';
import AdminUsers from './pages/admin/Users';
import AdminSettings from './pages/admin/Settings';

import './App.css';

// Helper component for role-based redirection
const RoleBasedHome = () => {
    const { user, isAuthenticated } = useAuth();

    if (!isAuthenticated) return <Home />;

    switch (user?.role) {
        case 'admin':
            return <Navigate to="/admin" replace />;
        case 'umkm':
            return <Navigate to="/umkm" replace />;
        default:
            return <Home />;
    }
};

function App() {
    const { loading } = useAuth();

    if (loading) {
        return (
            <div className="app-loading">
                <div className="spinner"></div>
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div className="app">
            <Navbar />
            <main className="main-content">
                <Routes>
                    {/* Public Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Student Routes */}
                    {/* Role-Based Home Redirect */}
                    <Route
                        path="/"
                        element={
                            <RoleBasedHome />
                        }
                    />
                    <Route path="/umkm/:umkmId" element={<UMKMMenu />} />
                    <Route
                        path="/cart"
                        element={
                            <ProtectedRoute roles={['student']}>
                                <Cart />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/orders"
                        element={
                            <ProtectedRoute roles={['student']}>
                                <StudentOrders />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/orders/:orderId"
                        element={
                            <ProtectedRoute roles={['student']}>
                                <OrderDetail />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/favorites"
                        element={
                            <ProtectedRoute roles={['student']}>
                                <Favorites />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute roles={['student']}>
                                <Profile />
                            </ProtectedRoute>
                        }
                    />

                    {/* UMKM Routes */}
                    <Route path="/umkm/settings" element={<Navigate to="/umkm/profile" replace />} />
                    <Route
                        path="/umkm/profile"
                        element={
                            <ProtectedRoute roles={['umkm']}>
                                <UMKMProfile />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/umkm"
                        element={
                            <ProtectedRoute roles={['umkm']}>
                                <UMKMDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/umkm/menus"
                        element={
                            <ProtectedRoute roles={['umkm']}>
                                <MenuManagement />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/umkm/orders"
                        element={
                            <ProtectedRoute roles={['umkm']}>
                                <UMKMOrders />
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Routes */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/pending"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <PendingUMKMs />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/umkms"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AllUMKMs />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/users"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminUsers />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/settings"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminSettings />
                            </ProtectedRoute>
                        }
                    />

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
