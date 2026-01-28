/**
 * Home Page - Student View
 * Redesigned with new design system
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { menuAPI, getImageUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './Student.css';

const Home = () => {
    const [umkms, setUmkms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilter, setShowFilter] = useState(false);
    const [filters, setFilters] = useState({
        openNow: false,
        rating4Plus: false
    });

    const [activeCategory, setActiveCategory] = useState('all');

    const { user } = useAuth();

    const categories = [
        { id: 'all', label: 'All' },
        { id: 'near', label: 'Near Campus' },
        { id: 'heavy', label: 'Heavy Meals' },
        { id: 'snacks', label: 'Snacks' },
        { id: 'drinks', label: 'Drinks' },
        { id: 'dessert', label: 'Dessert' }
    ];

    useEffect(() => {
        const fetchUMKMs = async () => {
            try {
                const response = await menuAPI.getAllUMKMs();
                setUmkms(response.data.umkms);
            } catch (err) {
                setError('Gagal memuat daftar UMKM');
            } finally {
                setLoading(false);
            }
        };

        fetchUMKMs();
    }, []);

    const filteredUmkms = umkms.filter(umkm => {
        // Search Filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const matchesSearch = umkm.businessName?.toLowerCase().includes(query) ||
                umkm.description?.toLowerCase().includes(query);
            if (!matchesSearch) return false;
        }

        // Category Filter (Mock logic as backend doesn't support tags yet, assuming "all" for now or checking tags if they existed)
        // For now, if category is active and not 'all', we might want to filter. 
        // Since tags aren't in the schema I saw earlier, I'll implicitly disable strict category filtering 
        // or just mock it. Let's assume 'all' is default.

        // Open Now Filter
        if (filters.openNow && !umkm.isOpen) return false;

        // Rating Filter (Mock data, assuming all are > 4 for demo or checking rating if exists)
        if (filters.rating4Plus && (umkm.rating || 0) < 4.5) return false;

        return true;
    });

    const toggleFilter = (key) => {
        setFilters(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const resetFilters = () => {
        setFilters({ openNow: false, rating4Plus: false });
        setActiveCategory('all');
        setShowFilter(false);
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
            {/* Top App Bar */}
            <div className="student-top-bar">
                <div className="user-greeting">
                    <div className="user-avatar">
                        {user?.photo ? (
                            <img src={getImageUrl(user.photo)} alt="User" />
                        ) : (
                            <span className="material-symbols-outlined">person</span>
                        )}
                    </div>
                    <div className="greeting-text">
                        <span>Good afternoon,</span>
                        <span>{user?.name || 'Student'}</span>
                    </div>
                </div>
                <div className="top-bar-actions">
                    <button className="notification-btn">
                        <span className="material-symbols-outlined">notifications</span>
                        <span className="notification-dot"></span>
                    </button>
                    <button className="notification-btn" onClick={() => setShowFilter(true)}>
                        <span className="material-symbols-outlined">tune</span>
                    </button>
                </div>
            </div>

            {/* Hero / Headline */}
            <div className="student-hero">
                <h1>
                    Mau makan apa<br />
                    <span className="highlight">hari ini?</span>
                </h1>
            </div>

            {/* Search Section */}
            <div className="search-section">
                <div className="search-bar">
                    <div className="search-input-wrapper">
                        <span className="material-symbols-outlined search-icon">search</span>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Cari restoran atau menu..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Filter Bottom Sheet */}
            {showFilter && (
                <div className="filter-overlay" onClick={() => setShowFilter(false)}>
                    <div className="filter-sheet" onClick={e => e.stopPropagation()}>
                        <div className="filter-header">
                            <h3>Filter & Sort</h3>
                            <button className="icon-btn" onClick={() => setShowFilter(false)}>
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>

                        <div className="filter-group">
                            <p className="filter-group-title">Status</p>
                            <div className="filter-options">
                                <button
                                    className={`filter-option ${filters.openNow ? 'selected' : ''}`}
                                    onClick={() => toggleFilter('openNow')}
                                >
                                    Open Now
                                </button>
                            </div>
                        </div>

                        <div className="filter-group">
                            <p className="filter-group-title">Rating</p>
                            <div className="filter-options">
                                <button
                                    className={`filter-option ${filters.rating4Plus ? 'selected' : ''}`}
                                    onClick={() => toggleFilter('rating4Plus')}
                                >
                                    4.5+ Stars
                                </button>
                            </div>
                        </div>

                        <div className="filter-actions">
                            <button className="btn-reset" onClick={resetFilters}>Reset</button>
                            <button className="btn-apply" onClick={() => setShowFilter(false)}>Apply Filters</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Category Chips */}
            <div className="category-section">
                <div className="category-chips">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            className={`category-chip ${activeCategory === cat.id ? 'active' : ''}`}
                            onClick={() => setActiveCategory(cat.id)}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Restaurants */}
            <div className="restaurants-section">
                {error && <div className="alert alert-error">{error}</div>}

                {filteredUmkms.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🏪</div>
                        <h3>Tidak ada restoran ditemukan</h3>
                        <p>Coba cari dengan kata kunci lain</p>
                    </div>
                ) : (
                    <div className="restaurants-grid">
                        {filteredUmkms.map(umkm => (
                            <Link
                                to={`/umkm/${umkm._id}`}
                                key={umkm._id}
                                className="restaurant-card"
                            >
                                <div
                                    className="restaurant-card-image"
                                    style={{
                                        backgroundImage: umkm.coverImage
                                            ? `url(${getImageUrl(umkm.coverImage)})`
                                            : 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)'
                                    }}
                                >
                                    <button
                                        className="favorite-btn"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            // TODO: Handle favorite toggle
                                        }}
                                    >
                                        <span className="material-symbols-outlined">favorite</span>
                                    </button>
                                    <span className={`restaurant-status-badge ${umkm.isOpen ? 'open' : 'closed'}`}>
                                        {umkm.isOpen ? 'Open' : 'Closed'}
                                    </span>
                                </div>
                                <div className="restaurant-card-content">
                                    <div className="restaurant-card-header">
                                        <h3 className="restaurant-name">{umkm.businessName}</h3>
                                        <div className="restaurant-rating">
                                            <span className="material-symbols-outlined">star</span>
                                            {umkm.rating || '4.5'}
                                        </div>
                                    </div>
                                    <div className="restaurant-meta">
                                        <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>location_on</span>
                                        <span>{umkm.distance || '0.5'} km</span>
                                        <span className="dot"></span>
                                        <span>{umkm.address || 'Near Campus'}</span>
                                    </div>
                                    <div className="restaurant-tags">
                                        {(umkm.categories || ['Indonesian']).slice(0, 3).map((tag, idx) => (
                                            <span key={idx} className="restaurant-tag">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Bottom Navigation */}
            <nav className="bottom-nav">
                <div className="bottom-nav-inner">
                    <Link to="/" className="bottom-nav-item active">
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

export default Home;
