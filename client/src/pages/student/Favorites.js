/**
 * Favorites Page - Student View
 * Redesigned with new design system
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { menuAPI } from '../../services/api';
import './Student.css';

const Favorites = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('restaurants');
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);

    // Mock data until favorites API is implemented
    const mockRestaurants = [
        {
            _id: '1',
            businessName: 'Warung Bu Siti',
            rating: 4.8,
            category: 'Indonesian',
            priceLevel: '$$',
            isOpen: true,
            hasPromo: true,
            coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB-DCAR6acofJt98fcy59yJYA5DGoXLhyUPJtnBrKl-qB4UTZrLoExdhqnsUN5M76AmOp5_6U-Jw-ed8519kORpxPduDXeVfMScDeyRcteDLVCDYgw3i2akEZxeaIMV4lsBzGkCg1PGmoTRICPgU0nPPR7BcbzTTXDv96r31rqfJqRzGen1KHudC5OpK-xOikD1DLSegjN3vYuXmabKBL7FbfYu88qwXHpQ-lLRS87lsxRU2avThYo4YFTbczwEtSSTo8olwsk2qeEM'
        },
        {
            _id: '2',
            businessName: 'Green Garden',
            rating: 4.5,
            category: 'Fast Food',
            priceLevel: '$',
            isOpen: true,
            hasPromo: false,
            coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBZs39ad-F1VIX_LyhSLFO_pf206WjMUzyQIResjOSD6iBr_gYpA6xj5eiFMxQ49o6Fxyosy8wZM-OvcO0CIDacs4lGz6QifgsFFbCo3hp9-dUDBq_0yDltJaYxug2T4SQfSYKLB3yZS_I8zsvqMBWjbFHmVAMUPhjzx0ycs3PTnBIUMKxCUbpbSgrAWXhVBn02QOtonchKQEFojHQ1esWKEq4OO07R4_fQNK-WshS4Rx5EB268QP_XVxaP8dDOkx5hpHoiOtHcWT2o'
        },
        {
            _id: '3',
            businessName: 'Bakso Pak Jo',
            rating: 4.2,
            category: 'Street Food',
            priceLevel: '$',
            isOpen: false,
            hasPromo: false,
            coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB68oBZjwWhKBOmsXFni8yl8cHmcg_qxX4TQNRpEZK2q84tIxq56VAqfHc6bfIPUqjLXn6kNzJfBf-WdUALFFFp-QB27CQb6Fh5QKb6K7MyVxfd7z-rpntvXJfDroOb4tLcbAwbEr1qr-U_YejQ6ANQIxt_Ervp2onFYb_D86X8egvdM8lRiVQpT2uMqhWJgL6eEA7F3-x-33dwAHgTCZw-cQWjKpmIF9bvYMcZBjuP6t6noAkcB9yRkeTK9K3_OBXI6D1D9Tb6tj6D'
        },
        {
            _id: '4',
            businessName: 'Bento House',
            rating: 4.6,
            category: 'Japanese',
            priceLevel: '$$',
            isOpen: true,
            hasPromo: false,
            coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCqTRUiS9uPzLs-B2dVqqsu-z654puuY2VeHdLykuCMYGc3IYYYbsFuAGMU7ChOkyUSQeXznExyfGW3daR46ijyl25rPmDzNY5A5T9w3sPtzmAsgUPeNs2G_rq-Pg3vVBRxVEfNayViI9wtkiPvRNd0Bn1_8pQw5f2Csp8mqsrdld205-Nqx4a7jqQ7Yput8Q2upnsYxcM1m8qBqCvBGSI0OoV65GWtP2osHuaqICLoatfMvI3jPkuj3X4fSNy3bD8179l_2Y0Nq2lE'
        }
    ];

    useEffect(() => {
        // Simulate loading
        setTimeout(() => {
            setFavorites(mockRestaurants);
            setLoading(false);
        }, 500);
    }, []);

    const handleRemoveFavorite = (id) => {
        setFavorites(prev => prev.filter(f => f._id !== id));
    };

    if (loading) {
        return (
            <div className="loading-container" style={{ minHeight: '100dvh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="student-page">
            {/* Header */}
            <div className="favorites-header">
                <button className="icon-btn" onClick={() => navigate(-1)}>
                    <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <h1>Your Favorites</h1>
                <button className="icon-btn">
                    <span className="material-symbols-outlined">more_horiz</span>
                </button>
            </div>

            {/* Segmented Control */}
            <div className="segment-control-wrapper">
                <div className="segment-control">
                    <button
                        className={`segment-btn ${activeTab === 'restaurants' ? 'active' : ''}`}
                        onClick={() => setActiveTab('restaurants')}
                    >
                        Restaurants
                    </button>
                    <button
                        className={`segment-btn ${activeTab === 'items' ? 'active' : ''}`}
                        onClick={() => setActiveTab('items')}
                    >
                        Food Items
                    </button>
                </div>
            </div>

            {/* Favorites List */}
            <div className="favorites-content">
                {favorites.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">❤️</div>
                        <h3>No favorites yet</h3>
                        <p>Start adding restaurants you love!</p>
                        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                            Browse Restaurants
                        </Link>
                    </div>
                ) : (
                    <div className="favorites-list">
                        {favorites.map(item => (
                            <div
                                key={item._id}
                                className={`favorite-card ${!item.isOpen ? 'closed' : ''}`}
                            >
                                <div
                                    className="favorite-card-image"
                                    style={{
                                        backgroundImage: `url(${item.coverImage})`
                                    }}
                                >
                                    {item.hasPromo && (
                                        <span className="promo-badge">Promo</span>
                                    )}
                                </div>
                                <div className="favorite-card-content">
                                    <div className="favorite-card-header">
                                        <div>
                                            <h3 className="favorite-card-name">{item.businessName}</h3>
                                            <div className="favorite-card-meta">
                                                <span className="material-symbols-outlined star-icon">star</span>
                                                <span className="rating">{item.rating}</span>
                                                <span className="dot">•</span>
                                                <span>{item.category}</span>
                                                <span className="dot">•</span>
                                                <span className="price-level">{item.priceLevel}</span>
                                            </div>
                                        </div>
                                        <button
                                            className="favorite-btn-active"
                                            onClick={() => handleRemoveFavorite(item._id)}
                                        >
                                            <span className="material-symbols-outlined">favorite</span>
                                        </button>
                                    </div>
                                    <div className="favorite-card-footer">
                                        <span className={`status-badge ${item.isOpen ? 'open' : 'closed'}`}>
                                            {item.isOpen ? 'Open Now' : 'Closed'}
                                        </span>
                                        <Link
                                            to={`/umkm/${item._id}`}
                                            className={`view-menu-btn ${!item.isOpen ? 'disabled' : ''}`}
                                        >
                                            View Menu
                                            {item.isOpen && (
                                                <span className="material-symbols-outlined">arrow_forward</span>
                                            )}
                                        </Link>
                                    </div>
                                </div>
                            </div>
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
                    <Link to="/orders" className="bottom-nav-item">
                        <div className="nav-icon-wrapper">
                            <span className="material-symbols-outlined">receipt_long</span>
                        </div>
                        <span className="nav-label">Orders</span>
                    </Link>
                    <Link to="/favorites" className="bottom-nav-item active">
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

export default Favorites;
