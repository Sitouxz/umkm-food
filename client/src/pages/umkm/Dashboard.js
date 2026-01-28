/**
 * UMKM Dashboard Page
 * Redesigned with new design system
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { orderAPI, getImageUrl } from '../../services/api';
import './UMKM.css';

const Dashboard = () => {
    const navigate = useNavigate();
    const { user, toggleOpen } = useAuth();
    const [stats, setStats] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toggleLoading, setToggleLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('paid');
    const [expandedOrder, setExpandedOrder] = useState(null);

    const statusTabs = [
        { id: 'paid', label: 'Incoming', count: 0 },
        { id: 'processing', label: 'Processing', count: 0 },
        { id: 'ready', label: 'Ready', count: 0 },
        { id: 'delivering', label: 'Delivering', count: 0 }
    ];

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, ordersRes] = await Promise.all([
                orderAPI.getUMKMStats(),
                orderAPI.getUMKMOrders()
            ]);
            setStats(statsRes.data.stats);
            setOrders(ordersRes.data.orders);
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleOpen = async () => {
        setToggleLoading(true);
        try {
            await toggleOpen();
        } catch (err) {
            alert(err.message);
        } finally {
            setToggleLoading(false);
        }
    };

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            await orderAPI.updateOrderStatus(orderId, newStatus);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update status');
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / (1000 * 60));

        if (diffMins < 60) {
            return `${diffMins}m ago`;
        }
        const diffHrs = Math.floor(diffMins / 60);
        if (diffHrs < 24) {
            return `${diffHrs}h ago`;
        }
        return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    };

    // Update tab counts based on orders
    const getTabCounts = () => {
        const counts = {};
        statusTabs.forEach(tab => {
            counts[tab.id] = orders.filter(o => o.status === tab.id).length;
        });
        return counts;
    };

    const tabCounts = getTabCounts();
    const filteredOrders = orders.filter(o => o.status === activeTab);

    const pendingCount = stats?.paid?.count || 0;
    const todayRevenue = (stats?.completed?.amount || 0) + (stats?.delivering?.amount || 0);

    if (loading) {
        return (
            <div className="loading-container" style={{ minHeight: '100dvh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="umkm-page">
            {/* Header */}
            <div className="umkm-header">
                <div className="umkm-header-top">
                    <div>
                        <h1>Order Dashboard</h1>
                        <p className="umkm-header-subtitle">{user?.businessName}</p>
                    </div>
                    <button className="icon-btn" onClick={() => navigate('/umkm/settings')}>
                        <span className="material-symbols-outlined">settings</span>
                    </button>
                </div>

                {/* Quick Stats */}
                <div className="quick-stats-row">
                    <div className="quick-stat-card pending">
                        <div className="quick-stat-header">
                            <div className="quick-stat-icon">
                                <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>pending_actions</span>
                            </div>
                            <span className="quick-stat-label">Pending</span>
                        </div>
                        <span className="quick-stat-value">{pendingCount}</span>
                    </div>
                    <div className="quick-stat-card revenue">
                        <div className="quick-stat-header">
                            <div className="quick-stat-icon">
                                <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>payments</span>
                            </div>
                            <span className="quick-stat-label">Revenue Today</span>
                        </div>
                        <span className="quick-stat-value">{formatPrice(todayRevenue)}</span>
                    </div>
                </div>

                {/* Store Toggle */}
                <div className="store-toggle-card">
                    <div className="toggle-info">
                        <h3>Store Status</h3>
                        <p>Customers {user?.isOpen ? 'can' : 'cannot'} order</p>
                    </div>
                    <button
                        className={`toggle-btn ${user?.isOpen ? 'open' : 'closed'}`}
                        onClick={handleToggleOpen}
                        disabled={toggleLoading}
                    >
                        <span className="toggle-indicator"></span>
                        <span className="toggle-label">
                            {toggleLoading ? '...' : (user?.isOpen ? 'OPEN' : 'CLOSED')}
                        </span>
                    </button>
                </div>

                {/* Status Tabs */}
                <div className="status-tabs">
                    {statusTabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`status-tab ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                            {tabCounts[tab.id] > 0 && (
                                <span className="count-badge">{tabCounts[tab.id]}</span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Orders List */}
            <div className="umkm-orders-content">
                {filteredOrders.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📭</div>
                        <h3>No orders</h3>
                        <p>No {activeTab} orders at the moment</p>
                    </div>
                ) : (
                    <div className="umkm-orders-list">
                        {filteredOrders.map(order => (
                            <div
                                key={order._id}
                                className={`umkm-order-card ${expandedOrder === order._id ? 'expanded' : ''}`}
                            >
                                <div
                                    className="umkm-order-main"
                                    onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                                >
                                    <div className="umkm-order-header">
                                        <span className="umkm-order-id">#{order._id.slice(-6).toUpperCase()}</span>
                                        <span className="umkm-order-time">{formatTime(order.createdAt)}</span>
                                    </div>

                                    <div className="umkm-order-customer">
                                        <div className="customer-avatar">
                                            <span className="material-symbols-outlined">person</span>
                                        </div>
                                        <div className="customer-info">
                                            <h4 className="customer-name">{order.studentId?.name || 'Unknown'}</h4>
                                            <span className="customer-phone">{order.studentId?.phone || 'No phone'}</span>
                                        </div>
                                    </div>

                                    <div className="umkm-order-items">
                                        {order.items.map((item, idx) => (
                                            <span key={idx} className="order-item-badge">
                                                {item.qty}x {item.name}
                                            </span>
                                        ))}
                                    </div>

                                    {order.notes && (
                                        <div className="umkm-order-notes">
                                            <span className="material-symbols-outlined" style={{ fontSize: '1rem', marginRight: '0.25rem' }}>note</span>
                                            {order.notes}
                                        </div>
                                    )}

                                    <div className="umkm-order-footer">
                                        <span className="umkm-order-total">{formatPrice(order.totalAmount)}</span>
                                        <span className="material-symbols-outlined" style={{ color: 'var(--gray-400)' }}>
                                            {expandedOrder === order._id ? 'expand_less' : 'expand_more'}
                                        </span>
                                    </div>
                                </div>

                                {/* Expanded Actions */}
                                {expandedOrder === order._id && (
                                    <div className="umkm-order-expanded">
                                        {order.paymentProofImage && (
                                            <div className="payment-proof-section">
                                                <h4>Payment Proof</h4>
                                                <img
                                                    src={getImageUrl(order.paymentProofImage)}
                                                    alt="Payment proof"
                                                    className="payment-proof-image"
                                                />
                                            </div>
                                        )}

                                        <div className="umkm-order-actions">
                                            {activeTab === 'paid' && (
                                                <>
                                                    <button
                                                        className="umkm-order-action-btn accept"
                                                        onClick={() => handleUpdateStatus(order._id, 'processing')}
                                                    >
                                                        <span className="material-symbols-outlined">check</span>
                                                        Accept Order
                                                    </button>
                                                    <button
                                                        className="umkm-order-action-btn reject"
                                                        onClick={() => handleUpdateStatus(order._id, 'cancelled')}
                                                    >
                                                        <span className="material-symbols-outlined">close</span>
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                            {activeTab === 'processing' && (
                                                <button
                                                    className="umkm-order-action-btn status"
                                                    onClick={() => handleUpdateStatus(order._id, 'ready')}
                                                >
                                                    <span className="material-symbols-outlined">done_all</span>
                                                    Mark as Ready
                                                </button>
                                            )}
                                            {activeTab === 'ready' && (
                                                <button
                                                    className="umkm-order-action-btn status"
                                                    onClick={() => handleUpdateStatus(order._id, 'delivering')}
                                                >
                                                    <span className="material-symbols-outlined">local_shipping</span>
                                                    Start Delivery
                                                </button>
                                            )}
                                            {activeTab === 'delivering' && (
                                                <button
                                                    className="umkm-order-action-btn accept"
                                                    onClick={() => handleUpdateStatus(order._id, 'completed')}
                                                >
                                                    <span className="material-symbols-outlined">verified</span>
                                                    Complete Order
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Bottom Navigation */}
            <nav className="umkm-bottom-nav">
                <div className="umkm-bottom-nav-inner">
                    <Link to="/umkm" className="umkm-nav-item active">
                        <div className="nav-icon-wrapper">
                            <span className="material-symbols-outlined">receipt_long</span>
                        </div>
                        <span className="nav-label">Orders</span>
                    </Link>
                    <Link to="/umkm/menus" className="umkm-nav-item">
                        <div className="nav-icon-wrapper">
                            <span className="material-symbols-outlined">restaurant_menu</span>
                        </div>
                        <span className="nav-label">Menu</span>
                    </Link>
                    <Link to="/umkm/settings" className="umkm-nav-item">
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

export default Dashboard;
