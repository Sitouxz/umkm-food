/**
 * Login Page
 * Redesigned to match new design system
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, isAuthenticated, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Redirect if already logged in
    React.useEffect(() => {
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const userData = await login(formData);

            // Redirect based on role or to previous page
            const from = location.state?.from?.pathname;
            const redirectPath = from || (
                userData.role === 'admin' ? '/admin' :
                    userData.role === 'umkm' ? '/umkm' : '/'
            );
            navigate(redirectPath, { replace: true });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                {/* Logo Section */}
                <div className="auth-logo">
                    <div className="auth-logo-image">
                        <span className="material-symbols-outlined" style={{ fontSize: '3rem', color: '#052e0c' }}>
                            restaurant
                        </span>
                    </div>
                    <div className="auth-logo-text">
                        <h1>UNKLAB Food</h1>
                        <p>University Food Delivery Service</p>
                    </div>
                </div>

                {/* Login Form */}
                <div className="auth-card">
                    {error && (
                        <div className="alert alert-error">
                            <span className="material-symbols-outlined">error</span>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="input-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                className="input"
                                placeholder="s123456@student.unklab.ac.id"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="password">Password</label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    name="password"
                                    className="input"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle-btn"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <span className="material-symbols-outlined">
                                        {showPassword ? 'visibility_off' : 'visibility'}
                                    </span>
                                </button>
                            </div>
                        </div>

                        <div className="forgot-password">
                            <Link to="/forgot-password">Lupa Password?</Link>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-block"
                            disabled={loading}
                        >
                            {loading ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>

                    {/* Registration Options */}
                    <div className="auth-divider">
                        <span>Belum punya akun?</span>
                    </div>

                    <div className="auth-register-options">
                        <Link to="/register?role=student" className="auth-register-btn">
                            <span className="material-symbols-outlined">school</span>
                            Daftar sebagai Mahasiswa
                        </Link>
                        <Link to="/register?role=umkm" className="auth-register-btn">
                            <span className="material-symbols-outlined">storefront</span>
                            Daftar sebagai UMKM
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
