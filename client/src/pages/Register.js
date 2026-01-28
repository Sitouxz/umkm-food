/**
 * Register Page
 * Redesigned to match new design system
 * Handles registration for both Students and UMKMs.
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Register = () => {
    const [searchParams] = useSearchParams();
    const initialRole = searchParams.get('role') || 'student';

    const [role, setRole] = useState(initialRole);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        deliveryPoint: '',
        businessName: '',
        address: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [ktpFile, setKtpFile] = useState(null);
    const [ktpPreview, setKtpPreview] = useState(null);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const { register, isAuthenticated, user } = useAuth();
    const navigate = useNavigate();

    // Update role based on URL params
    useEffect(() => {
        const roleParam = searchParams.get('role');
        if (roleParam === 'umkm' || roleParam === 'student') {
            setRole(roleParam);
        }
    }, [searchParams]);

    // Redirect if already logged in
    useEffect(() => {
        if (isAuthenticated && user) {
            const redirectPath = user.role === 'admin' ? '/admin' :
                user.role === 'umkm' ? '/umkm' : '/';
            navigate(redirectPath, { replace: true });
        }
    }, [isAuthenticated, user, navigate]);

    const handleChange = (e) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
        setError('');
    };

    const handleKtpChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setKtpFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setKtpPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        // Validate passwords match
        if (formData.password !== formData.confirmPassword) {
            setError('Password tidak cocok.');
            setLoading(false);
            return;
        }

        // Validate terms agreement
        if (!agreedToTerms) {
            setError('Anda harus menyetujui Syarat & Ketentuan.');
            setLoading(false);
            return;
        }

        // Validate UMKM fields
        if (role === 'umkm') {
            if (!formData.businessName) {
                setError('Nama usaha wajib diisi.');
                setLoading(false);
                return;
            }
            if (!ktpFile) {
                setError('Foto KTP wajib diunggah untuk registrasi UMKM.');
                setLoading(false);
                return;
            }
        }

        try {
            const submitData = new FormData();
            submitData.append('name', formData.name);
            submitData.append('email', formData.email);
            submitData.append('password', formData.password);
            submitData.append('phone', formData.phone);
            submitData.append('role', role);

            if (role === 'student') {
                submitData.append('deliveryPoint', formData.deliveryPoint);
            }

            if (role === 'umkm') {
                submitData.append('businessName', formData.businessName);
                submitData.append('address', formData.address);
                submitData.append('ktpImage', ktpFile);
            }

            const response = await register(submitData);

            if (role === 'umkm') {
                setSuccess(response.message || 'Registrasi berhasil! Silakan tunggu persetujuan admin.');
            } else {
                navigate('/', { replace: true });
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const deliveryPoints = [
        { value: 'crystal', label: 'Crystal Dormitory' },
        { value: 'edelweiss', label: 'Edelweiss Dormitory' },
        { value: 'annex', label: 'Annex Dormitory' },
        { value: 'jasmine', label: 'Jasmine Dormitory' },
        { value: 'gentlemen', label: "Gentlemen's Hall" },
        { value: 'off_campus', label: 'Off-Campus Boarding House' }
    ];

    return (
        <div className="register-page">
            <div className="register-container">
                {/* Header */}
                <div className="register-header">
                    <button
                        className="back-btn"
                        onClick={() => navigate('/login')}
                        type="button"
                    >
                        <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <h2>Sign Up</h2>
                </div>

                {/* Scrollable Content */}
                <div className="register-content">
                    {/* Headline */}
                    <div className="register-headline">
                        <h1>
                            {role === 'student' ? (
                                <>Join the <span className="highlight">Food Network</span></>
                            ) : (
                                <>Bergabung sebagai <span className="highlight">Mitra</span></>
                            )}
                        </h1>
                        <p>
                            {role === 'student'
                                ? 'Order from local UNKLAB vendors and get delivery straight to your dorm.'
                                : 'Isi data diri dan usaha Anda untuk mulai berjualan.'
                            }
                        </p>
                    </div>

                    {/* Role Tabs */}
                    <div className="register-form">
                        <div className="role-tabs">
                            <button
                                type="button"
                                className={`role-tab ${role === 'student' ? 'active' : ''}`}
                                onClick={() => setRole('student')}
                            >
                                <span className="material-symbols-outlined">school</span>
                                Mahasiswa
                            </button>
                            <button
                                type="button"
                                className={`role-tab ${role === 'umkm' ? 'active' : ''}`}
                                onClick={() => setRole('umkm')}
                            >
                                <span className="material-symbols-outlined">storefront</span>
                                UMKM
                            </button>
                        </div>

                        {error && (
                            <div className="alert alert-error">
                                <span className="material-symbols-outlined">error</span>
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="alert alert-success">
                                <span className="material-symbols-outlined">check_circle</span>
                                <div>
                                    {success}
                                    <p style={{ marginTop: '0.5rem', marginBottom: 0 }}>
                                        <Link to="/login">Kembali ke halaman login</Link>
                                    </p>
                                </div>
                            </div>
                        )}

                        {!success && (
                            <form onSubmit={handleSubmit}>
                                {/* Full Name */}
                                <div className="input-group">
                                    <label htmlFor="name">
                                        {role === 'umkm' ? 'Nama Lengkap Pemilik' : 'Full Name'}
                                    </label>
                                    <div className="input-with-icon">
                                        <span className="material-symbols-outlined input-icon">person</span>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            className="input"
                                            placeholder={role === 'umkm' ? 'Nama sesuai KTP' : 'e.g. John Doe'}
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="input-group">
                                    <label htmlFor="email">
                                        {role === 'student' ? 'UNKLAB Email' : 'Email'}
                                    </label>
                                    <div className="input-with-icon">
                                        <span className="material-symbols-outlined input-icon">mail</span>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            className="input"
                                            placeholder={role === 'student' ? 'student@unklab.ac.id' : 'nama@email.com'}
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Phone */}
                                <div className="input-group">
                                    <label htmlFor="phone">
                                        {role === 'umkm' ? 'Nomor WhatsApp/Telepon' : 'Phone Number'}
                                    </label>
                                    <div className="input-with-icon">
                                        <span className="material-symbols-outlined input-icon">call</span>
                                        <input
                                            type="tel"
                                            id="phone"
                                            name="phone"
                                            className="input"
                                            placeholder="+62 812 3456 7890"
                                            value={formData.phone}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                {/* Student-specific: Delivery Point */}
                                {role === 'student' && (
                                    <div className="input-group">
                                        <label htmlFor="deliveryPoint">Delivery Point</label>
                                        <div className="select-wrapper">
                                            <span className="material-symbols-outlined input-icon">location_on</span>
                                            <select
                                                id="deliveryPoint"
                                                name="deliveryPoint"
                                                value={formData.deliveryPoint}
                                                onChange={handleChange}
                                            >
                                                <option value="" disabled>Select Dorm or Boarding House</option>
                                                {deliveryPoints.map(point => (
                                                    <option key={point.value} value={point.value}>
                                                        {point.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <span className="material-symbols-outlined select-arrow">expand_more</span>
                                        </div>
                                        <p className="input-hint">Required for accurate delivery estimates.</p>
                                    </div>
                                )}

                                {/* UMKM-specific fields */}
                                {role === 'umkm' && (
                                    <>
                                        <div className="input-group">
                                            <label htmlFor="businessName">Nama Usaha/Toko</label>
                                            <div className="input-with-icon">
                                                <span className="material-symbols-outlined input-icon">storefront</span>
                                                <input
                                                    type="text"
                                                    id="businessName"
                                                    name="businessName"
                                                    className="input"
                                                    placeholder="Contoh: Ayam Geprek Juara"
                                                    value={formData.businessName}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        {/* KTP Upload */}
                                        <div className="upload-section">
                                            <label>
                                                Verifikasi Identitas (KTP)
                                                <span className="required-badge">Wajib</span>
                                            </label>
                                            <div className="upload-area">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleKtpChange}
                                                    id="ktp-input"
                                                />
                                                {ktpPreview ? (
                                                    <img
                                                        src={ktpPreview}
                                                        alt="KTP Preview"
                                                        style={{
                                                            maxWidth: '100%',
                                                            maxHeight: '100%',
                                                            objectFit: 'contain',
                                                            borderRadius: '0.5rem'
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="upload-area-content">
                                                        <div className="upload-icon-wrapper">
                                                            <span className="material-symbols-outlined">add_a_photo</span>
                                                        </div>
                                                        <p>Upload foto KTP Anda</p>
                                                        <span>JPEG, PNG (Max. 5MB)</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* Password */}
                                <div className="input-group">
                                    <label htmlFor="password">Password</label>
                                    <div className="input-with-icon">
                                        <span className="material-symbols-outlined input-icon">lock</span>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id="password"
                                            name="password"
                                            className="input"
                                            placeholder="••••••••"
                                            value={formData.password}
                                            onChange={handleChange}
                                            minLength={6}
                                            required
                                            style={{ paddingRight: '2.75rem' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{
                                                position: 'absolute',
                                                right: '0.75rem',
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                color: 'var(--text-sub-light)'
                                            }}
                                        >
                                            <span className="material-symbols-outlined">
                                                {showPassword ? 'visibility' : 'visibility_off'}
                                            </span>
                                        </button>
                                    </div>
                                </div>

                                {/* Confirm Password */}
                                <div className="input-group">
                                    <label htmlFor="confirmPassword">Confirm Password</label>
                                    <div className="input-with-icon">
                                        <span className="material-symbols-outlined input-icon">lock_reset</span>
                                        <input
                                            type="password"
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            className="input"
                                            placeholder="••••••••"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Info Banner for UMKM */}
                                {role === 'umkm' && (
                                    <div className="info-banner">
                                        <span className="material-symbols-outlined">info</span>
                                        <div className="info-banner-content">
                                            <h4>Proses Verifikasi</h4>
                                            <p>
                                                Akun Anda perlu disetujui Admin sebelum bisa berjualan.
                                                Kami akan memproses data Anda dalam 1x24 jam.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Terms Checkbox */}
                                <div className="terms-checkbox">
                                    <input
                                        type="checkbox"
                                        id="terms"
                                        checked={agreedToTerms}
                                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                                    />
                                    <label htmlFor="terms">
                                        I agree to the <a href="/terms">Terms of Service</a> and{' '}
                                        <a href="/privacy">Privacy Policy</a>.
                                    </label>
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    className="btn btn-primary btn-block"
                                    disabled={loading}
                                    style={{ marginTop: '1rem' }}
                                >
                                    {loading ? 'Processing...' : (
                                        <>
                                            {role === 'umkm' ? 'Kirim Pendaftaran' : 'Create Account'}
                                            <span className="material-symbols-outlined">arrow_forward</span>
                                        </>
                                    )}
                                </button>

                                {/* Footer Link */}
                                <div className="auth-footer">
                                    <p>
                                        Already have an account?
                                        <Link to="/login" style={{ marginLeft: '0.25rem' }}>Login here</Link>
                                    </p>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
