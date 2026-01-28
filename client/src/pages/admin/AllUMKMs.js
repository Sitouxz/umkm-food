/**
 * All UMKMs Page
 * 
 * Based on admin-umkm-list.html
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import AdminBottomNav from '../../components/AdminBottomNav';
import './AdminModern.css';

const AllUMKMs = () => {
    const [umkms, setUmkms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchUMKMs();
    }, []);

    const fetchUMKMs = async () => {
        try {
            const response = await adminAPI.getAllUMKMs();
            setUmkms(response.data.umkms);
        } catch (err) {
            console.error('Failed to fetch UMKMs:', err);
        } finally {
            setLoading(false);
        }
    };

    // Filter UMKMs
    const filteredUMKMs = umkms.filter(umkm => {
        // Search filter
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch =
            umkm.businessName?.toLowerCase().includes(searchLower) ||
            umkm.name?.toLowerCase().includes(searchLower) ||
            umkm.email?.toLowerCase().includes(searchLower);

        if (!matchesSearch) return false;

        // Status filter
        if (filter === 'all') return true;
        if (filter === 'active') return umkm.isApproved;
        if (filter === 'pending') return !umkm.isApproved;
        // if (filter === 'suspended') return umkm.isSuspended; // Not implemented yet
        return true;
    });

    return (
        <div className="admin-page">
            {/* Top App Bar */}
            <div className="top-bar">
                <button className="icon-btn" onClick={() => navigate('/admin/dashboard')}>
                    <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <div className="header-text" style={{ textAlign: 'center', flex: 1 }}>
                    <h2>UMKM Management</h2>
                </div>
                <button className="icon-btn" style={{ backgroundColor: '#13ec37', color: '#102213' }}>
                    <span className="material-symbols-outlined">add</span>
                </button>
            </div>

            {/* Search Bar */}
            <div style={{ padding: '0.75rem 1rem', paddingBottom: 0 }}>
                <div className="search-bar">
                    <div className="search-icon">
                        <span className="material-symbols-outlined">search</span>
                    </div>
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search vendor or owner..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Status Chips */}
            <div className="filter-chips">
                {[
                    { id: 'all', label: 'All Status' },
                    { id: 'active', label: 'Active' },
                    { id: 'pending', label: 'Pending' },
                    { id: 'suspended', label: 'Suspended' }
                ].map(chip => (
                    <button
                        key={chip.id}
                        className={`chip ${filter === chip.id ? 'active' : ''}`}
                        onClick={() => setFilter(chip.id)}
                    >
                        {chip.label}
                    </button>
                ))}
            </div>

            {/* Vendor List */}
            <main className="admin-content" style={{ paddingBottom: '6rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1rem', padding: '0 0.25rem' }}>
                    <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Vendors List</p>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Showing {filteredUMKMs.length} of {umkms.length}</p>
                </div>

                {loading ? (
                    <div className="loading-container"><div className="spinner"></div></div>
                ) : filteredUMKMs.length === 0 ? (
                    <div className="empty-state">
                        <p>No vendors found</p>
                    </div>
                ) : (
                    filteredUMKMs.map(umkm => (
                        <div key={umkm._id} className="umkm-card">
                            <div className="card-main">
                                <div className="card-image" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: '#64748b' }}>
                                    {umkm.businessName?.charAt(0) || '?'}
                                </div>
                                <div className="card-info">
                                    <div className="card-title-row">
                                        <div>
                                            <h3>{umkm.businessName}</h3>
                                            <div className="owner-info">
                                                <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>person</span>
                                                {umkm.name}
                                            </div>
                                        </div>
                                        <button className="icon-btn" style={{ padding: '0.25rem' }}>
                                            <span className="material-symbols-outlined">more_vert</span>
                                        </button>
                                    </div>
                                    <div>
                                        {umkm.isApproved ? (
                                            <span className="status-badge active">
                                                <span className="dot"></span> Active
                                            </span>
                                        ) : (
                                            <span className="status-badge pending">
                                                <span className="dot"></span> Pending Approval
                                            </span>
                                        )}
                                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginLeft: '0.5rem' }}>• {umkm.phone || '-'}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="card-actions">
                                <button className="action-btn">
                                    <span className="material-symbols-outlined" style={{ fontSize: '1.125rem' }}>visibility</span> Details
                                </button>
                                <button className="action-btn">
                                    <span className="material-symbols-outlined" style={{ fontSize: '1.125rem' }}>edit</span> Edit
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </main>

            <AdminBottomNav />
        </div>
    );
};

export default AllUMKMs;
