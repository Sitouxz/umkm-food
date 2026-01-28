/**
 * Payment Upload Component
 * 
 * Allows students to upload payment proof (receipt screenshot)
 * after placing an order.
 * 
 * Features:
 * - Drag and drop file upload
 * - Image preview before submission
 * - File validation (size, type)
 * 
 * Props:
 * - orderId: ID of the order
 * - onSuccess: Callback after successful upload
 * - onCancel: Callback to cancel
 */

import React, { useState, useCallback } from 'react';
import { orderAPI, getImageUrl } from '../services/api';
import './PaymentUpload.css';

const PaymentUpload = ({ orderId, onSuccess, onCancel, umkmPaymentInfo }) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [dragActive, setDragActive] = useState(false);

    // Handle file selection
    const handleFileSelect = useCallback((selectedFile) => {
        if (!selectedFile) return;

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(selectedFile.type)) {
            setError('Format file tidak didukung. Gunakan JPEG, PNG, GIF, atau WebP.');
            return;
        }

        // Validate file size (5MB max)
        if (selectedFile.size > 5 * 1024 * 1024) {
            setError('Ukuran file maksimal 5MB.');
            return;
        }

        setFile(selectedFile);
        setError(null);

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result);
        };
        reader.readAsDataURL(selectedFile);
    }, []);

    // Handle file input change
    const handleInputChange = (e) => {
        handleFileSelect(e.target.files[0]);
    };

    // Handle drag events
    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    // Handle drop
    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    };

    // Upload payment proof
    const handleUpload = async () => {
        if (!file) {
            setError('Pilih bukti pembayaran terlebih dahulu.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('paymentProof', file);

            await orderAPI.uploadPaymentProof(orderId, formData);

            if (onSuccess) {
                onSuccess();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal mengunggah bukti pembayaran.');
        } finally {
            setLoading(false);
        }
    };

    // Clear selected file
    const handleClear = () => {
        setFile(null);
        setPreview(null);
        setError(null);
    };

    return (
        <div className="payment-upload">
            <h3 className="upload-title">Upload Bukti Pembayaran</h3>

            {/* Payment Info */}
            {umkmPaymentInfo && (
                <div className="payment-info">
                    <h4>Informasi Pembayaran:</h4>
                    {umkmPaymentInfo.bankName && (
                        <p>
                            <strong>Bank:</strong> {umkmPaymentInfo.bankName}<br />
                            <strong>No. Rekening:</strong> {umkmPaymentInfo.accountNumber}<br />
                            <strong>Atas Nama:</strong> {umkmPaymentInfo.accountName}
                        </p>
                    )}
                    {umkmPaymentInfo.qrisImage && (
                        <div className="qris-container">
                            <img
                                src={getImageUrl(umkmPaymentInfo.qrisImage)}
                                alt="QRIS"
                                className="qris-image"
                            />
                        </div>
                    )}
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {/* Dropzone */}
            {!preview ? (
                <div
                    className={`dropzone ${dragActive ? 'active' : ''}`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleInputChange}
                        className="file-input"
                        id="payment-proof-input"
                    />
                    <label htmlFor="payment-proof-input" className="dropzone-label">
                        <div className="dropzone-icon">📷</div>
                        <p className="dropzone-text">
                            <strong>Klik untuk memilih</strong> atau drag & drop
                        </p>
                        <p className="dropzone-hint">
                            JPEG, PNG, GIF, WebP (Maks. 5MB)
                        </p>
                    </label>
                </div>
            ) : (
                <div className="preview-container">
                    <img src={preview} alt="Preview" className="preview-image" />
                    <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={handleClear}
                    >
                        Ganti Gambar
                    </button>
                </div>
            )}

            {/* Actions */}
            <div className="upload-actions">
                {onCancel && (
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Batal
                    </button>
                )}
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleUpload}
                    disabled={!file || loading}
                >
                    {loading ? 'Mengunggah...' : 'Upload Bukti'}
                </button>
            </div>
        </div>
    );
};

export default PaymentUpload;
