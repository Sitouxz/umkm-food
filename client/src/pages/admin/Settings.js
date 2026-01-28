import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminBottomNav from '../../components/AdminBottomNav';
import './AdminModern.css';

const Settings = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();

    // States for toggles
    const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [pushNotifications, setPushNotifications] = useState(true);
    const [twoFactor, setTwoFactor] = useState(false);
    const [deliveryFee, setDeliveryFee] = useState('5.000');

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="admin-page">
            {/* Top Bar */}
            <div className="top-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <button className="icon-btn" onClick={() => navigate(-1)}>
                        <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <h2 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0 }}>Platform Settings</h2>
                </div>
                <button
                    style={{
                        border: 'none',
                        background: 'none',
                        color: '#13ec37',
                        fontWeight: 700,
                        fontSize: '1rem',
                        cursor: 'pointer'
                    }}
                >
                    Save
                </button>
            </div>

            {/* Main Content */}
            <div className="admin-content" style={{ paddingBottom: '6rem' }}>

                {/* Delivery Settings */}
                <div className="settings-section">
                    <h3 style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', padding: '0 1.5rem', marginBottom: '0.5rem' }}>
                        Delivery Settings
                    </h3>
                    <div className="settings-card" style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                            <span style={{ fontWeight: 500 }}>Fixed Delivery Fee</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ color: '#94a3b8', fontWeight: 500 }}>Rp</span>
                                <input
                                    type="text"
                                    value={deliveryFee}
                                    onChange={(e) => setDeliveryFee(e.target.value)}
                                    style={{
                                        width: '4rem',
                                        border: 'none',
                                        textAlign: 'right',
                                        fontWeight: 500,
                                        fontSize: '1rem',
                                        outline: 'none',
                                        color: 'var(--text-primary)'
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', padding: '0.5rem 1.5rem 0' }}>This fee applies to all orders regardless of distance.</p>
                </div>

                {/* System Configuration */}
                <div className="settings-section">
                    <h3 style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', padding: '0 1.5rem', marginBottom: '0.5rem' }}>
                        System Configuration
                    </h3>
                    <div className="settings-card" style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                            <div>
                                <p style={{ fontWeight: 500, margin: 0 }}>Maintenance Mode</p>
                                <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0.125rem 0 0' }}>Turn on to pause all incoming orders.</p>
                            </div>
                            <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '3.125rem', height: '1.875rem' }}>
                                <input
                                    type="checkbox"
                                    checked={maintenanceMode}
                                    onChange={() => setMaintenanceMode(!maintenanceMode)}
                                    style={{ opacity: 0, width: 0, height: 0 }}
                                />
                                <span className="slider" style={{
                                    position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                                    backgroundColor: maintenanceMode ? '#13ec37' : '#e2e8f0',
                                    transition: '.4s', borderRadius: '34px'
                                }}></span>
                                <span style={{
                                    position: 'absolute', content: "", height: '1.625rem', width: '1.625rem',
                                    left: maintenanceMode ? '22px' : '2px', bottom: '2px', backgroundColor: 'white',
                                    transition: '.4s', borderRadius: '50%', boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
                                }}></span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Notifications */}
                <div className="settings-section">
                    <h3 style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', padding: '0 1.5rem', marginBottom: '0.5rem' }}>
                        Notifications
                    </h3>
                    <div className="settings-card" style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderBottom: '1px solid var(--border-light)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ padding: '0.5rem', borderRadius: '9999px', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex' }}>
                                    <span className="material-symbols-outlined">campaign</span>
                                </div>
                                <span style={{ fontWeight: 500 }}>System Announcements</span>
                            </div>
                            <span className="material-symbols-outlined" style={{ color: '#94a3b8' }}>chevron_right</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ padding: '0.5rem', borderRadius: '9999px', backgroundColor: '#f3e8ff', color: '#9333ea', display: 'flex' }}>
                                    <span className="material-symbols-outlined">notifications</span>
                                </div>
                                <span style={{ fontWeight: 500 }}>Enable Push Notifications</span>
                            </div>
                            <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '3.125rem', height: '1.875rem' }}>
                                <input
                                    type="checkbox"
                                    checked={pushNotifications}
                                    onChange={() => setPushNotifications(!pushNotifications)}
                                    style={{ opacity: 0, width: 0, height: 0 }}
                                />
                                <span className="slider" style={{
                                    position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                                    backgroundColor: pushNotifications ? '#13ec37' : '#e2e8f0',
                                    transition: '.4s', borderRadius: '34px'
                                }}></span>
                                <span style={{
                                    position: 'absolute', content: "", height: '1.625rem', width: '1.625rem',
                                    left: pushNotifications ? '22px' : '2px', bottom: '2px', backgroundColor: 'white',
                                    transition: '.4s', borderRadius: '50%', boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
                                }}></span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Security */}
                <div className="settings-section">
                    <h3 style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', padding: '0 1.5rem', marginBottom: '0.5rem' }}>
                        Security
                    </h3>
                    <div className="settings-card" style={{ backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid var(--border-light)', overflow: 'hidden' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderBottom: '1px solid var(--border-light)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ padding: '0.5rem', borderRadius: '9999px', backgroundColor: '#f1f5f9', color: '#475569', display: 'flex' }}>
                                    <span className="material-symbols-outlined">lock</span>
                                </div>
                                <span style={{ fontWeight: 500 }}>Change Admin Password</span>
                            </div>
                            <span className="material-symbols-outlined" style={{ color: '#94a3b8' }}>chevron_right</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ padding: '0.5rem', borderRadius: '9999px', backgroundColor: '#ffedd5', color: '#ea580c', display: 'flex' }}>
                                    <span className="material-symbols-outlined">security</span>
                                </div>
                                <span style={{ fontWeight: 500 }}>Two-Factor Authentication</span>
                            </div>
                            <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '3.125rem', height: '1.875rem' }}>
                                <input
                                    type="checkbox"
                                    checked={twoFactor}
                                    onChange={() => setTwoFactor(!twoFactor)}
                                    style={{ opacity: 0, width: 0, height: 0 }}
                                />
                                <span className="slider" style={{
                                    position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0,
                                    backgroundColor: twoFactor ? '#13ec37' : '#e2e8f0',
                                    transition: '.4s', borderRadius: '34px'
                                }}></span>
                                <span style={{
                                    position: 'absolute', content: "", height: '1.625rem', width: '1.625rem',
                                    left: twoFactor ? '22px' : '2px', bottom: '2px', backgroundColor: 'white',
                                    transition: '.4s', borderRadius: '50%', boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
                                }}></span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Logout Button */}
                <div style={{ padding: '1rem' }}>
                    <button
                        onClick={handleLogout}
                        style={{
                            width: '100%',
                            padding: '1rem',
                            backgroundColor: 'white',
                            border: '1px solid var(--border-light)',
                            borderRadius: '0.75rem',
                            color: '#dc2626',
                            fontWeight: 600,
                            fontSize: '1rem',
                            cursor: 'pointer',
                            transition: 'background-color 0.2s'
                        }}
                    >
                        Log Out
                    </button>
                    <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8', marginTop: '1rem' }}>
                        UNKLAB Admin • Version 1.0.2
                    </p>
                </div>

            </div>

            <AdminBottomNav />
        </div>
    );
};

export default Settings;
