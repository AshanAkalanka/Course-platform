import { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
    FiDownload,
    FiMenu,
    FiX,
    FiBell,
    FiLogOut,
    FiChevronRight,
    FiMessageSquare,
    FiCpu
} from 'react-icons/fi';
import { useAuth } from '../context/useAuth';
import api from '../api/axios';
import { getAssetUrl } from '../utils/media';
import DownloadAppModal from './DownloadAppModal';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Dynamically retrieve the user's actual profile photo, or fallback to initials avatar (NO hardcoded photo!)
    const getProfilePhoto = () => {
        if (user?.profile_image) {
            return getAssetUrl(user.profile_image);
        }
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=2563eb&color=ffffff&bold=true`;
    };

    const [menuOpen, setMenuOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [bellOpen, setBellOpen] = useState(false);
    const [downloadModalOpen, setDownloadModalOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    const bellRef = useRef(null);

    // Track scroll position to determine "in hero" vs "not in hero"
    const isHomePage = location.pathname === '/';
    const inHero = isHomePage && !isScrolled;

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 150) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [location.pathname]);

    // Fetch notifications while authenticated
    useEffect(() => {
        if (!user) return undefined;

        const fetchNotifications = async () => {
            try {
                const res = await api.get('/notifications');
                setNotifications(res.data);
            } catch {
                setNotifications([]);
            }
        };

        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [user]);

    // Close notifications on outside clicks
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (bellRef.current && !bellRef.current.contains(e.target)) {
                setBellOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const handleMarkRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch {
            return;
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        } catch {
            return;
        }
    };

    const handleScrollToAbout = (e) => {
        e.preventDefault();
        setMenuOpen(false);
        if (window.location.pathname !== '/') {
            navigate('/#about');
            return;
        }
        const el = document.getElementById('about');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const formatNotificationDate = (dateStr) => new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric'
    }).format(new Date(dateStr));

    return (
        <header className={`site-header ${inHero ? 'site-header-hero-style' : 'site-header-pill-style'}`}>
            <nav className={`navbar ${inHero ? 'navbar-hero-style' : 'navbar-pill-style'}`} aria-label="Main Navigation">
                <div className={`navbar-inner ${inHero ? 'navbar-inner-hero' : 'navbar-inner-pill'} fade-up`}>
                    {/* Left: Brand Logo in NAS.COM Luxury Style */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '22px', flexShrink: 0 }}>
                        <NavLink to="/" className="nav-brand-nas" onClick={() => setMenuOpen(false)}>
                            <img
                                src="/eduflow-favicon.png"
                                alt="EduFlow Logo"
                                style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'contain' }}
                            />
                            <span className="brand-text-nas">
                                EDU<span className="brand-dot-nas">.</span>FLOW
                            </span>
                        </NavLink>

                        {/* Center Primary Links: Clean direct links without dropdowns */}
                        <div className="nav-primary-clean" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <NavLink
                                to="/courses"
                                className={({ isActive }) => `nav-link-clean${isActive ? ' active' : ''}`}
                                onClick={() => setMenuOpen(false)}
                            >
                                Courses
                            </NavLink>
                            <NavLink
                                to="/university-modules"
                                className={({ isActive }) => `nav-link-clean${isActive ? ' active' : ''}`}
                                onClick={() => setMenuOpen(false)}
                            >
                                University
                            </NavLink>
                            <NavLink
                                to="/about"
                                className={({ isActive }) => `nav-link-clean${isActive ? ' active' : ''}`}
                                onClick={() => setMenuOpen(false)}
                            >
                                About
                            </NavLink>
                            <NavLink
                                to="/contact"
                                className={({ isActive }) => `nav-link-clean${isActive ? ' active' : ''}`}
                                onClick={() => setMenuOpen(false)}
                            >
                                Contact
                            </NavLink>
                        </div>
                    </div>

                    {/* Mobile Hamburger Button */}
                    <button
                        className="nav-hamburger"
                        aria-label="Toggle menu"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen(o => !o)}
                        style={{ borderRadius: '9999px', background: 'transparent', border: 'none' }}
                    >
                        {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
                    </button>

                    {/* Right Side Actions: Download App + User Actions */}
                    <div className={`nav-right-actions${menuOpen ? ' nav-right-actions-open' : ''}`}>
                        {/* Download App Trigger */}
                        <button
                            type="button"
                            className="nav-download-clean"
                            onClick={() => { setDownloadModalOpen(true); setMenuOpen(false); }}
                            title="Download App"
                            style={{
                                whiteSpace: 'nowrap',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                flexShrink: 0,
                                flexWrap: 'nowrap'
                            }}
                        >
                            <FiDownload size={14} style={{ flexShrink: 0 }} />
                            <span style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>Download App</span>
                        </button>

                        {/* Right Authentication & User Actions */}
                        {!user ? (
                            <div className="nav-auth-buttons" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <NavLink
                                    to="/login"
                                    className="nav-login-link"
                                    onClick={() => setMenuOpen(false)}
                                    style={{
                                        fontWeight: 600,
                                        fontSize: '0.86rem',
                                        textDecoration: 'none',
                                        color: '#0f172a',
                                        padding: '7px 12px'
                                    }}
                                >
                                    Log In
                                </NavLink>
                                <NavLink
                                    to="/register"
                                    className="nav-cta-nas"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    <span>Get Started</span>
                                    <span className="cta-arrow-circle">
                                        <FiChevronRight size={14} />
                                    </span>
                                </NavLink>
                            </div>
                        ) : (
                            <div className="nav-user-actions-clean" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                {/* Notification Bell */}
                                <div className="notif-bell-wrap" ref={bellRef} style={{ position: 'relative' }}>
                                    <button
                                        type="button"
                                        className="notif-bell-clean"
                                        onClick={() => setBellOpen(b => !b)}
                                        aria-label="Notifications"
                                        title="Notifications"
                                        style={{ position: 'relative', background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    >
                                        <FiBell size={18} color="#475569" />
                                        {unreadCount > 0 && (
                                            <span className="notif-unread-badge" style={{
                                                position: 'absolute',
                                                top: '-2px',
                                                right: '-2px',
                                                background: '#ef4444',
                                                color: '#ffffff',
                                                fontSize: '0.65rem',
                                                fontWeight: 800,
                                                minWidth: '16px',
                                                height: '16px',
                                                borderRadius: '50%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                padding: '2px'
                                            }}>
                                                {unreadCount}
                                            </span>
                                        )}
                                    </button>

                                    {/* Notifications Dropdown Flyout */}
                                    {bellOpen && (
                                        <div className="notif-flyout-menu fade-up" style={{
                                            position: 'absolute',
                                            top: 'calc(100% + 12px)',
                                            right: 0,
                                            width: '320px',
                                            background: '#ffffff',
                                            borderRadius: '12px',
                                            boxShadow: '0 12px 36px rgba(0,0,0,0.15)',
                                            border: '1px solid #e2e8f0',
                                            zIndex: 99999,
                                            overflow: 'hidden'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #e2e8f0' }}>
                                                <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>Notifications</strong>
                                                {unreadCount > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={handleMarkAllRead}
                                                        style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 600 }}
                                                    >
                                                        Mark all as read
                                                    </button>
                                                )}
                                            </div>
                                            <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                                                {notifications.length === 0 ? (
                                                    <div style={{ padding: '24px 16px', textAlign: 'center', color: '#94a3b8', fontSize: '0.84rem' }}>
                                                        No notifications right now
                                                    </div>
                                                ) : (
                                                    notifications.map((n) => (
                                                        <div
                                                            key={n.id}
                                                            onClick={() => {
                                                                if (!n.is_read) handleMarkRead(n.id);
                                                                setBellOpen(false);
                                                                if (n.title?.includes('Support Reply') || n.title?.includes('Message')) {
                                                                    navigate('/messages');
                                                                } else if (n.title?.includes('Module')) {
                                                                    navigate('/university-modules');
                                                                }
                                                            }}
                                                            style={{
                                                                padding: '10px 16px',
                                                                borderBottom: '1px solid #f1f5f9',
                                                                background: n.is_read ? '#ffffff' : '#f0fdf4',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            <div style={{ fontSize: '0.84rem', fontWeight: n.is_read ? 500 : 700, color: '#0f172a' }}>
                                                                {n.title}
                                                            </div>
                                                            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                                                                {n.message}
                                                            </div>
                                                            <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '4px' }}>
                                                                {formatNotificationDate(n.created_at)}
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Live Community & Direct Messages Icon */}
                                <NavLink
                                    to="/messages"
                                    className="nav-messages-btn"
                                    onClick={() => setMenuOpen(false)}
                                    aria-label="Messages"
                                    title="Messages & Study Groups"
                                    style={{
                                        position: 'relative',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#475569',
                                        textDecoration: 'none',
                                        padding: '4px'
                                    }}
                                >
                                    <FiMessageSquare size={18} />
                                </NavLink>

                                {/* Dynamic User Profile Picture (Real User Photo or Initials Avatar, NO hardcoded photo!) */}
                                <NavLink
                                    to="/profile"
                                    className="nav-avatar-round-link"
                                    onClick={() => setMenuOpen(false)}
                                    aria-label="Profile"
                                    title={`Profile: ${user?.name || 'User'}`}
                                >
                                    <img
                                        src={getProfilePhoto()}
                                        alt={user?.name || 'User profile'}
                                        className="nav-profile-avatar-img"
                                        style={{
                                            width: '36px',
                                            height: '36px',
                                            borderRadius: '50%',
                                            objectFit: 'cover',
                                            border: '2px solid #ffffff',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                            display: 'block'
                                        }}
                                        onError={(e) => {
                                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=2563eb&color=ffffff&bold=true`;
                                        }}
                                    />
                                </NavLink>

                                {/* Action Pill CTA (Blue Pill Button) */}
                                {(user.role === 'admin' || user.role === 'instructor') ? (
                                    <NavLink to="/admin" className="nav-cta-nas" onClick={() => setMenuOpen(false)}>
                                        <span>{user.role === 'admin' ? 'Dashboard' : 'Instructor Portal'}</span>
                                        <span className="cta-arrow-circle">
                                            <FiChevronRight size={14} />
                                        </span>
                                    </NavLink>
                                ) : (
                                    <NavLink to="/my-learning" className="nav-cta-nas" onClick={() => setMenuOpen(false)}>
                                        <span>My Learning</span>
                                        <span className="cta-arrow-circle">
                                            <FiChevronRight size={14} />
                                        </span>
                                    </NavLink>
                                )}

                                {/* Logout Button */}
                                <button
                                    type="button"
                                    className="nav-logout-btn"
                                    onClick={() => { logout(); navigate('/'); setMenuOpen(false); }}
                                    aria-label="Logout"
                                    title="Logout"
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        background: inHero ? 'rgba(255, 255, 255, 0.16)' : '#fef2f2',
                                        color: inHero ? '#ffffff' : '#dc2626',
                                        border: inHero ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid #fecaca',
                                        borderRadius: '9999px',
                                        padding: '7px 14px',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    <FiLogOut size={13} />
                                    <span>Logout</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            <DownloadAppModal open={downloadModalOpen} isOpen={downloadModalOpen} onClose={() => setDownloadModalOpen(false)} />
        </header>
    );
};

export default Navbar;
