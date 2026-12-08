import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
    FiSearch,
    FiGrid,
    FiBookOpen,
    FiVideo,
    FiUsers,
    FiFolder,
    FiBell,
    FiMail,
    FiExternalLink,
    FiChevronRight,
    FiActivity,
    FiSliders,
    FiCheckSquare,
    FiPlus,
    FiFilter,
    FiLogOut,
    FiLayers,
    FiMessageSquare
} from 'react-icons/fi';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';
import { getAssetUrl } from '../utils/media';

const navItems = [
    { to: '/admin', end: true, icon: FiGrid, label: 'Overview', roles: ['admin', 'instructor'] },
    { to: '/admin/university', icon: FiLayers, label: 'University Modules', roles: ['admin', 'instructor'] },
    { to: '/admin/courses', icon: FiBookOpen, label: 'Courses', roles: ['admin', 'instructor'] },
    { to: '/admin/lessons', icon: FiVideo, label: 'Lessons', roles: ['admin', 'instructor'] },
    { to: '/admin/enrollments', icon: FiCheckSquare, label: 'Enrollments', roles: ['admin', 'instructor'] },
    { to: '/admin/materials', icon: FiFolder, label: 'Course Materials', roles: ['admin', 'instructor'] },
    { to: '/admin/notifications', icon: FiBell, label: 'Broadcast Notices', roles: ['admin'] },
    { to: '/admin/messages', icon: FiMail, label: 'Messages & Support', roles: ['admin'] },
    { to: '/messages', icon: FiMessageSquare, label: 'Live Chat & Groups', roles: ['admin', 'instructor'] },
    { to: '/admin/users', icon: FiUsers, label: 'Users & Roles', roles: ['admin'] }
];

