/**
 * UMKM Menu Management Page
 * Redesigned with new design system
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { menuAPI, getImageUrl } from '../../services/api';
import './UMKM.css';

const MenuManagement = () => {
    const navigate = useNavigate();
    const [menus, setMenus] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingMenu, setEditingMenu] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: 'makanan',
        dailyStock: '',
        isAvailable: true
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const filters = [
        { id: 'all', label: 'All' },
        { id: 'makanan', label: 'Makanan' },
        { id: 'minuman', label: 'Minuman' },
        { id: 'snack', label: 'Snack' }
    ];

    useEffect(() => {
        fetchMenus();
    }, []);

    const fetchMenus = async () => {
        try {
            const response = await menuAPI.getMyMenus();
            setMenus(response.data.menus);
        } catch (err) {
            setError('Gagal memuat menu');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            price: '',
            category: 'makanan',
            dailyStock: '',
            isAvailable: true
        });
        setImageFile(null);
        setImagePreview(null);
        setEditingMenu(null);
    };

    const handleOpenForm = (menu = null) => {
        if (menu) {
            setEditingMenu(menu);
            setFormData({
                name: menu.name,
                description: menu.description || '',
                price: menu.price.toString(),
                category: menu.category,
                dailyStock: menu.dailyStock.toString(),
                isAvailable: menu.isAvailable
            });
            if (menu.image) {
                setImagePreview(getImageUrl(menu.image));
            }
        } else {
            resetForm();
        }
        setShowForm(true);
        setError(null);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        resetForm();
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            const submitData = new FormData();
            submitData.append('name', formData.name);
            submitData.append('description', formData.description);
            submitData.append('price', formData.price);
            submitData.append('category', formData.category);
            submitData.append('dailyStock', formData.dailyStock);
            submitData.append('isAvailable', formData.isAvailable);

            if (imageFile) {
                submitData.append('image', imageFile);
            }

            if (editingMenu) {
                await menuAPI.updateMenu(editingMenu._id, submitData);
            } else {
                await menuAPI.createMenu(submitData);
            }

            handleCloseForm();
            fetchMenus();
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal menyimpan menu');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (menuId) => {
        if (!window.confirm('Apakah Anda yakin ingin menghapus menu ini?')) return;

        try {
            await menuAPI.deleteMenu(menuId);
            fetchMenus();
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal menghapus menu');
        }
    };

    const handleUpdateStock = async (menuId, newStock) => {
        try {
            await menuAPI.updateStock(menuId, newStock);
            fetchMenus();
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal update stok');
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const getFilteredMenus = () => {
        let result = menus;

        if (activeFilter !== 'all') {
            result = result.filter(m => m.category === activeFilter);
        }

        if (searchQuery) {
            result = result.filter(m =>
                m.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        return result;
    };

    const filteredMenus = getFilteredMenus();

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
            <div className="menu-management-header">
                <h1>Menu Management</h1>
                <p>{menus.length} items in your menu</p>
            </div>

            {/* Search */}
            <div className="menu-search-section">
                <div className="search-input-wrapper" style={{ flex: 1 }}>
                    <span className="material-symbols-outlined search-icon">search</span>
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search menu..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Filter Chips */}
            <div className="menu-filter-chips">
                {filters.map(filter => (
                    <button
                        key={filter.id}
                        className={`menu-filter-chip ${activeFilter === filter.id ? 'active' : ''}`}
                        onClick={() => setActiveFilter(filter.id)}
                    >
                        {filter.label}
                    </button>
                ))}
            </div>

            {/* Menu List */}
            {filteredMenus.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">🍽️</div>
                    <h3>No menu items</h3>
                    <p>{searchQuery ? 'No items match your search' : 'Add your first menu item'}</p>
                </div>
            ) : (
                <div className="menu-management-list">
                    {filteredMenus.map(menu => (
                        <div
                            key={menu._id}
                            className={`menu-manage-card ${!menu.isAvailable ? 'unavailable' : ''}`}
                        >
                            <div
                                className="menu-manage-image"
                                style={{
                                    backgroundImage: menu.image
                                        ? `url(${getImageUrl(menu.image)})`
                                        : 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)'
                                }}
                            />
                            <div className="menu-manage-content">
                                <div className="menu-manage-header">
                                    <h3>{menu.name}</h3>
                                    <span className="menu-manage-price">{formatPrice(menu.price)}</span>
                                    <span className={`menu-manage-status ${menu.isAvailable ? 'available' : 'soldout'}`}>
                                        {menu.isAvailable ? (menu.dailyStock > 0 ? `${menu.dailyStock} left` : 'Sold Out') : 'Unavailable'}
                                    </span>
                                </div>
                                <div className="menu-manage-footer">
                                    <div className="stock-control">
                                        <span className="stock-control-label">Stock:</span>
                                        <button
                                            className="stock-btn"
                                            onClick={() => handleUpdateStock(menu._id, Math.max(0, menu.dailyStock - 1))}
                                        >
                                            <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>remove</span>
                                        </button>
                                        <span className="stock-value">{menu.dailyStock}</span>
                                        <button
                                            className="stock-btn"
                                            onClick={() => handleUpdateStock(menu._id, menu.dailyStock + 1)}
                                        >
                                            <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>add</span>
                                        </button>
                                    </div>
                                    <button
                                        className="menu-edit-btn"
                                        onClick={() => handleOpenForm(menu)}
                                    >
                                        <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>edit</span>
                                        Edit
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add FAB */}
            <button
                className="add-menu-fab"
                onClick={() => handleOpenForm()}
            >
                <span className="material-symbols-outlined">add</span>
            </button>

            {/* Modal Form */}
            {showForm && (
                <div className="modal-overlay" onClick={handleCloseForm}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-handle"></div>
                        <h2>{editingMenu ? 'Edit Menu' : 'Add New Menu'}</h2>

                        {error && (
                            <div className="alert alert-error">
                                <span className="material-symbols-outlined">error</span>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="modal-form">
                            <div className="input-group">
                                <label htmlFor="name">Menu Name *</label>
                                <div className="input-icon-wrapper">
                                    <span className="material-symbols-outlined input-icon-left">restaurant</span>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        className="input input-with-icon"
                                        placeholder="e.g., Nasi Goreng"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label htmlFor="description">Description</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    className="input"
                                    placeholder="Describe your menu item..."
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows={2}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                <div className="input-group">
                                    <label htmlFor="price">Price (Rp) *</label>
                                    <div className="input-icon-wrapper">
                                        <span className="material-symbols-outlined input-icon-left">payments</span>
                                        <input
                                            type="number"
                                            id="price"
                                            name="price"
                                            className="input input-with-icon"
                                            placeholder="15000"
                                            value={formData.price}
                                            onChange={handleChange}
                                            min="0"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="input-group">
                                    <label htmlFor="dailyStock">Daily Stock *</label>
                                    <div className="input-icon-wrapper">
                                        <span className="material-symbols-outlined input-icon-left">inventory_2</span>
                                        <input
                                            type="number"
                                            id="dailyStock"
                                            name="dailyStock"
                                            className="input input-with-icon"
                                            placeholder="50"
                                            value={formData.dailyStock}
                                            onChange={handleChange}
                                            min="0"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="input-group">
                                <label htmlFor="category">Category</label>
                                <select
                                    id="category"
                                    name="category"
                                    className="input"
                                    value={formData.category}
                                    onChange={handleChange}
                                >
                                    <option value="makanan">Makanan</option>
                                    <option value="minuman">Minuman</option>
                                    <option value="snack">Snack</option>
                                    <option value="lainnya">Lainnya</option>
                                </select>
                            </div>

                            <div className="input-group">
                                <label>Menu Image</label>
                                <div className="file-input-wrapper">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="file-input"
                                        id="menu-image"
                                    />
                                    <label htmlFor="menu-image" className="file-input-label">
                                        {imagePreview ? (
                                            <img src={imagePreview} alt="Preview" className="image-preview" />
                                        ) : (
                                            <>
                                                <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--gray-400)' }}>add_a_photo</span>
                                                <span>Choose image</span>
                                            </>
                                        )}
                                    </label>
                                </div>
                            </div>

                            <div className="input-group checkbox-group">
                                <label>
                                    <input
                                        type="checkbox"
                                        name="isAvailable"
                                        checked={formData.isAvailable}
                                        onChange={handleChange}
                                    />
                                    <span>Menu available for ordering</span>
                                </label>
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={handleCloseForm}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <>
                                            <div className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }}></div>
                                            Saving...
                                        </>
                                    ) : 'Save Menu'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Bottom Navigation */}
            <nav className="umkm-bottom-nav">
                <div className="umkm-bottom-nav-inner">
                    <Link to="/umkm" className="umkm-nav-item">
                        <div className="nav-icon-wrapper">
                            <span className="material-symbols-outlined">receipt_long</span>
                        </div>
                        <span className="nav-label">Orders</span>
                    </Link>
                    <Link to="/umkm/menus" className="umkm-nav-item active">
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

export default MenuManagement;
