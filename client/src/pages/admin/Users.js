import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminBottomNav from '../../components/AdminBottomNav';
import './AdminModern.css';

const Users = () => {
    const navigate = useNavigate();
    const [activeFilter, setActiveFilter] = useState('All');

    // Mock data based on design
    const users = [
        {
            id: 's1181001',
            name: 'Sarah Waworuntu',
            email: 's1181001@unklab.ac.id',
            status: 'Active',
            dorm: 'Crystal Dorm',
            photo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzGxLrc_H6RpM6mEYZSMYiNQYB80iP7lutYo7N7EX7Hhx1lCWvt18EYopwC6UB6MInK8RrEIEu5QSZHnLW9FjdgIsFArGzIqCNvLUBavYGDQp5f-W-QzC6eh39LqmbZz_3jJiqKzCIDguUqLcoFhf064ac1sTfE6Hqk_cD2a-mxZI1rJRr42x7LXHduyHDhWQdEklxByMF9wdBY_8SXsS8_gFBR70NYt36s3xZXqzdJkM8sa9rT-MAP9fQOcc52xXZPjE1bg150Fq0'
        },
        {
            id: 's1181042',
            name: 'Michael Chen',
            email: 's1181042@unklab.ac.id',
            status: 'Active',
            dorm: 'Edelweiss Dorm',
            photo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDc3DWF89STURG9ryJrH2LzZJ7-CjiOwvUKnHQ-9DCfcLmJkZcMG13FIXXqTYuc2hgx2J1RXxum3Lj6A4CnFH0AGvGmwn0HZHkM54QmLFg9a2ARaZ_4zdZQapKcVi13arNjm6czyblWWvLegzxQ1YBnr1AGKKO7USjKQCRq4O4JFop4leniiefYoFJTQrfp5cRSbSTZ4ZKS1lWvwX1Me-p3GoQpoByrZzmhtFJI2GAkP9jeoZSVpI6B44g8e8TYsFpaeq6eRGmVSkYr'
        },
        {
            id: 's1181088',
            name: 'Jessica Tan',
            email: 's1181088@unklab.ac.id',
            status: 'Banned',
            dorm: 'Off-Campus',
            photo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBOiDtw-wyINmWBamXGhCCznVduWpHlQsHhKNQcmLoXADZfil4cfK9tS8VXmv2URepbfl9HEXAsYDkFEgusnnouKi-PbAz78E8MRtW8O1iO9PjdNzm1lFbrQHmYOvyk71rRzZXGOhII5IUlhXYWYALGHkWB5G1AzyhDbeQDc6fqsEprzwCM_4eukV89KLWO7anR358X7e41tVRVupNfh6NIEaf-n5mhiUAjxdjOX98xE945lvcUQ4uegVmKMDAy8w3Jnv9cDBcURd9q'
        },
        {
            id: 's1192005',
            name: 'David Kim',
            email: 's1192005@unklab.ac.id',
            status: 'Active',
            dorm: 'Jasmine Dorm',
            photo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuArMWH-pZW-fs1EdaoGqvWsSm9E4tv4uPXgD6vXAEhn-bYIGKTrjdWKOT86Y_NCkG6GqnjTZ7NTLUXxMmDwHy6bxVJSx6bVJ0BEySkOdTiNL7fszpQmrOe37w4Td0UU4yVGGQ3cN1v0fr0Znxhx7bBMb8jBjkznKyt7xXQGHzu39UKXSjtLyUhk-VdkS8WvNXlEpL3IcTCt6L8cD-b9_Qhf4ygnrhU5nQO1pjRB2W9WrePLF5I1brlnMJJnQhwNET42UV1eE8I1eoi7'
        }
    ];

    const filters = ['All', 'Active', 'Banned', 'Crystal Dorm', 'Edelweiss'];

    return (
        <div className="admin-page">
            {/* Top Bar */}
            <div className="top-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <button className="icon-btn" onClick={() => navigate(-1)}>
                        <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Student Management</h2>
                </div>
                <button
                    className="icon-btn"
                    style={{ backgroundColor: 'rgba(19, 236, 55, 0.1)', color: '#13ec37' }}
                    title="Add Student"
                >
                    <span className="material-symbols-outlined">add</span>
                </button>
            </div>

            {/* Main Content */}
            <div className="admin-content" style={{ gap: '1rem' }}>
                {/* Stats ScrollView */}
                <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem', scrollbarWidth: 'none' }}>
                    <div className="stat-card" style={{ minWidth: '140px', padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>groups</span>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Total</span>
                        </div>
                        <p className="stat-value">1,245</p>
                    </div>

                    <div className="stat-card" style={{ minWidth: '140px', padding: '1rem', backgroundColor: 'rgba(19, 236, 55, 0.05)', borderColor: 'rgba(19, 236, 55, 0.2)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#13ec37' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>check_circle</span>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Active</span>
                        </div>
                        <p className="stat-value">1,210</p>
                    </div>

                    <div className="stat-card" style={{ minWidth: '140px', padding: '1rem', backgroundColor: '#fef2f2', borderColor: '#fee2e2' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#dc2626' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>block</span>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Banned</span>
                        </div>
                        <p className="stat-value">35</p>
                    </div>
                </div>

                {/* Search */}
                <div className="search-bar">
                    <span className="material-symbols-outlined search-icon">search</span>
                    <input type="text" className="search-input" placeholder="Search by name or email..." />
                </div>

                {/* Filters */}
                <div className="filter-chips">
                    {filters.map(filter => (
                        <button
                            key={filter}
                            className={`chip ${activeFilter === filter ? 'active' : ''}`}
                            onClick={() => setActiveFilter(filter)}
                        >
                            {filter}
                        </button>
                    ))}
                </div>

                {/* List Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0.5rem' }}>
                    <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', margin: 0 }}>Students List</h3>
                    <button style={{ border: 'none', background: 'none', color: '#13ec37', fontSize: '0.875rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>sort</span>
                        Sort
                    </button>
                </div>

                {/* Users List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {users.map(user => (
                        <div key={user.id} className="umkm-card" style={{ marginBottom: 0 }}>
                            <div className="card-main">
                                <div className="card-image" style={{ backgroundImage: `url(${user.photo})`, borderRadius: '50%' }}></div>
                                <div className="card-info">
                                    <div className="card-title-row">
                                        <h3 style={{ textDecoration: user.status === 'Banned' ? 'line-through' : 'none', color: user.status === 'Banned' ? '#94a3b8' : 'inherit' }}>{user.name}</h3>
                                        <span className={`status-badge ${user.status === 'Active' ? 'active' : 'pending'}`}
                                            style={user.status === 'Banned' ? { backgroundColor: '#fef2f2', color: '#dc2626' } : {}}>
                                            {user.status}
                                        </span>
                                    </div>
                                    <div className="owner-info">{user.email}</div>
                                    <div className="owner-info">
                                        <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>location_on</span>
                                        {user.dorm}
                                    </div>
                                </div>
                            </div>
                            <div className="card-actions">
                                <button className="action-btn">
                                    <span className="material-symbols-outlined">visibility</span>
                                    View Details
                                </button>
                                <button className="action-btn" style={user.status === 'Banned' ? { color: '#15803d' } : { color: '#dc2626' }}>
                                    <span className="material-symbols-outlined">{user.status === 'Banned' ? 'check_circle' : 'block'}</span>
                                    {user.status === 'Banned' ? 'Unban User' : 'Ban User'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <AdminBottomNav />
        </div>
    );
};

export default Users;