const AdminShell = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/auth');
    };
    const [searchTerm, setSearchTerm] = useState('');
    const [adminSearch, setAdminSearch] = useState('');
    const [adminFilter, setAdminFilter] = useState('All');
    const [filterMenuOpen, setFilterMenuOpen] = useState(false);
    const [sidebarStats, setSidebarStats] = useState({ pendingEnrollments: 0, unreadMessages: 0 });
    const searchRef = useRef(null);

    useEffect(() => {
        api.get('/admin/stats')
            .then((res) => {
                if (res.data) {
                    setSidebarStats({
                        pendingEnrollments: Number(res.data.pendingEnrollments || 0),
                        unreadMessages: Number(res.data.unreadMessages || 0)
                    });
                }
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'f' || e.key === 'F') {
                const activeTag = document.activeElement?.tagName?.toLowerCase();
                if (activeTag !== 'input' && activeTag !== 'textarea') {
                    e.preventDefault();
                    searchRef.current?.focus();
                }
            } else if (e.key === 'Escape') {
                if (document.activeElement === searchRef.current) {
                    setSearchTerm('');
                    searchRef.current?.blur();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const allowedNav = navItems.filter((item) => !item.roles || item.roles.includes(user?.role || 'admin'));
    const filteredNav = allowedNav.filter((item) =>
        item.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filterOptions = ['All', 'Active', 'Pending', 'Draft', 'Archived'];

    return (
        <div className="vercel-admin-root">
            {/* Left Minimalist Vercel-Style Sidebar */}
            <aside className="vercel-admin-sidebar">
                {/* Search Bar with Keyboard Shortcut Badge */}
                <div
                    className="vercel-search-wrap"
                    style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        padding: '6px 10px',
                        marginBottom: '16px',
                        boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                        gap: '8px',
                        boxSizing: 'border-box'
                    }}
                >
                    <FiSearch size={14} className="vercel-search-icon" style={{ color: '#64748b', flexShrink: 0 }} />
                    <input
                        ref={searchRef}
                        type="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Find page..."
                        className="vercel-search-input"
                        style={{
                            width: '100%',
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            boxShadow: 'none',
                            borderRadius: 0,
                            padding: 0,
                            margin: 0,
                            height: 'auto',
                            minHeight: 0,
                            fontSize: '0.84rem',
                            color: '#0f172a'
                        }}
                    />
                    <kbd
                        className="vercel-search-kbd"
                        style={{
                            fontSize: '0.68rem',
                            background: '#f8fafc',
                            border: '1px solid #cbd5e1',
                            borderRadius: '4px',
                            padding: '2px 6px',
                            color: '#64748b',
                            fontWeight: 600,
                            fontFamily: 'inherit',
                            lineHeight: 1,
                            boxShadow: '0 1px 1px rgba(0, 0, 0, 0.05)',
                            flexShrink: 0
                        }}
                    >
                        F
                    </kbd>
                </div>

                {/* Primary Nav Items */}
                <nav className="vercel-nav-list" aria-label="Admin Navigation">
                    {filteredNav.map((item) => {
                        const Icon = item.icon;
                        const count =
                            item.to === '/admin/enrollments'
                                ? sidebarStats.pendingEnrollments
                                : item.to === '/admin/messages'
                                ? sidebarStats.unreadMessages
                                : 0;

                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.end}
                                className={({ isActive }) =>
                                    `vercel-nav-item${isActive ? ' vercel-nav-active' : ''}`
                                }
                            >
                                <span className="vercel-nav-icon-wrap">
                                    <Icon size={16} />
                                </span>
                                <span className="vercel-nav-label">{item.label}</span>
                                {count > 0 ? (
                                    <span
                                        style={{
                                            background: item.to === '/admin/messages' ? '#fee2e2' : '#fef3c7',
                                            color: item.to === '/admin/messages' ? '#dc2626' : '#b45309',
                                            fontSize: '0.72rem',
                                            fontWeight: 700,
                                            padding: '1px 7px',
                                            borderRadius: '9999px',
                                            border: item.to === '/admin/messages' ? '1px solid #fecaca' : '1px solid #fde68a'
                                        }}
                                    >
                                        {count}
                                    </span>
                                ) : (
                                    <FiChevronRight size={13} className="vercel-nav-arrow" />
                                )}
                            </NavLink>
                        );
                    })}
                </nav>

                {/* Bottom Utility Items */}
                <div className="vercel-sidebar-footer">
                    <Link to="/courses" className="vercel-footer-link" target="_blank" rel="noreferrer">
                        <FiExternalLink size={14} />
                        <span>Live Catalog View</span>
                    </Link>

                    <div className="vercel-user-mini">
                        {user?.profile_image ? (
                            <img
                                src={getAssetUrl(user.profile_image)}
                                alt={user?.name || 'User'}
                                style={{
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '50%',
                                    objectFit: 'cover'
                                }}
                            />
                        ) : (
                            <span className="vercel-user-avatar">
                                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                            </span>
                        )}
                        <div className="vercel-user-copy">
                            <strong>{user?.name || 'Administrator'}</strong>
                            <small>{user?.role || 'admin'}</small>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="vercel-logout-btn"
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            padding: '8px 12px',
                            borderRadius: '9999px',
                            border: '1px solid #fee2e2',
                            background: '#fef2f2',
                            color: '#dc2626',
                            fontSize: '0.84rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            marginTop: '10px',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <FiLogOut size={14} />
                        <span>Log Out</span>
                    </button>
                </div>
            </aside>

            {/* Right Main Content Area with Vercel Top Header */}
            <main className="vercel-admin-main">
                {/* Top Header Row with Status Badges and Filter Pills */}
                <header className="vercel-main-topbar">
                    <div className="vercel-title-group">
                        <h1 className="vercel-page-title">Admin Workspace</h1>
                        <span className="vercel-badge-live">Live</span>
                    </div>

                    <div className="vercel-filter-pills-row" style={{ position: 'relative' }}>
                        {/* Live Filter Dropdown */}
                        <div style={{ position: 'relative' }}>
                            <button
                                type="button"
                                className="vercel-filter-pill"
                                onClick={() => setFilterMenuOpen(o => !o)}
                            >
                                <FiFilter size={12} />
                                <span>Filter: <strong>{adminFilter}</strong></span>
                            </button>

                            {filterMenuOpen && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        top: 'calc(100% + 6px)',
                                        left: 0,
                                        zIndex: 9999,
                                        background: '#ffffff',
                                        borderRadius: '12px',
                                        border: '1px solid #e2e8f0',
                                        boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
                                        padding: '4px',
                                        minWidth: '130px'
                                    }}
                                >
                                    {filterOptions.map((opt) => (
                                        <div
                                            key={opt}
                                            onClick={() => { setAdminFilter(opt); setFilterMenuOpen(false); }}
                                            style={{
                                                padding: '6px 12px',
                                                fontSize: '0.82rem',
                                                fontWeight: adminFilter === opt ? 700 : 500,
                                                color: adminFilter === opt ? '#2563eb' : '#334155',
                                                background: adminFilter === opt ? '#eff6ff' : 'transparent',
                                                borderRadius: '8px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            {opt}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Search in Admin */}
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <FiSearch size={13} style={{ position: 'absolute', left: '10px', color: '#94a3b8' }} />
                            <input
                                type="search"
                                value={adminSearch}
                                onChange={(e) => setAdminSearch(e.target.value)}
                                placeholder="Search workspace..."
                                style={{
                                    padding: '6px 14px 6px 30px',
                                    borderRadius: '9999px',
                                    border: '1px solid #e2e8f0',
                                    fontSize: '0.82rem',
                                    outline: 'none',
                                    background: '#f8fafc',
                                    width: '180px'
                                }}
                            />
                        </div>

                        <Link to="/admin/courses" className="vercel-btn-black">
                            <FiPlus size={14} />
                            <span>Create Course</span>
                        </Link>

                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Log Out of Admin"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '7px 16px',
                                borderRadius: '9999px',
                                border: '1px solid #fee2e2',
                                background: '#fef2f2',
                                color: '#dc2626',
                                fontSize: '0.82rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            <FiLogOut size={13} />
                            <span>Log Out</span>
                        </button>
                    </div>
                </header>

                {/* Child View Canvas */}
                <div className="vercel-view-canvas">
                    <Outlet context={{ adminSearch, adminFilter }} />
                </div>
            </main>
        </div>
    );
};

export default AdminShell;
