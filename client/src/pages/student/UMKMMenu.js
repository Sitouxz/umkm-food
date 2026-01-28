/**
 * UMKM Menu Page
 * Redesigned with new design system
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { menuAPI, getImageUrl } from '../../services/api';
import { useCart } from '../../context/CartContext';
import './Student.css';

const UMKMMenu = () => {
    const { umkmId } = useParams();
    const navigate = useNavigate();
    const { cartCount, cartTotal, umkmId: cartUmkmId, umkmName, addToCart, items } = useCart();

    const [umkm, setUmkm] = useState(null);
    const [menus, setMenus] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('all');

    useEffect(() => {
        const fetchMenus = async () => {
            try {
                const response = await menuAPI.getMenusByUMKM(umkmId);
                setUmkm(response.data.umkm);
                setMenus(response.data.menus);
            } catch (err) {
                setError(err.response?.data?.message || 'Gagal memuat menu');
            } finally {
                setLoading(false);
            }
        };

        fetchMenus();
    }, [umkmId]);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const getItemQuantity = (menuId) => {
        const item = items.find(i => i.menuId === menuId);
        return item ? item.qty : 0;
    };

    const handleAddToCart = (menu) => {
        addToCart({
            menuId: menu._id,
            name: menu.name,
            price: menu.price,
            image: menu.image
        }, { umkmId: umkm._id, businessName: umkm.businessName });
    };

    if (loading) {
        return (
            <div className="loading-container" style={{ minHeight: '100dvh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="menu-page">
                <div className="cart-header">
                    <button className="icon-btn" onClick={() => navigate(-1)}>
                        <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <h1>Error</h1>
                </div>
                <div style={{ padding: '1rem' }}>
                    <div className="alert alert-error">{error}</div>
                    <Link to="/" className="btn btn-primary">Kembali ke Beranda</Link>
                </div>
            </div>
        );
    }

    // Get unique categories
    const categories = ['all', ...new Set(menus.map(m => m.category))];

    // Filter menus by category
    const filteredMenus = selectedCategory === 'all'
        ? menus
        : menus.filter(m => m.category === selectedCategory);

    // Group menus by category
    const menusByCategory = {};
    filteredMenus.forEach(menu => {
        if (!menusByCategory[menu.category]) {
            menusByCategory[menu.category] = [];
        }
        menusByCategory[menu.category].push(menu);
    });

    return (
        <div className="menu-page">
            {/* Restaurant Header with Cover Image */}
            <div className="restaurant-header">
                <div
                    className="restaurant-cover"
                    style={{
                        backgroundImage: umkm?.coverImage
                            ? `url(${getImageUrl(umkm.coverImage)})`
                            : 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)'
                    }}
                >
                    <div className="restaurant-header-overlay"></div>
                    <div className="restaurant-header-nav">
                        <button className="icon-btn" onClick={() => navigate(-1)}>
                            <span className="material-symbols-outlined">arrow_back</span>
                        </button>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="icon-btn">
                                <span className="material-symbols-outlined">favorite</span>
                            </button>
                            <button className="icon-btn">
                                <span className="material-symbols-outlined">share</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Restaurant Info Card */}
                <div className="restaurant-info-card">
                    <div className="restaurant-info-header">
                        <h1>{umkm?.businessName}</h1>
                        <div className="restaurant-rating">
                            <span className="material-symbols-outlined">star</span>
                            {umkm?.rating || '4.5'}
                        </div>
                    </div>
                    <div className="restaurant-info-meta">
                        <div className="restaurant-info-meta-item">
                            <span className="material-symbols-outlined">location_on</span>
                            <span>{umkm?.distance || '0.5'} km</span>
                        </div>
                        <div className="restaurant-info-meta-item">
                            <span className="material-symbols-outlined">schedule</span>
                            <span>08:00 - 20:00</span>
                        </div>
                    </div>
                    <div className="restaurant-info-tags">
                        <span className={`badge ${umkm?.isOpen ? 'badge-open' : 'badge-closed'}`}>
                            {umkm?.isOpen ? 'Open' : 'Closed'}
                        </span>
                        {(umkm?.categories || ['Indonesian']).map((tag, idx) => (
                            <span key={idx} className="restaurant-tag">{tag}</span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Student Promo Banner */}
            <div className="promo-banner">
                <div className="promo-icon">
                    <span className="material-symbols-outlined">school</span>
                </div>
                <div className="promo-content">
                    <h4>Diskon Mahasiswa</h4>
                    <p>Diskon 10% untuk mahasiswa UNKLAB</p>
                </div>
            </div>

            {/* Warning if store is closed */}
            {!umkm?.isOpen && (
                <div style={{ margin: '0 1rem' }}>
                    <div className="alert alert-warning">
                        <span className="material-symbols-outlined">info</span>
                        Toko ini sedang tutup. Anda tidak dapat memesan saat ini.
                    </div>
                </div>
            )}

            {/* Category Tabs */}
            {menus.length > 0 && (
                <div className="menu-tabs">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            className={`menu-tab ${selectedCategory === cat ? 'active' : ''}`}
                            onClick={() => setSelectedCategory(cat)}
                        >
                            {cat === 'all' ? 'Semua' : cat}
                        </button>
                    ))}
                </div>
            )}

            {/* Menu Sections */}
            {filteredMenus.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">🍽️</div>
                    <h3>Menu tidak tersedia</h3>
                    <p>UMKM ini belum menambahkan menu</p>
                </div>
            ) : (
                <div>
                    {Object.entries(menusByCategory).map(([category, categoryMenus]) => (
                        <div key={category} className="menu-section">
                            <h2 className="menu-section-title">{category}</h2>
                            <div className="menu-items">
                                {categoryMenus.map(menu => (
                                    <div key={menu._id} className="menu-item-card">
                                        <div
                                            className="menu-item-image"
                                            style={{
                                                backgroundImage: menu.image
                                                    ? `url(${getImageUrl(menu.image)})`
                                                    : 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)'
                                            }}
                                        />
                                        <div className="menu-item-content">
                                            <div className="menu-item-header">
                                                <h3>{menu.name}</h3>
                                                <p className="menu-item-description">
                                                    {menu.description || 'Delicious food item'}
                                                </p>
                                            </div>
                                            <div className="menu-item-footer">
                                                <div>
                                                    <span className="menu-item-price">{formatPrice(menu.price)}</span>
                                                    <span className={`menu-item-stock ${menu.stock <= 5 ? (menu.stock === 0 ? 'out' : 'low') : ''}`}>
                                                        {menu.stock === 0 ? 'Habis' : `${menu.stock} tersisa`}
                                                    </span>
                                                </div>
                                                {getItemQuantity(menu._id) > 0 ? (
                                                    <div className="quantity-control">
                                                        <button
                                                            className="quantity-btn minus"
                                                            onClick={() => addToCart({
                                                                menuId: menu._id,
                                                                name: menu.name,
                                                                price: menu.price
                                                            }, { umkmId: umkm._id, businessName: umkm.businessName }, -1)}
                                                        >
                                                            <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>remove</span>
                                                        </button>
                                                        <span className="quantity-value">{getItemQuantity(menu._id)}</span>
                                                        <button
                                                            className="quantity-btn plus"
                                                            onClick={() => handleAddToCart(menu)}
                                                            disabled={menu.stock === 0 || !umkm?.isOpen}
                                                        >
                                                            <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>add</span>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        className="add-to-cart-btn"
                                                        onClick={() => handleAddToCart(menu)}
                                                        disabled={menu.stock === 0 || !umkm?.isOpen}
                                                    >
                                                        <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>add</span>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Floating Cart Bar */}
            {cartCount > 0 && cartUmkmId === umkmId && (
                <Link to="/cart" className="floating-cart-bar">
                    <div className="floating-cart-info">
                        <span className="floating-cart-count">{cartCount} item</span>
                        <span className="floating-cart-total">{formatPrice(cartTotal)}</span>
                    </div>
                    <div className="floating-cart-action">
                        <span>Lihat Keranjang</span>
                        <span className="material-symbols-outlined">arrow_forward</span>
                    </div>
                </Link>
            )}
        </div>
    );
};

export default UMKMMenu;
