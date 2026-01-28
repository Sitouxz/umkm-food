/**
 * Student Orders Page
 * Redesigned with new design system
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { orderAPI } from '../../services/api';
import './Student.css';

const Orders = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeFilter, setActiveFilter] = useState('all');

    const filters = [
        { id: 'all', label: 'All' },
        { id: 'active', label: 'Active' },
        { id: 'completed', label: 'Completed' },
        { id: 'cancelled', label: 'Cancelled' }
    ];

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await orderAPI.getMyOrders();
            setOrders(response.data.orders);
        } catch (err) {
            setError('Gagal memuat pesanan');
        } finally {
            setLoading(false);
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));

        if (diffHrs < 24) {
            return `${diffHrs}h ago`;
        }
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short'
        });
    };

    const getStatusLabel = (status) => {
        const labels = {
            pending_payment: 'Pending Payment',
            paid: 'Awaiting Confirmation',
            processing: 'Processing',
            ready: 'Ready for Pickup',
            delivering: 'Delivering',
            completed: 'Completed',
            cancelled: 'Cancelled'
        };
        return labels[status] || status;
    };

    const getFilteredOrders = () => {
        if (activeFilter === 'all') return orders;
        if (activeFilter === 'active') {
            return orders.filter(o =>
                ['pending_payment', 'paid', 'processing', 'ready', 'delivering'].includes(o.status)
            );
        }
        if (activeFilter === 'completed') {
            return orders.filter(o => o.status === 'completed');
        }
        if (activeFilter === 'cancelled') {
            return orders.filter(o => o.status === 'cancelled');
        }
        return orders;
    };

    const getActionButton = (order) => {
        if (order.status === 'pending_payment') {
            return (
                <button className="order-action-btn primary">
                    <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>upload</span>
                    Upload Proof
                </button>
            );
        }
        if (order.status === 'completed') {
            return (
                <button className="order-action-btn secondary">
                    <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>refresh</span>
                    Reorder
                </button>
            );
        }
        return null;
    };

    if (loading) {
        return (
            <div className="loading-container" style={{ minHeight: '100dvh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    const filteredOrders = getFilteredOrders();

    return (
        <div className="orders-page">
            {/* Header */}
            <div className="orders-header">
                <div className="orders-header-top">
                    <button className="icon-btn" onClick={() => navigate(-1)}>
                        <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <h1>Order History</h1>
                </div>

                {/* Filter Chips */}
                <div className="order-filters">
                    {filters.map(filter => (
                        <button
                            key={filter.id}
                            className={`order-filter-chip ${activeFilter === filter.id ? 'active' : ''}`}
                            onClick={() => setActiveFilter(filter.id)}
                        >
                            {filter.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="orders-content">
                {error && (
                    <div className="alert alert-error">
                        <span className="material-symbols-outlined">error</span>
                        {error}
                    </div>
                )}

                {filteredOrders.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📦</div>
                        <h3>No orders found</h3>
                        <p>
                            {activeFilter === 'all'
                                ? 'Anda belum pernah melakukan pemesanan'
                                : `Tidak ada pesanan dengan status "${filters.find(f => f.id === activeFilter)?.label}"`
                            }
                        </p>
                        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                            Start Ordering
                        </Link>
                    </div>
                ) : (
                    <div className="orders-list">
                        {filteredOrders.map(order => (
                            <Link
                                to={`/orders/${order._id}`}
                                key={order._id}
                                className="order-card"
                            >
                                <div className="order-card-header">
                                    <div
                                        className="order-vendor-avatar"
                                        style={{
                                            backgroundImage: order.umkmId?.coverImage
                                                ? `url(${order.umkmId.coverImage})`
                                                : 'none'
                                        }}
                                    >
                                        {!order.umkmId?.coverImage && (
                                            <span className="material-symbols-outlined" style={{ color: 'var(--gray-400)' }}>storefront</span>
                                        )}
                                    </div>
                                    <div className="order-card-info">
                                        <h4 className="order-vendor-name">
                                            {order.umkmId?.businessName || 'Unknown Vendor'}
                                        </h4>
                                        <div className="order-card-meta">
                                            <span>#{order._id.slice(-6).toUpperCase()}</span>
                                            <span>•</span>
                                            <span>{formatDate(order.createdAt)}</span>
                                        </div>
                                    </div>
                                    <span className={`order-status-badge status-${order.status}`}>
                                        {getStatusLabel(order.status)}
                                    </span>
                                </div>

                                <div className="order-card-body">
                                    <p className="order-items-summary">
                                        {order.items.slice(0, 2).map((item, idx) => (
                                            <span key={idx}>
                                                {item.qty}x {item.name}
                                                {idx < Math.min(order.items.length, 2) - 1 ? ', ' : ''}
                                            </span>
                                        ))}
                                        {order.items.length > 2 && (
                                            <span> +{order.items.length - 2} more</span>
                                        )}
                                    </p>
                                </div>

                                <div className="order-card-footer">
                                    <span className="order-total">
                                        {formatPrice(order.totalAmount)}
                                    </span>
                                    {getActionButton(order)}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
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
                    <Link to="/orders" className="bottom-nav-item active">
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
                    <Link to="/profile" className="bottom-nav-item">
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

export default Orders;
