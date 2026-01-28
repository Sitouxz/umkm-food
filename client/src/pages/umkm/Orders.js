/**
 * UMKM Orders Page
 * 
 * View and manage orders - update status, verify payments.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { orderAPI, getImageUrl } from '../../services/api';
import './UMKM.css';

const Orders = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const statusFilter = searchParams.get('status') || 'all';

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const status = statusFilter === 'all' ? undefined : statusFilter;
            const response = await orderAPI.getUMKMOrders(status);
            setOrders(response.data.orders);
        } catch (err) {
            console.error('Failed to fetch orders:', err);
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await orderAPI.updateStatus(orderId, newStatus);
            fetchOrders();
            setSelectedOrder(null);
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal update status');
        }
    };

    // Format price to Indonesian Rupiah
    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    // Format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Get status label
    const getStatusLabel = (status) => {
        const labels = {
            pending_payment: 'Menunggu Pembayaran',
            paid: 'Perlu Konfirmasi',
            processing: 'Sedang Diproses',
            ready: 'Siap Diambil',
            delivering: 'Sedang Diantar',
            completed: 'Selesai',
            cancelled: 'Dibatalkan'
        };
        return labels[status] || status;
    };

    // Get next actions based on current status
    const getNextActions = (status) => {
        switch (status) {
            case 'paid':
                return [{ status: 'processing', label: 'Proses Pesanan', class: 'primary' }];
            case 'processing':
                return [
                    { status: 'ready', label: 'Siap Diambil', class: 'success' },
                    { status: 'delivering', label: 'Antar', class: 'primary' },
                    { status: 'completed', label: 'Selesai', class: 'success' }
                ];
            case 'ready':
                return [
                    { status: 'delivering', label: 'Mulai Antar', class: 'primary' },
                    { status: 'completed', label: 'Selesai', class: 'success' }
                ];
            case 'delivering':
                return [{ status: 'completed', label: 'Selesai', class: 'success' }];
            default:
                return [];
        }
    };

    const statusTabs = [
        { value: 'all', label: 'Semua' },
        { value: 'paid', label: 'Perlu Konfirmasi' },
        { value: 'processing', label: 'Diproses' },
        { value: 'ready', label: 'Siap' },
        { value: 'completed', label: 'Selesai' },
        { value: 'cancelled', label: 'Batal' }
    ];

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm('Batalkan pesanan ini?')) return;
        try {
            await orderAPI.cancelOrder(orderId, 'Dibatalkan oleh penjual');
            fetchOrders();
            setSelectedOrder(null);
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal membatalkan');
        }
    };

    return (
        <div className="page">
            <div className="page-header">
                <div className="container">
                    <h1 className="page-title">Kelola Pesanan</h1>
                    <p className="page-subtitle">Verifikasi dan proses pesanan pelanggan</p>
                </div>
            </div>

            <div className="container section">
                {/* Status Tabs */}
                <div className="status-tabs">
                    {statusTabs.map(tab => (
                        <button
                            key={tab.value}
                            className={`status-tab ${statusFilter === tab.value ? 'active' : ''}`}
                            onClick={() => setSearchParams(tab.value === 'all' ? {} : { status: tab.value })}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📭</div>
                        <p>Tidak ada pesanan</p>
                    </div>
                ) : (
                    <div className="orders-manage-list">
                        {orders.map(order => (
                            <div
                                key={order._id}
                                className={`order-manage-card ${selectedOrder?._id === order._id ? 'selected' : ''}`}
                                onClick={() => setSelectedOrder(selectedOrder?._id === order._id ? null : order)}
                            >
                                <div className="order-manage-header">
                                    <div className="order-id">#{order._id.slice(-6).toUpperCase()}</div>
                                    <span className={`badge status-${order.status}`}>
                                        {getStatusLabel(order.status)}
                                    </span>
                                </div>

                                <div className="order-manage-body">
                                    <div className="customer-info">
                                        <strong>{order.studentId?.name}</strong>
                                        {order.studentId?.phone && <span>📱 {order.studentId.phone}</span>}
                                    </div>

                                    <div className="order-items-summary">
                                        {order.items.map((item, idx) => (
                                            <span key={idx}>{item.name} x{item.qty}</span>
                                        ))}
                                    </div>

                                    {order.notes && (
                                        <div className="order-notes-preview">
                                            📝 {order.notes}
                                        </div>
                                    )}
                                </div>

                                <div className="order-manage-footer">
                                    <span className="order-time">{formatDate(order.createdAt)}</span>
                                    <span className="order-amount">{formatPrice(order.totalAmount)}</span>
                                </div>

                                {/* Expanded View */}
                                {selectedOrder?._id === order._id && (
                                    <div className="order-expanded" onClick={e => e.stopPropagation()}>
                                        {/* Payment Proof */}
                                        {order.paymentProofImage && (
                                            <div className="payment-proof-section">
                                                <h4>Bukti Pembayaran:</h4>
                                                <img
                                                    src={getImageUrl(order.paymentProofImage)}
                                                    alt="Bukti Pembayaran"
                                                    className="payment-proof-thumb"
                                                />
                                            </div>
                                        )}

                                        {/* Actions */}
                                        <div className="order-actions-section">
                                            {getNextActions(order.status).map((action, idx) => (
                                                <button
                                                    key={idx}
                                                    className={`btn btn-${action.class} btn-sm`}
                                                    onClick={() => handleStatusChange(order._id, action.status)}
                                                >
                                                    {action.label}
                                                </button>
                                            ))}

                                            {['paid', 'processing'].includes(order.status) && (
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => handleCancelOrder(order._id)}
                                                >
                                                    Batalkan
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
        </div>
    );
};

export default Orders;
