/**
 * UMKM Profile/Settings Page
 * Based on provided premium design (Tailwind-like aesthetics using standard CSS)
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI, getImageUrl } from '../../services/api';
import './Profile.css';
import { useNavigate } from 'react-router-dom';

const UMKMProfile = () => {
    const { user, checkAuthStatus, logout } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Status State
    const [isOpen, setIsOpen] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        businessName: '',
        address: '',
        phone: '',
        bankName: 'Bank Central Asia (BCA)',
        accountNumber: '',
    });

    // File State
    const [qrisPreview, setQrisPreview] = useState(null);
    const [qrisFile, setQrisFile] = useState(null);

    // Editing State (for inline edits)
    const [editingField, setEditingField] = useState(null);

    useEffect(() => {
        if (user) {
            setFormData({
                businessName: user.businessName || '',
                address: user.address || '',
                phone: user.phone || '',
                bankName: user.bankName || 'Bank Central Asia (BCA)',
                accountNumber: user.accountNumber || '',
            });
            setIsOpen(user.isOpen || false);

            if (user.qrisImage) {
                setQrisPreview(getImageUrl(user.qrisImage));
            }
        }
    }, [user]);

    const handleToggleOpen = async () => {
        try {
            const response = await authAPI.toggleOpenStatus();
            if (response.data.success) {
                setIsOpen(response.data.isOpen);
                await checkAuthStatus();
            }
        } catch (error) {
            console.error('Failed to toggle status', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Auto-save on blur or specific actions could be implemented, 
    // but for now we'll have a global "Selesai" button or individual saves?
    // The design has a "Selesai" button in header.

    const handleQrisChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setQrisFile(file);
            setQrisPreview(URL.createObjectURL(file));
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const data = new FormData();
            data.append('businessName', formData.businessName);
            data.append('address', formData.address);
            data.append('phone', formData.phone);
            data.append('bankName', formData.bankName);
            data.append('accountNumber', formData.accountNumber);

            if (qrisFile) {
                data.append('qrisImage', qrisFile);
            }

            // Note: coverImage is not in this design, but if we wanted to support it we would append it here.

            const response = await authAPI.updateProfile(data);
            if (response.data.success) {
                setMessage({ type: 'success', text: 'Perubahan berhasil disimpan' });
                await checkAuthStatus();
                setEditingField(null);
            }
        } catch (error) {
            console.error('Update failed', error);
            setMessage({ type: 'error', text: 'Gagal menyimpan perubahan' });
        } finally {
            setLoading(false);
        }
    };

    // Helper for editable rows
    const renderEditableRow = (label, name, value, icon, type = 'text') => {
        const isEditing = editingField === name;

        return (
            <div
                className="detail-row"
                onClick={() => !isEditing && setEditingField(name)}
            >
                <span className="material-symbols-outlined icon">{icon}</span>
                <div className="flex-1">
                    <p className="label">{label}</p>
                    {isEditing ? (
                        <input
                            type={type}
                            name={name}
                            value={formData[name]}
                            onChange={handleInputChange}
                            onBlur={() => { setEditingField(null); handleSave(); }} // Auto-save on blur? Or just stop editing? Let's just stop editing and let global save handle it, OR auto-save. The user might expect auto-save or explicit save. The header has "Selesai".
                            // Actually, let's keep it simple: "Selesai" saves everything.
                            // But for UX, clicking away should probably just stop editing.
                            autoFocus
                            className="inline-input"
                        />
                    ) : (
                        <p className="value">{value}</p>
                    )}
                </div>
                <span className="material-symbols-outlined arrow">{isEditing ? 'check' : (name === 'phone' ? 'edit' : 'chevron_right')}</span>
            </div>
        );
    };

    return (
        <div className="profile-page">
            {/* Top App Bar */}
            <div className="app-bar">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    <span className="material-symbols-outlined">arrow_back_ios_new</span>
                </button>
                <h1>Pengaturan Toko</h1>
                <button className="done-btn" onClick={handleSave} disabled={loading}>
                    {loading ? 'Menyimpan...' : 'Selesai'}
                </button>
            </div>

            {/* Main Content */}
            <div className="content-container">
                {message.text && (
                    <div className={`notification ${message.type}`}>
                        {message.text}
                    </div>
                )}

                {/* Status Card */}
                <section className="status-section">
                    <div className="status-header">
                        <div className="status-title-group">
                            <div className="icon-wrapper">
                                <span className="material-symbols-outlined">storefront</span>
                            </div>
                            <div>
                                <h2>Status Operasional</h2>
                                <p>Terima pesanan mahasiswa</p>
                            </div>
                        </div>
                        {/* Toggle Switch */}
                        <label className="toggle-switch">
                            <input
                                type="checkbox"
                                checked={isOpen}
                                onChange={handleToggleOpen}
                            />
                            <span className="slider round"></span>
                        </label>
                    </div>
                    {/* Status Badge */}
                    <div className="status-badge">
                        <div className={`status-dot ${isOpen ? 'active' : ''}`}></div>
                        <span>Toko Anda Sedang <strong className={isOpen ? 'text-green' : 'text-red'}>{isOpen ? 'BUKA' : 'TUTUP'}</strong></span>
                    </div>
                </section>

                {/* Payment Information */}
                <section>
                    <h3>INFORMASI PEMBAYARAN</h3>
                    <div className="card">
                        {/* QRIS Upload */}
                        <div className="qris-row">
                            <div className="qris-info">
                                <div className="qris-preview">
                                    {qrisPreview ? (
                                        <img src={qrisPreview} alt="QRIS" />
                                    ) : (
                                        <span className="material-symbols-outlined">qr_code_2</span>
                                    )}
                                </div>
                                <div className="qris-text">
                                    <span className="main-text">QRIS Toko</span>
                                    <span className="sub-text">Format .jpg atau .png</span>
                                </div>
                            </div>
                            <label className="change-btn">
                                Ganti
                                <input type="file" accept="image/*" onChange={handleQrisChange} hidden />
                            </label>
                        </div>

                        <div className="separator"></div>

                        {/* Bank Info */}
                        <div className="bank-form">
                            <div className="form-group">
                                <label>Nama Bank</label>
                                <div className="select-wrapper">
                                    <select
                                        name="bankName"
                                        value={formData.bankName}
                                        onChange={handleInputChange}
                                    >
                                        <option>Bank Central Asia (BCA)</option>
                                        <option>Bank Negara Indonesia (BNI)</option>
                                        <option>Bank Mandiri</option>
                                        <option>Bank Rakyat Indonesia (BRI)</option>
                                        <option>Bank Syariah Indonesia (BSI)</option>
                                        <option>Gopay (E-Wallet)</option>
                                        <option>OVO (E-Wallet)</option>
                                        <option>Dana (E-Wallet)</option>
                                    </select>
                                    <span className="material-symbols-outlined chevron">expand_more</span>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>No. Rekening</label>
                                <input
                                    type="number"
                                    name="accountNumber"
                                    value={formData.accountNumber}
                                    onChange={handleInputChange}
                                    placeholder="Contoh: 1234567890"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* UMKM Detail */}
                <section>
                    <h3>DETAIL UMKM</h3>
                    <div className="card">
                        {renderEditableRow('Nama Toko', 'businessName', formData.businessName, 'store')}
                        <div className="separator"></div>
                        {renderEditableRow('Lokasi Kantin', 'address', formData.address, 'location_on')}
                        <div className="separator"></div>
                        {renderEditableRow('No. WhatsApp', 'phone', formData.phone, 'call', 'tel')}
                    </div>
                </section>

                {/* Danger Zone */}
                <section className="pt-4">
                    <button className="logout-btn" onClick={handleLogout}>
                        <span className="material-symbols-outlined">logout</span>
                        Keluar Akun
                    </button>
                    <div className="version-text">
                        <p>Versi Aplikasi 1.2.0 (Build 45)</p>
                    </div>
                </section>
            </div>

        </div>
    );
};

export default UMKMProfile;
