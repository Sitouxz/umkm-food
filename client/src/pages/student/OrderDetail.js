/**
 * Order Detail Page
 * 
 * Shows detailed info about a single order.
 * Allows payment proof upload for pending_payment orders.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { orderAPI, getImageUrl } from '../../services/api';
import PaymentUpload from '../../components/PaymentUpload';
import './Student.css';

const OrderDetail = () => {
    const { orderId } = useParams();
    const location = useLocation();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showPaymentUpload, setShowPaymentUpload] = useState(false);
    const [successMessage, setSuccessMessage] = useState(location.state?.message || '');

    const fetchOrder = useCallback(async () => {
        try {
            const response = await orderAPI.getOrderById(orderId);
            setOrder(response.data.order);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal memuat detail pesanan');
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    useEffect(() => {
        fetchOrder();
    }, [fetchOrder]);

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
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Get status label
    const getStatusLabel = (status) => {
        const labels = {
            pending_payment: 'Menunggu Pembayaran',
            paid: 'Menunggu Konfirmasi',
            processing: 'Sedang Diproses',
            ready: 'Siap Diambil',
            delivering: 'Sedang Diantar',
            completed: 'Selesai',
            cancelled: 'Dibatalkan'
        };
        return labels[status] || status;
    };

    const handlePaymentSuccess = () => {
        setShowPaymentUpload(false);
        setSuccessMessage('Bukti pembayaran berhasil diunggah! Menunggu verifikasi dari penjual.');
        fetchOrder();
    };

    const handleCancelOrder = async () => {
        if (!window.confirm('Apakah Anda yakin ingin membatalkan pesanan ini?')) {
            return;
        }

        try {
            await orderAPI.cancelOrder(orderId, 'Dibatalkan oleh pembeli');
            fetchOrder();
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal membatalkan pesanan');
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container section">
                <div className="alert alert-error">{error}</div>
                <Link to="/orders" className="btn btn-primary">
                    Kembali ke Pesanan
                </Link>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container section">
                <Link to="/orders" className="back-link">← Kembali ke Pesanan</Link>

                {successMessage && (
                    <div className="alert alert-success">
                        {successMessage}
                    </div>
                )}

                {/* Order Header */}
                <div className="order-detail-header">
                    <div>
                        <h1>Pesanan #{order._id.slice(-6).toUpperCase()}</h1>
                        <p className="order-date">{formatDate(order.createdAt)}</p>
                    </div>
                    <span className={`badge status-${order.status}`}>
                        {getStatusLabel(order.status)}
                    </span>
                </div>

                {/* UMKM Info */}
                <div className="card order-section">
                    <h3>Informasi Penjual</h3>
                    <p><strong>{order.umkmId?.businessName}</strong></p>
                    {order.umkmId?.address && (
                        <p>📍 {order.umkmId.address}</p>
                    )}
                </div>

                {/* Order Items */}
                <div className="card order-section">
                    <h3>Detail Pesanan</h3>
                    <div className="order-items-list">
                        {order.items.map((item, idx) => (
                            <div key={idx} className="order-item-row">
                                <div className="item-info">
                                    <span className="item-name">{item.name}</span>
                                    <span className="item-qty">x{item.qty}</span>
                                </div>
                                <span className="item-subtotal">{formatPrice(item.subtotal)}</span>
                            </div>
                        ))}
                    </div>

                    {order.notes && (
                        <div className="order-notes">
                            <strong>Catatan:</strong> {order.notes}
                        </div>
                    )}

                    <div className="order-total-row">
                        <span>Total</span>
                        <span className="total-amount">{formatPrice(order.totalAmount)}</span>
                    </div>
                </div>

                {/* Payment Section */}
                {order.status === 'pending_payment' && (
                    <div className="card order-section">
                        <h3>Pembayaran</h3>
                        {showPaymentUpload ? (
                            <PaymentUpload
                                orderId={order._id}
                                umkmPaymentInfo={order.umkmId?.paymentInfo}
                                onSuccess={handlePaymentSuccess}
                                onCancel={() => setShowPaymentUpload(false)}
                            />
                        ) : (
                            <div className="payment-action">
                                <p>Silakan lakukan pembayaran dan upload bukti transfer</p>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => setShowPaymentUpload(true)}
                                >
                                    Upload Bukti Pembayaran
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Payment Proof (if uploaded) */}
                {order.paymentProofImage && (
                    <div className="card order-section">
                        <h3>Bukti Pembayaran</h3>
                        <img
                            src={getImageUrl(order.paymentProofImage)}
                            alt="Bukti Pembayaran"
                            className="payment-proof-image"
                        />
                    </div>
                )}

                {/* Cancel Button */}
                {['pending_payment', 'paid'].includes(order.status) && (
                    <div className="order-actions">
                        <button
                            className="btn btn-danger"
                            onClick={handleCancelOrder}
                        >
                            Batalkan Pesanan
                        </button>
                    </div>
                )}

                {/* Cancellation Info */}
                {order.status === 'cancelled' && order.cancellationReason && (
                    <div className="alert alert-warning">
                        <strong>Alasan Pembatalan:</strong> {order.cancellationReason}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderDetail;
