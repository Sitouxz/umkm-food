/**
 * Cart Page
 * Redesigned with new design system
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderAPI } from '../../services/api';
import './Student.css';

const Cart = () => {
    const {
        items,
        umkmId,
        umkmName,
        cartTotal,
        updateQuantity,
        removeFromCart,
        clearCart
    } = useCart();
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [copied, setCopied] = useState(false);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const handleCopyAccount = () => {
        navigator.clipboard.writeText('7820 1234 5678 9012');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleCheckout = async () => {
        if (!isAuthenticated) {
            navigate('/login', { state: { from: { pathname: '/cart' } } });
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const orderData = {
                umkmId,
                items: items.map(item => ({
                    menuId: item.menuId,
                    qty: item.qty
                })),
                notes
            };

            const response = await orderAPI.createOrder(orderData);
            clearCart();
            navigate(`/orders/${response.data.order._id}`, {
                state: { message: 'Pesanan berhasil dibuat! Silakan upload bukti pembayaran.' }
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal membuat pesanan');
        } finally {
            setLoading(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="cart-page">
                <div className="cart-header">
                    <button className="icon-btn" onClick={() => navigate(-1)}>
                        <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <h1>Cart</h1>
                </div>
                <div className="empty-state" style={{ paddingTop: '4rem' }}>
                    <div className="empty-state-icon">🛒</div>
                    <h3>Keranjang Kosong</h3>
                    <p>Anda belum menambahkan menu ke keranjang</p>
                    <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                        Mulai Belanja
                    </Link>
                </div>
            </div>
        );
    }

    const deliveryFee = 3000;
    const serviceFee = 1000;
    const total = cartTotal + deliveryFee + serviceFee;

    return (
        <div className="cart-page">
            {/* Header */}
            <div className="cart-header">
                <button className="icon-btn" onClick={() => navigate(-1)}>
                    <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <h1>Cart & Checkout</h1>
            </div>

            <div className="cart-content">
                {error && (
                    <div className="alert alert-error">
                        <span className="material-symbols-outlined">error</span>
                        {error}
                    </div>
                )}

                {/* Vendor Section */}
                <div className="cart-vendor-section">
                    <div className="cart-vendor-header">
                        <div className="cart-vendor-avatar">
                            <span className="material-symbols-outlined" style={{ fontSize: '1.25rem', color: 'var(--gray-400)' }}>storefront</span>
                        </div>
                        <span className="cart-vendor-name">{umkmName}</span>
                    </div>

                    {/* Cart Items */}
                    <div className="cart-items-list">
                        {items.map(item => (
                            <div key={item.menuId} className="cart-item-card">
                                <div
                                    className="cart-item-image"
                                    style={{
                                        backgroundImage: item.image
                                            ? `url(${item.image})`
                                            : 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)'
                                    }}
                                />
                                <div className="cart-item-details">
                                    <div>
                                        <h4 className="cart-item-name">{item.name}</h4>
                                        <span className="cart-item-price">{formatPrice(item.price * item.qty)}</span>
                                    </div>
                                    <div className="cart-item-controls">
                                        <div className="quantity-control">
                                            <button
                                                className="quantity-btn minus"
                                                onClick={() => {
                                                    if (item.qty === 1) {
                                                        removeFromCart(item.menuId);
                                                    } else {
                                                        updateQuantity(item.menuId, item.qty - 1);
                                                    }
                                                }}
                                            >
                                                <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>
                                                    {item.qty === 1 ? 'delete' : 'remove'}
                                                </span>
                                            </button>
                                            <span className="quantity-value">{item.qty}</span>
                                            <button
                                                className="quantity-btn plus"
                                                onClick={() => updateQuantity(item.menuId, item.qty + 1)}
                                            >
                                                <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>add</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Order Notes */}
                <div className="order-notes-section">
                    <label htmlFor="notes">Order Notes (Optional)</label>
                    <textarea
                        id="notes"
                        className="order-notes-input"
                        placeholder="e.g., No spicy, extra sauce..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={2}
                    />
                </div>

                {/* Payment Method */}
                <div className="payment-section">
                    <h3>Payment Method</h3>
                    <div className="payment-method">
                        <div className="payment-method-icon">
                            <span className="material-symbols-outlined">account_balance</span>
                        </div>
                        <div className="payment-method-info">
                            <h4>Bank Transfer</h4>
                            <p>BCA • Transfer to vendor account</p>
                        </div>
                    </div>
                    <div className="bank-account-info">
                        <span className="bank-account-number">7820 1234 5678 9012</span>
                        <button className="copy-btn" onClick={handleCopyAccount}>
                            <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>
                                {copied ? 'check' : 'content_copy'}
                            </span>
                            {copied ? 'Copied!' : 'Copy'}
                        </button>
                    </div>
                </div>

                {/* Order Summary */}
                <div className="order-summary">
                    <h3>Order Summary</h3>
                    <div className="summary-line">
                        <span>Subtotal ({items.reduce((sum, item) => sum + item.qty, 0)} items)</span>
                        <span>{formatPrice(cartTotal)}</span>
                    </div>
                    <div className="summary-line">
                        <span>Delivery Fee</span>
                        <span>{formatPrice(deliveryFee)}</span>
                    </div>
                    <div className="summary-line">
                        <span>Service Fee</span>
                        <span>{formatPrice(serviceFee)}</span>
                    </div>
                    <div className="summary-line total">
                        <span>Total</span>
                        <span>{formatPrice(total)}</span>
                    </div>
                </div>
            </div>

            {/* Sticky Bottom Bar */}
            <div className="checkout-bottom-bar">
                <div className="checkout-bar-content">
                    <div className="checkout-total-info">
                        <span className="checkout-total-label">Total Bill</span>
                        <span className="checkout-total-amount">{formatPrice(total)}</span>
                    </div>
                    <button
                        className="checkout-btn"
                        onClick={handleCheckout}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <div className="spinner" style={{ width: '1.25rem', height: '1.25rem', borderWidth: '2px' }}></div>
                                Processing...
                            </>
                        ) : (
                            <>
                                Create Order
                                <span className="material-symbols-outlined">arrow_forward</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Cart;
