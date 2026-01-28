/**
 * Admin Dashboard Page
 * 
 * Based on admin-dashboard.html
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import AdminBottomNav from '../../components/AdminBottomNav';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';
import './AdminModern.css';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await adminAPI.getStats();
            setStats(response.data);
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        } finally {
            setLoading(false);
        }
    };

    // Format price
    const formatPrice = (price) => {
        if (!price) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    // Calculate generic trend (mock logic if not provided by backend yet)
    const getTrend = (current, key) => {
        // Just static mock for now as backend likely doesn't send "yesterday" data
        return "+5.2%";
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="admin-page">
            {/* Top Bar */}
            <div className="top-bar">
                <div className="user-profile-header">
                    <div className="avatar-circle">
                        <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuABtWM--nZsxK_FUrptDzBjgZiCqw4V4giDxQ_KxhV5KFwh9lN6KcCfrlo0oiIW2VXJ3TRyJCdrG4AGKYczhAW5w5THQ0Lqa4SJMmwL1Yx4Xk5dFUH58gTJh18os5bCLPQnWdf7Fol0nN5v1A00akgGoEkCGGGcVj7YnV4QIsCngHmSuHpr9qd1_dkOuqDwCAs9bSOPZFWJg65xfkl_kndYsSE55uWqgXAto-JVPlpDHDghjh_I5jjqHTPGghb4CjwZNvkkcpqOT8g4" alt="Admin" />
                    </div>
                    <div className="header-text">
                        <h1>Welcome back</h1>
                        <h2>Admin</h2>
                    </div>
                </div>
                <button className="icon-btn">
                    <span className="material-symbols-outlined">notifications</span>
                    <span className="notification-dot"></span>
                </button>
            </div>

            {/* Main Content */}
            <main className="admin-content">
                {/* Metrics Grid */}
                <div className="stats-grid">
                    {/* Students Card */}
                    <div className="stat-card">
                        <div className="stat-header">
                            <div className="stat-icon-wrapper stat-icon-blue">
                                <span className="material-symbols-outlined">school</span>
                            </div>
                            <span className="trend-badge">+5.2%</span>
                        </div>
                        <div>
                            <p className="stat-label">Total Students</p>
                            <p className="stat-value">{stats?.students || 0}</p>
                        </div>
                    </div>

                    {/* UMKMs Card */}
                    <div className="stat-card">
                        <div className="stat-header">
                            <div className="stat-icon-wrapper stat-icon-purple">
                                <span className="material-symbols-outlined">storefront</span>
                            </div>
                            <span className="trend-badge">+{stats?.pendingUMKMs || 0} New</span>
                        </div>
                        <div>
                            <p className="stat-label">Active UMKMs</p>
                            <p className="stat-value">{stats?.approvedUMKMs || 0}</p>
                        </div>
                    </div>

                    {/* Daily Orders (Large) */}
                    <div className="stat-card large-stat-card">
                        <div className="large-stat-bg"></div>
                        <div style={{ zIndex: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <div style={{ padding: '0.375rem', backgroundColor: 'rgba(19, 236, 55, 0.2)', borderRadius: '0.375rem' }}>
                                    <span className="material-symbols-outlined" style={{ color: '#15803d', fontSize: '1rem' }}>shopping_cart</span>
                                </div>
                                <p className="stat-label">Total Orders</p>
                            </div>
                            <p className="stat-value" style={{ fontSize: '1.875rem' }}>{stats?.totalOrders || 0}</p>
                            <p className="stat-label" style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>~ {formatPrice(stats?.totalRevenue)} Revenue</p>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', zIndex: 10 }}>
                            <span className="trend-badge">
                                <span className="material-symbols-outlined" style={{ fontSize: '1rem', verticalAlign: 'middle' }}>trending_up</span>
                                12%
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>vs yesterday</span>
                        </div>
                    </div>
                </div>

                {/* Weekly Chart */}
                <div className="stat-card" style={{ height: '20rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1rem' }}>
                        <div>
                            <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Weekly Order Trends</h3>
                            <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0, marginTop: '0.25rem' }}>Order volume last 7 days</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{stats?.totalOrders || 0}</p>
                            <p style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: 500, margin: 0 }}>+8% Growth</p>
                        </div>
                    </div>
                    <div style={{ width: '100%', height: 'calc(100% - 3rem)' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={[
                                { name: 'Mon', orders: 65 },
                                { name: 'Tue', orders: 59 },
                                { name: 'Wed', orders: 80 },
                                { name: 'Thu', orders: 81 },
                                { name: 'Fri', orders: 56 },
                                { name: 'Sat', orders: 55 },
                                { name: 'Sun', orders: 40 },
                            ]}>
                                <defs>
                                    <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#13ec37" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#13ec37" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis
                                    dataKey="name"
                                    tick={{ fontSize: 12, fill: '#94a3b8' }}
                                    axisLine={false}
                                    tickLine={false}
                                    dy={10}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ stroke: '#13ec37', strokeWidth: 1, strokeDasharray: '4 4' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="orders"
                                    stroke="#13ec37"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorOrders)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pending Approvals Action */}
                <div className="action-card" onClick={() => navigate('/admin/pending')}>
                    <div className="action-content">
                        <div className="action-icon" style={{ backgroundColor: '#fffbeb', color: '#d97706' }}>
                            <span className="material-symbols-outlined">verified_user</span>
                        </div>
                        <div className="action-text">
                            <h3>Pending Approvals</h3>
                            <p>Review new vendor requests</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {stats?.pendingUMKMs > 0 && (
                            <span style={{ backgroundColor: '#13ec37', color: '#111812', fontSize: '0.75rem', fontWeight: 700, padding: '0.25rem 0.625rem', borderRadius: '9999px' }}>
                                {stats.pendingUMKMs} New
                            </span>
                        )}
                        <span className="material-symbols-outlined" style={{ color: '#94a3b8' }}>chevron_right</span>
                    </div>
                </div>

                {/* System Health Widget */}
                <div className="stat-card">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ position: 'relative', display: 'flex', height: '0.75rem', width: '0.75rem' }}>
                                <span style={{ position: 'absolute', display: 'inline-flex', height: '100%', width: '100%', borderRadius: '9999px', backgroundColor: '#13ec37', opacity: 0.75, animation: 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite' }} className="animate-ping"></span>
                                <span style={{ position: 'relative', display: 'inline-flex', borderRadius: '9999px', height: '0.75rem', width: '0.75rem', backgroundColor: '#13ec37' }}></span>
                            </span>
                            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, margin: 0 }}>System Operational</h3>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Database: Healthy</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b' }}>
                            <span>Server Load</span>
                            <span>42%</span>
                        </div>
                        <div style={{ height: '0.5rem', width: '100%', backgroundColor: '#f1f5f9', borderRadius: '9999px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: '42%', backgroundColor: '#13ec37', borderRadius: '9999px' }}></div>
                        </div>
                    </div>
                </div>
            </main>

            <AdminBottomNav />
        </div>
    );
};

export default Dashboard;
