/**
 * Navbar Component
 * 
 * Navigation bar with:
 * - Logo/brand
 * - Role-based menu items
 * - Cart indicator (for students)
 * - User menu with logout
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const { cartCount } = useCart();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    // Get navigation links based on user role
    const getNavLinks = () => {
        if (!isAuthenticated) {
            return [
                { path: '/', label: 'Beranda' },
                { path: '/login', label: 'Masuk' },
                { path: '/register', label: 'Daftar' }
            ];
        }

        switch (user?.role) {
            case 'admin':
                return [
                    { path: '/admin', label: 'Dashboard' },
                    { path: '/admin/pending', label: 'Verifikasi UMKM' },
                    { path: '/admin/umkms', label: 'Semua UMKM' }
                ];
            case 'umkm':
                return [
                    { path: '/umkm', label: 'Dashboard' },
                    { path: '/umkm/menus', label: 'Menu Saya' },
                    { path: '/umkm/orders', label: 'Pesanan' },
                    { path: '/umkm/profile', label: 'Profil Toko' }
                ];
            default: // student
                return [
                    { path: '/', label: 'Beranda' },
                    { path: '/orders', label: 'Pesanan Saya' }
                ];
        }
    };

    const navLinks = getNavLinks();

    const getHomeLink = () => {
        if (!isAuthenticated) return '/';
        if (user?.role === 'admin') return '/admin';
        if (user?.role === 'umkm') return '/umkm';
        return '/';
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                {/* Logo */}
                <Link to={getHomeLink()} className="navbar-brand">
                    <span className="brand-icon">🍔</span>
                    <span className="brand-text">UMKM Food</span>
                </Link>

                {/* Desktop Navigation */}
                <div className="navbar-menu">
                    {navLinks.map(link => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>

                {/* Right Section */}
                <div className="navbar-right">
                    {/* Cart (Student only) */}
                    {isAuthenticated && user?.role === 'student' && (
                        <Link to="/cart" className="cart-button">
                            <span className="cart-icon">🛒</span>
                            {cartCount > 0 && (
                                <span className="cart-badge">{cartCount}</span>
                            )}
                        </Link>
                    )}

                    {/* User Menu */}
                    {isAuthenticated ? (
                        <div className="user-menu">
                            <div className="user-info">
                                <span className="user-name">{user?.name}</span>
                                <span className="user-role">{user?.role}</span>
                            </div>
                            <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                                Keluar
                            </button>
                        </div>
                    ) : (
                        <div className="auth-buttons">
                            <Link to="/login" className="btn btn-outline btn-sm">
                                Masuk
                            </Link>
                            <Link to="/register" className="btn btn-primary btn-sm">
                                Daftar
                            </Link>
                        </div>
                    )}

                    {/* Mobile Menu Button */}
                    <button
                        className="mobile-menu-btn"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label="Toggle menu"
                    >
                        <span className={`hamburger ${mobileMenuOpen ? 'open' : ''}`}></span>
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="mobile-menu">
                    {navLinks.map(link => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`mobile-nav-link ${isActive(link.path) ? 'active' : ''}`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            {link.label}
                        </Link>
                    ))}
                    {isAuthenticated && (
                        <button
                            onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                            className="mobile-nav-link logout"
                        >
                            Keluar
                        </button>
                    )}
                </div>
            )}
        </nav>
    );
};

export default Navbar;
