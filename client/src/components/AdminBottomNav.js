import React from 'react';
import { NavLink } from 'react-router-dom';
import '../pages/admin/AdminModern.css'; // Ensure CSS is available

const AdminBottomNav = () => {
    return (
        <nav className="bottom-nav">
            <ul className="nav-list">
                <li>
                    <NavLink to="/admin" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        <div className="icon-box">
                            <span className="material-symbols-outlined">dashboard</span>
                        </div>
                        <span>Dashboard</span>
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/admin/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        <div className="icon-box">
                            <span className="material-symbols-outlined">group</span>
                        </div>
                        <span>Users</span>
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/admin/umkms" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        <div className="icon-box">
                            <span className="material-symbols-outlined">store</span>
                        </div>
                        <span>Vendors</span>
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/admin/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        <div className="icon-box">
                            <span className="material-symbols-outlined">settings</span>
                        </div>
                        <span>Settings</span>
                    </NavLink>
                </li>
            </ul>
        </nav>
    );
};

export default AdminBottomNav;
