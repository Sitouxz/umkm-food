/**
 * Profile Page - Student View
 * Redesigned with new design system
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getImageUrl } from '../../services/api';
import './Student.css';

const Profile = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            logout();
            navigate('/login');
        }
    };

    const menuItems = [
        { icon: 'person', label: 'Edit Profile', link: '/profile/edit' },
        { icon: 'location_on', label: 'Delivery Points', link: '/profile/delivery-points' },
        { icon: 'payment', label: 'Payment Methods', link: '/profile/payment' },
        { icon: 'notifications', label: 'Notifications', link: '/profile/notifications' },
        { icon: 'help', label: 'Help & Support', link: '/profile/help' },
        { icon: 'info', label: 'About App', link: '/profile/about' },
    ];

    return (
        <div className="student-page">
            {/* Header */}
            <div className="profile-header">
                <button className="icon-btn" onClick={() => navigate(-1)}>
                    <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <h1>Profile</h1>
                <button className="icon-btn">
                    <span className="material-symbols-outlined">settings</span>
                </button>
            </div>

            {/* Profile Card */}
            <div className="profile-card">
                <div className="profile-avatar">
                    {user?.avatar ? (
                        <img src={getImageUrl(user.avatar)} alt={user.name} />
                    ) : (
                        <span className="material-symbols-outlined">person</span>
                    )}
                </div>
                <div className="profile-info">
                    <h2 className="profile-name">{user?.name || 'Student Name'}</h2>
                    <p className="profile-email">{user?.email || 'student@unklab.ac.id'}</p>
                    <span className="profile-badge">
                        <span className="material-symbols-outlined">school</span>
                        UNKLAB Student
                    </span>
                </div>
                <button className="edit-profile-btn">
                    <span className="material-symbols-outlined">edit</span>
                </button>
            </div>

            {/* Stats Row */}
            <div className="profile-stats">
                <div className="profile-stat">
                    <span className="stat-value">12</span>
                    <span className="stat-label">Orders</span>
                </div>
                <div className="profile-stat">
                    <span className="stat-value">4</span>
                    <span className="stat-label">Favorites</span>
                </div>
                <div className="profile-stat">
                    <span className="stat-value">3</span>
                    <span className="stat-label">Reviews</span>
                </div>
            </div>

            {/* Menu List */}
            <div className="profile-menu">
                {menuItems.map((item, idx) => (
                    <Link key={idx} to={item.link} className="profile-menu-item">
                        <div className="menu-item-icon">
                            <span className="material-symbols-outlined">{item.icon}</span>
                        </div>
                        <span className="menu-item-label">{item.label}</span>
                        <span className="material-symbols-outlined menu-item-arrow">chevron_right</span>
                    </Link>
                ))}
            </div>

            {/* Logout Button */}
            <div className="profile-logout-section">
                <button className="logout-btn" onClick={handleLogout}>
                    <span className="material-symbols-outlined">logout</span>
                    Logout
                </button>
            </div>

            {/* App Version */}
            <div className="app-version">
                <span>UNKLAB Food v1.0.0</span>
            </div>

            {/* Bottom Navigation */}
            <nav className="bottom-nav">
                <div className="bottom-nav-inner">
                    <Link to="/" className="bottom-nav-item">
                        <div className="nav-icon-wrapper">
                            <span className="material-symbols-outlined">home</span>
                        </div>
                        <span className="nav-label">Home</span>
                    </Link>
                    <Link to="/orders" className="bottom-nav-item">
                        <div className="nav-icon-wrapper">
                            <span className="material-symbols-outlined">receipt_long</span>
                        </div>
                        <span className="nav-label">Orders</span>
                    </Link>
                    <Link to="/favorites" className="bottom-nav-item">
                        <div className="nav-icon-wrapper">
                            <span className="material-symbols-outlined">favorite</span>
                        </div>
                        <span className="nav-label">Favorites</span>
                    </Link>
                    <Link to="/profile" className="bottom-nav-item active">
                        <div className="nav-icon-wrapper">
                            <span className="material-symbols-outlined">person</span>
                        </div>
                        <span className="nav-label">Profile</span>
                    </Link>
                </div>
            </nav>
        </div>
    );
};

export default Profile;
