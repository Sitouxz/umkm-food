/**
 * Pending UMKMs Page
 * 
 * Based on admin-umkm-approval.html
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI, getImageUrl } from '../../services/api';
import './AdminModern.css';

const PendingUMKMs = () => {
    const [umkms, setUmkms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUMKM, setSelectedUMKM] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchPendingUMKMs();
    }, []);

    const fetchPendingUMKMs = async () => {
        try {
            const response = await adminAPI.getPendingUMKMs();
            setUmkms(response.data.umkms);
        } catch (err) {
            console.error('Failed to fetch pending UMKMs:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        if (!selectedUMKM) return;

        setActionLoading(true);
        try {
            await adminAPI.approveUMKM(selectedUMKM._id);
            fetchPendingUMKMs();
            setSelectedUMKM(null);
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal menyetujui UMKM');
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!selectedUMKM) return;

        // Simple rejection for now, or prompt for reason if needed
        const reason = window.prompt("Alasan penolakan:");
        if (!reason) return;

        setActionLoading(true);
        try {
            await adminAPI.rejectUMKM(selectedUMKM._id, reason);
            fetchPendingUMKMs();
            setSelectedUMKM(null);
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal menolak UMKM');
        } finally {
            setActionLoading(false);
        }
    };

    // Format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="loading-container"><div className="spinner"></div></div>
        );
    }

    return (
        <div className="admin-page" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <header className="top-bar">
                <div className="header-text">
                    <h2>Pending Approvals</h2>
                    <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Admin Dashboard</p>
                </div>
                <button className="icon-btn" onClick={() => navigate('/admin/dashboard')}>
                    <span className="material-symbols-outlined">close</span>
                </button>
            </header>

            {/* Stats Overview */}
            <div style={{ padding: '1rem', paddingBottom: 0 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                    <div className="stat-card" style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div className="stat-icon-wrapper" style={{ backgroundColor: '#fff7ed', color: '#ea580c' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>pending</span>
                            </div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Pending</span>
                        </div>
                        <p className="stat-value">{umkms.length}</p>
                    </div>
                    <div className="stat-card" style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(19, 236, 55, 0.2)', color: '#15803d' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>today</span>
                            </div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>New Today</span>
                        </div>
                        <p className="stat-value">0</p>
                    </div>
                </div>
            </div>

            {/* List Section */}
            <main className="admin-content" style={{ flex: 1, overflowY: 'auto' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, margin: '0 0 1rem 0' }}>New Applications</h3>

                {umkms.length === 0 ? (
                    <div className="empty-state">
                        <p>No new applications</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {umkms.map(umkm => (
                            <div
                                key={umkm._id}
                                className="action-card"
                                onClick={() => setSelectedUMKM(umkm)}
                            >
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <div className="avatar-circle" style={{ width: '3rem', height: '3rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 'bold' }}>
                                        {umkm.businessName?.charAt(0) || '?'}
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <h4 style={{ fontWeight: 700, margin: 0 }}>{umkm.name}</h4>
                                        <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>{umkm.businessName}</p>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                                            <span className="material-symbols-outlined" style={{ fontSize: '0.75rem', color: '#13ec37' }}>calendar_month</span>
                                            <span style={{ fontSize: '0.75rem', color: '#13ec37', fontWeight: 500 }}>{formatDate(umkm.createdAt)}</span>
                                        </div>
                                    </div>
                                </div>
                                <button className="icon-btn">
                                    <span className="material-symbols-outlined">chevron_right</span>
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Verification Modal */}
            {selectedUMKM && (
                <div className="modal-overlay" onClick={() => setSelectedUMKM(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Verify Vendor</h2>
                            <button className="icon-btn" onClick={() => setSelectedUMKM(null)}>
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <div className="avatar-circle" style={{ width: '4rem', height: '4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', border: '2px solid #13ec37', backgroundColor: 'rgba(19, 236, 55, 0.1)' }}>
                                    {selectedUMKM.businessName?.charAt(0) || '?'}
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{selectedUMKM.name}</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: '0.875rem', color: '#64748b' }}>storefront</span>
                                        <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#475569' }}>{selectedUMKM.businessName}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: '0.875rem', color: '#64748b' }}>mail</span>
                                        <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#475569' }}>{selectedUMKM.email}</span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Identity Document (KTP)</label>
                                <div className="ktp-viewer">
                                    {selectedUMKM.ktpImage ? (
                                        <img
                                            src={getImageUrl(selectedUMKM.ktpImage)}
                                            alt="KTP"
                                        />
                                    ) : (
                                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#94a3b8' }}>
                                            <span className="material-symbols-outlined" style={{ fontSize: '2rem' }}>image_not_supported</span>
                                            <p>No KTP Uploaded</p>
                                        </div>
                                    )}
                                </div>
                                <p style={{ fontSize: '0.75rem', color: '#94a3b8', textAlign: 'center', marginTop: '0.5rem' }}>Verify the name matches the applicant details above.</p>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-full btn-reject" onClick={handleReject} disabled={actionLoading}>
                                <span className="material-symbols-outlined">close</span> Reject
                            </button>
                            <button className="btn-full btn-approve" onClick={handleApprove} disabled={actionLoading}>
                                <span className="material-symbols-outlined">check</span> Approve
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PendingUMKMs;
