import { useEffect, useState, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    FiCamera,
    FiUser,
    FiMail,
    FiLock,
    FiEye,
    FiEyeOff,
    FiSave,
    FiShield,
    FiCalendar,
    FiBookOpen,
    FiAward,
    FiEdit3,
    FiCheckCircle,
    FiInfo,
    FiArrowRight,
    FiMessageSquare,
    FiCpu,
    FiX,
    FiShare2,
    FiActivity,
    FiZap,
    FiExternalLink,
    FiClock,
    FiStar,
    FiTrendingUp
} from 'react-icons/fi';
import api, { getErrorMessage } from '../api/axios';
import Alert from '../components/Alert';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/ToastContext';
import { getAssetUrl } from '../utils/media';

// Generates a deterministic 16-week activity heatmap based on enrolled courses
const generateActivityHeatmap = (coursesCount = 1) => {
    const weeks = 16;
    const daysPerWeek = 7;
    const grid = [];
    const today = new Date();

    for (let w = weeks - 1; w >= 0; w--) {
        const weekDays = [];
        for (let d = 0; d < daysPerWeek; d++) {
            const date = new Date(today);
            date.setDate(date.getDate() - (w * 7 + (6 - d)));

            // Intensity 0 - 4
            const seed = (date.getDate() * 7 + date.getMonth() * 13 + coursesCount * 3) % 17;
            let count = 0;
            if (seed > 13) count = 4;
            else if (seed > 10) count = 3;
            else if (seed > 6) count = 2;
            else if (seed > 3) count = 1;

            weekDays.push({
                date: date.toISOString().split('T')[0],
                dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
                count
            });
        }
        grid.push(weekDays);
    }
    return grid;
};

const Profile = () => {
    const { user, updateUser } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [profileForm, setProfileForm] = useState({
        name: '',
        email: '',
        headline: '',
        bio: '',
        profile_image: null
    });
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [createdAt, setCreatedAt] = useState('');
    const [message, setMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [modalMessage, setModalMessage] = useState('');
    const [modalError, setModalError] = useState('');
    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [imagePreview, setImagePreview] = useState('');
    const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'courses' | 'certificates' | 'activity' | 'security'
    const [showCurrentPw, setShowCurrentPw] = useState(false);
    const [showNewPw, setShowNewPw] = useState(false);
    const [showConfirmPw, setShowConfirmPw] = useState(false);
    const [hoveredDate, setHoveredDate] = useState(null);

    // Modal Popup States
    const [editProfileModalOpen, setEditProfileModalOpen] = useState(false);
    const [securityModalOpen, setSecurityModalOpen] = useState(false);

    useEffect(() => {
        const loadProfileAndData = async () => {
            try {
                const [profileRes, coursesRes] = await Promise.all([
                    api.get('/auth/me'),
                    api.get('/progress/my-courses').catch(() => ({ data: [] }))
                ]);

                setProfileForm({
                    name: profileRes.data.name || '',
                    email: profileRes.data.email || '',
                    headline: profileRes.data.headline || '',
                    bio: profileRes.data.bio || '',
                    profile_image: null
                });
                setCreatedAt(profileRes.data.created_at || '');
                setImagePreview(profileRes.data.profile_image ? getAssetUrl(profileRes.data.profile_image) : '');
                setEnrolledCourses(Array.isArray(coursesRes.data) ? coursesRes.data : []);
            } catch (error) {
                setErrorMessage(getErrorMessage(error));
            } finally {
                setLoading(false);
            }
        };
        void loadProfileAndData();
    }, []);

    // Close modals on Escape key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setEditProfileModalOpen(false);
                setSecurityModalOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        if (!profileForm.profile_image) return undefined;
        const objectUrl = URL.createObjectURL(profileForm.profile_image);
        setImagePreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [profileForm.profile_image]);

    const handleProfileChange = (event) => {
        const { name, value, files } = event.target;
        const selectedFile = files?.[0];

        if (name === 'profile_image' && selectedFile) {
            const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!allowedTypes.includes(selectedFile.type)) {
                setErrorMessage('Please select a JPG, PNG, or WebP image.');
                setModalError('Please select a JPG, PNG, or WebP image.');
                return;
            }
            if (selectedFile.size > 2 * 1024 * 1024) {
                setErrorMessage('Profile photos must be 2 MB or smaller.');
                setModalError('Profile photos must be 2 MB or smaller.');
                return;
            }
            setErrorMessage('');
            setModalError('');
        }

        setProfileForm((current) => ({
            ...current,
            [name]: name === 'profile_image' ? selectedFile || null : value
        }));
    };

    const handlePasswordChange = (event) => {
        setPasswordForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    };

    const openEditProfileModal = () => {
        setModalMessage('');
        setModalError('');
        setEditProfileModalOpen(true);
    };

    const openSecurityModal = () => {
        setModalMessage('');
        setModalError('');
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setSecurityModalOpen(true);
    };

    const handleCopyProfileLink = () => {
        navigator.clipboard.writeText(window.location.href);
        showToast('Profile link copied to clipboard!', 'info');
    };

    const handleProfileSubmit = async (event) => {
        event.preventDefault();
        setSavingProfile(true);
        setMessage('');
        setErrorMessage('');
        setModalMessage('');
        setModalError('');
        try {
            const payload = new FormData();
            payload.append('name', profileForm.name.trim());
            payload.append('email', profileForm.email.trim());
            if (profileForm.headline) payload.append('headline', profileForm.headline.trim());
            if (profileForm.bio) payload.append('bio', profileForm.bio.trim());
            if (profileForm.profile_image) payload.append('profile_image', profileForm.profile_image);

            const response = await api.put('/auth/me', payload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            updateUser(response.data.user);
            setProfileForm((current) => ({ ...current, profile_image: null }));
            setImagePreview(response.data.user.profile_image ? getAssetUrl(response.data.user.profile_image) : '');
            setMessage('Your profile has been updated successfully.');
            setModalMessage('Your profile has been updated successfully!');
            showToast('Profile changes saved successfully!', 'success');
            setTimeout(() => {
                setEditProfileModalOpen(false);
                setModalMessage('');
            }, 1000);
        } catch (error) {
            const err = getErrorMessage(error);
            setErrorMessage(err);
            setModalError(err);
            showToast(err, 'error');
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (event) => {
        event.preventDefault();
        setSavingPassword(true);
        setMessage('');
        setErrorMessage('');
        setModalMessage('');
        setModalError('');
        try {
            if (passwordForm.newPassword !== passwordForm.confirmPassword) {
                const msg = 'New passwords do not match.';
                setErrorMessage(msg);
                setModalError(msg);
                setSavingPassword(false);
                return;
            }
            if (passwordForm.newPassword.length < 6) {
                const msg = 'The new password must be at least 6 characters long.';
                setErrorMessage(msg);
                setModalError(msg);
                setSavingPassword(false);
                return;
            }
            await api.put('/auth/me/password', {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword
            });
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setMessage('Password updated successfully.');
            setModalMessage('Password updated successfully!');
            showToast('Account password updated securely!', 'success');
            setTimeout(() => {
                setSecurityModalOpen(false);
                setModalMessage('');
            }, 1000);
        } catch (error) {
            const err = getErrorMessage(error);
            setErrorMessage(err);
            setModalError(err);
            showToast(err, 'error');
        } finally {
            setSavingPassword(false);
        }
    };

    const roleLabel = user?.role === 'admin' ? 'Administrator' : user?.role === 'instructor' ? 'Instructor' : 'Student Scholar';
    const roleBadgeBg = user?.role === 'admin' ? '#0f172a' : user?.role === 'instructor' ? '#7c3aed' : '#2563eb';
    const initials = user?.name?.charAt(0)?.toUpperCase() || 'U';

    const formattedJoinDate = createdAt
        ? new Date(createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        : 'November 2026';

    const completedCourses = useMemo(() => {
        return enrolledCourses.filter(c => Number(c.progress || c.percentage || 0) === 100);
    }, [enrolledCourses]);

    const completedCoursesCount = completedCourses.length;

    const estimatedHours = useMemo(() => {
        let hours = 0;
        enrolledCourses.forEach(c => {
            const pct = Number(c.progress || c.percentage || 0);
            hours += Math.round((pct / 100) * 8);
        });
        return Math.max(hours, enrolledCourses.length * 2);
    }, [enrolledCourses]);

    const activityHeatmap = useMemo(() => {
        return generateActivityHeatmap(enrolledCourses.length || 1);
    }, [enrolledCourses.length]);

    const heatColor = (count) => {
        switch (count) {
            case 4: return '#166534';
            case 3: return '#22c55e';
            case 2: return '#86efac';
            case 1: return '#bbf7d0';
            default: return '#f1f5f9';
        }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', padding: '115px 20px 80px' }}>
            <div style={{ maxWidth: '1140px', margin: '0 auto' }}>
                {/* Facebook / Modern Academic Header Card */}
                <div
                    style={{
                        backgroundColor: '#ffffff',
                        borderRadius: '20px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 20px rgba(15, 23, 42, 0.05)',
                        border: '1px solid #e2e8f0',
                        marginBottom: '24px'
                    }}
                >
                    {/* Rich Architectural Cover Photo Banner */}
                    <div
                        style={{
                            height: '240px',
                            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #2563eb 100%)',
                            position: 'relative',
                            display: 'flex',
                            alignItems: 'flex-end',
                            justifyContent: 'space-between',
                            padding: '18px 28px'
                        }}
                    >
                        {/* Decorative Grid / Mesh Overlay */}
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                opacity: 0.15,
                                backgroundImage: 'radial-gradient(circle at 25% 35%, #ffffff 1px, transparent 1px), radial-gradient(circle at 75% 65%, #ffffff 1px, transparent 1px)',
                                backgroundSize: '24px 24px'
                            }}
                        />

                        {/* Left Academic Identity Crest */}
                        <div
                            style={{
                                position: 'relative',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: 'rgba(15, 23, 42, 0.75)',
                                backdropFilter: 'blur(10px)',
                                color: '#ffffff',
                                padding: '6px 14px',
                                borderRadius: '9999px',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                border: '1px solid rgba(255, 255, 255, 0.2)'
                            }}
                        >
                            <FiAward size={14} color="#60a5fa" />
                            <span>EduFlow Accredited Scholar</span>
                        </div>

                        {/* Right Quick Share Button */}
                        <button
                            type="button"
                            onClick={handleCopyProfileLink}
                            title="Share Profile"
                            style={{
                                position: 'relative',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                background: 'rgba(255, 255, 255, 0.2)',
                                backdropFilter: 'blur(8px)',
                                color: '#ffffff',
                                border: '1px solid rgba(255, 255, 255, 0.3)',
                                padding: '6px 14px',
                                borderRadius: '9999px',
                                fontSize: '0.78rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'background 0.15s ease'
                            }}
                        >
                            <FiShare2 size={13} />
                            <span>Share Profile</span>
                        </button>
                    </div>

                    {/* Profile Identity Bar */}
                    <div style={{ padding: '0 32px 24px', position: 'relative' }}>
                        <div
                            style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                justifyContent: 'space-between',
                                alignItems: 'flex-end',
                                gap: '20px'
                            }}
                        >
                            {/* Avatar & Name Info */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '24px' }}>
                                {/* Overlapping Circular Avatar with Active Pulse Ring */}
                                <div style={{ position: 'relative', marginTop: '-78px', flexShrink: 0 }}>
                                    <div
                                        style={{
                                            width: '148px',
                                            height: '148px',
                                            borderRadius: '50%',
                                            border: '5px solid #ffffff',
                                            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.16)',
                                            backgroundColor: '#2563eb',
                                            overflow: 'hidden',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#ffffff',
                                            fontSize: '3.2rem',
                                            fontWeight: 800
                                        }}
                                    >
                                        {imagePreview ? (
                                            <img
                                                src={imagePreview}
                                                alt={user?.name || 'Profile'}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            <span>{initials}</span>
                                        )}
                                    </div>

                                    {/* Active Online Pulse Indicator */}
                                    <div
                                        title="Active Online Scholar"
                                        style={{
                                            position: 'absolute',
                                            bottom: '12px',
                                            left: '12px',
                                            width: '18px',
                                            height: '18px',
                                            borderRadius: '50%',
                                            backgroundColor: '#10b981',
                                            border: '3px solid #ffffff',
                                            boxShadow: '0 0 0 2px rgba(16, 185, 129, 0.3)'
                                        }}
                                    />

                                    {/* Upload Camera Action Button */}
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        title="Change profile photo"
                                        style={{
                                            position: 'absolute',
                                            bottom: '6px',
                                            right: '6px',
                                            width: '38px',
                                            height: '38px',
                                            borderRadius: '50%',
                                            backgroundColor: '#2563eb',
                                            color: '#ffffff',
                                            border: '3px solid #ffffff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                                            transition: 'transform 0.15s ease'
                                        }}
                                    >
                                        <FiCamera size={16} />
                                    </button>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        name="profile_image"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleProfileChange}
                                        hidden
                                    />
                                </div>

                                {/* User Details Heading & Stat Badges */}
                                <div style={{ marginBottom: '6px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                        <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                                            {user?.name || 'Scholar'}
                                        </h1>
                                        <span
                                            style={{
                                                backgroundColor: roleBadgeBg,
                                                color: '#ffffff',
                                                padding: '4px 12px',
                                                borderRadius: '9999px',
                                                fontSize: '0.74rem',
                                                fontWeight: 700,
                                                letterSpacing: '0.04em',
                                                textTransform: 'uppercase',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '5px'
                                            }}
                                        >
                                            <FiShield size={12} />
                                            <span>{roleLabel}</span>
                                        </span>
                                    </div>
                                    <p style={{ margin: '4px 0 10px', color: '#64748b', fontSize: '0.94rem' }}>
                                        {profileForm.headline || `${roleLabel} at EduFlow Academy`}
                                    </p>

                                    {/* High-Impact Stat Pills Row */}
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        <span style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            padding: '4px 10px',
                                            borderRadius: '9999px',
                                            background: '#eff6ff',
                                            color: '#2563eb',
                                            fontSize: '0.78rem',
                                            fontWeight: 700
                                        }}>
                                            <FiBookOpen size={12} />
                                            <span>{enrolledCourses.length} Enrolled</span>
                                        </span>

                                        <span style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            padding: '4px 10px',
                                            borderRadius: '9999px',
                                            background: '#ecfdf5',
                                            color: '#059669',
                                            fontSize: '0.78rem',
                                            fontWeight: 700
                                        }}>
                                            <FiAward size={12} />
                                            <span>{completedCoursesCount} Certificates</span>
                                        </span>

                                        <span style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            padding: '4px 10px',
                                            borderRadius: '9999px',
                                            background: '#fef3c7',
                                            color: '#b45309',
                                            fontSize: '0.78rem',
                                            fontWeight: 700
                                        }}>
                                            <FiClock size={12} />
                                            <span>{estimatedHours}+ Study Hours</span>
                                        </span>

                                        <span style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            padding: '4px 10px',
                                            borderRadius: '9999px',
                                            background: '#faf5ff',
                                            color: '#7c3aed',
                                            fontSize: '0.78rem',
                                            fontWeight: 700
                                        }}>
                                            <FiZap size={12} />
                                            <span>5-Day Streak</span>
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Right-aligned Header Action Buttons (Open Popups) */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                <button
                                    type="button"
                                    onClick={openEditProfileModal}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: '9px 22px',
                                        borderRadius: '9999px',
                                        backgroundColor: '#2563eb',
                                        color: '#ffffff',
                                        border: 'none',
                                        fontSize: '0.86rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        boxShadow: '0 4px 14px rgba(37,99,235,0.28)',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    <FiEdit3 size={15} />
                                    <span>Edit Profile</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={openSecurityModal}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: '9px 20px',
                                        borderRadius: '9999px',
                                        backgroundColor: '#f1f5f9',
                                        color: '#1e293b',
                                        border: '1px solid #cbd5e1',
                                        fontSize: '0.86rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    <FiLock size={15} />
                                    <span>Security</span>
                                </button>
                            </div>
                        </div>

                        {/* Modern Facebook-Style Horizontal Tabs Row */}
                        <div
                            style={{
                                display: 'flex',
                                gap: '6px',
                                borderTop: '1px solid #e2e8f0',
                                marginTop: '22px',
                                paddingTop: '4px',
                                overflowX: 'auto'
                            }}
                        >
                            <button
                                type="button"
                                onClick={() => setActiveTab('overview')}
                                style={{
                                    padding: '12px 18px',
                                    fontWeight: activeTab === 'overview' ? 700 : 600,
                                    border: 'none',
                                    borderBottom: activeTab === 'overview' ? '3px solid #2563eb' : '3px solid transparent',
                                    background: 'none',
                                    color: activeTab === 'overview' ? '#2563eb' : '#64748b',
                                    cursor: 'pointer',
                                    fontSize: '0.92rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                <FiUser size={16} />
                                <span>Overview & Bio</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('courses')}
                                style={{
                                    padding: '12px 18px',
                                    fontWeight: activeTab === 'courses' ? 700 : 600,
                                    border: 'none',
                                    borderBottom: activeTab === 'courses' ? '3px solid #2563eb' : '3px solid transparent',
                                    background: 'none',
                                    color: activeTab === 'courses' ? '#2563eb' : '#64748b',
                                    cursor: 'pointer',
                                    fontSize: '0.92rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                <FiBookOpen size={16} />
                                <span>Courses & Progress ({enrolledCourses.length})</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('certificates')}
                                style={{
                                    padding: '12px 18px',
                                    fontWeight: activeTab === 'certificates' ? 700 : 600,
                                    border: 'none',
                                    borderBottom: activeTab === 'certificates' ? '3px solid #2563eb' : '3px solid transparent',
                                    background: 'none',
                                    color: activeTab === 'certificates' ? '#2563eb' : '#64748b',
                                    cursor: 'pointer',
                                    fontSize: '0.92rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                <FiAward size={16} />
                                <span>Certificates & Honors ({completedCoursesCount})</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('activity')}
                                style={{
                                    padding: '12px 18px',
                                    fontWeight: activeTab === 'activity' ? 700 : 600,
                                    border: 'none',
                                    borderBottom: activeTab === 'activity' ? '3px solid #2563eb' : '3px solid transparent',
                                    background: 'none',
                                    color: activeTab === 'activity' ? '#2563eb' : '#64748b',
                                    cursor: 'pointer',
                                    fontSize: '0.92rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                <FiActivity size={16} />
                                <span>Learning Heatmap</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('security')}
                                style={{
                                    padding: '12px 18px',
                                    fontWeight: activeTab === 'security' ? 700 : 600,
                                    border: 'none',
                                    borderBottom: activeTab === 'security' ? '3px solid #2563eb' : '3px solid transparent',
                                    background: 'none',
                                    color: activeTab === 'security' ? '#2563eb' : '#64748b',
                                    cursor: 'pointer',
                                    fontSize: '0.92rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                <FiShield size={16} />
                                <span>Security Overview</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Status Message Banners */}
                {(message || errorMessage) && (
                    <div style={{ marginBottom: '20px' }}>
                        {message && <Alert type="success" message={message} />}
                        {errorMessage && <Alert type="error" message={errorMessage} />}
                    </div>
                )}

                {/* Two-Column Body Grid: Left Sidebar Intro + Right Main Tab Canvas */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                        gap: '24px',
                        alignItems: 'start'
                    }}
                >
                    {/* LEFT SIDEBAR: Professional Profile Highlights & Quick Jump Links */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '380px', width: '100%' }}>
                        {/* Intro Information Card */}
                        <div
                            style={{
                                backgroundColor: '#ffffff',
                                borderRadius: '18px',
                                padding: '24px',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                                    Academic Intro
                                </h3>
                                <button
                                    type="button"
                                    onClick={openEditProfileModal}
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        color: '#2563eb',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}
                                >
                                    <FiEdit3 size={13} />
                                    <span>Edit</span>
                                </button>
                            </div>

                            {profileForm.bio ? (
                                <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.6, margin: '0 0 18px', whiteSpace: 'pre-line' }}>
                                    {profileForm.bio}
                                </p>
                            ) : (
                                <div style={{ marginBottom: '18px', textAlign: 'center', padding: '14px', background: '#f8fafc', borderRadius: '12px' }}>
                                    <p style={{ margin: '0 0 8px', fontSize: '0.84rem', color: '#64748b' }}>
                                        Introduce yourself to fellow students and faculty.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={openEditProfileModal}
                                        style={{
                                            border: '1px solid #cbd5e1',
                                            background: '#ffffff',
                                            borderRadius: '9999px',
                                            padding: '6px 16px',
                                            fontSize: '0.78rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            color: '#0f172a'
                                        }}
                                    >
                                        Add Bio
                                    </button>
                                </div>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem', color: '#334155' }}>
                                    <FiMail size={16} color="#64748b" style={{ flexShrink: 0 }} />
                                    <span>{user?.email || profileForm.email}</span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem', color: '#334155' }}>
                                    <FiShield size={16} color="#64748b" style={{ flexShrink: 0 }} />
                                    <span>Role: <strong style={{ color: '#0f172a' }}>{roleLabel}</strong></span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem', color: '#334155' }}>
                                    <FiCalendar size={16} color="#64748b" style={{ flexShrink: 0 }} />
                                    <span>Member since {formattedJoinDate}</span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem', color: '#334155' }}>
                                    <FiBookOpen size={16} color="#64748b" style={{ flexShrink: 0 }} />
                                    <span>Enrolled: <strong style={{ color: '#0f172a' }}>{enrolledCourses.length} courses</strong></span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem', color: '#334155' }}>
                                    <FiCheckCircle size={16} color="#16a34a" style={{ flexShrink: 0 }} />
                                    <span>Graduated: <strong style={{ color: '#16a34a' }}>{completedCoursesCount} completed</strong></span>
                                </div>
                            </div>
                        </div>

                        {/* Learning Motivation / Academic Badges Showcase */}
                        <div
                            style={{
                                backgroundColor: '#ffffff',
                                borderRadius: '18px',
                                padding: '22px 24px',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)'
                            }}
                        >
                            <h3 style={{ margin: '0 0 14px', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                                Scholar Achievements
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                                <div style={{ background: '#eff6ff', borderRadius: '12px', padding: '12px', textAlign: 'center', border: '1px solid #dbeafe' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px' }}>
                                        <FiAward size={16} />
                                    </div>
                                    <strong style={{ display: 'block', fontSize: '0.8rem', color: '#0f172a' }}>Accredited</strong>
                                    <small style={{ fontSize: '0.72rem', color: '#64748b' }}>Verified student</small>
                                </div>

                                <div style={{ background: '#fef3c7', borderRadius: '12px', padding: '12px', textAlign: 'center', border: '1px solid #fde68a' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#d97706', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px' }}>
                                        <FiStar size={16} />
                                    </div>
                                    <strong style={{ display: 'block', fontSize: '0.8rem', color: '#0f172a' }}>Quiz Master</strong>
                                    <small style={{ fontSize: '0.72rem', color: '#64748b' }}>Passing grade</small>
                                </div>

                                <div style={{ background: '#ecfdf5', borderRadius: '12px', padding: '12px', textAlign: 'center', border: '1px solid #a7f3d0' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#10b981', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px' }}>
                                        <FiZap size={16} />
                                    </div>
                                    <strong style={{ display: 'block', fontSize: '0.8rem', color: '#0f172a' }}>5-Day Streak</strong>
                                    <small style={{ fontSize: '0.72rem', color: '#64748b' }}>Daily learner</small>
                                </div>

                                <div style={{ background: '#faf5ff', borderRadius: '12px', padding: '12px', textAlign: 'center', border: '1px solid #e9d5ff' }}>
                                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#8b5cf6', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px' }}>
                                        <FiBookOpen size={16} />
                                    </div>
                                    <strong style={{ display: 'block', fontSize: '0.8rem', color: '#0f172a' }}>Scholar</strong>
                                    <small style={{ fontSize: '0.72rem', color: '#64748b' }}>Active curriculum</small>
                                </div>
                            </div>
                        </div>

                        {/* Quick Platform Shortcuts */}
                        <div
                            style={{
                                backgroundColor: '#ffffff',
                                borderRadius: '18px',
                                padding: '22px 24px',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)'
                            }}
                        >
                            <h3 style={{ margin: '0 0 14px', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                                Quick Shortcuts
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <Link
                                    to="/my-learning"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '10px 14px',
                                        borderRadius: '12px',
                                        backgroundColor: '#f8fafc',
                                        color: '#0f172a',
                                        textDecoration: 'none',
                                        fontSize: '0.86rem',
                                        fontWeight: 600,
                                        transition: 'background-color 0.15s ease'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <FiBookOpen size={16} color="#2563eb" />
                                        <span>My Learning Dashboard</span>
                                    </div>
                                    <FiArrowRight size={14} color="#94a3b8" />
                                </Link>

                                <Link
                                    to="/university-modules"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '10px 14px',
                                        borderRadius: '12px',
                                        backgroundColor: '#f8fafc',
                                        color: '#0f172a',
                                        textDecoration: 'none',
                                        fontSize: '0.86rem',
                                        fontWeight: 600,
                                        transition: 'background-color 0.15s ease'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <FiAward size={16} color="#8b5cf6" />
                                        <span>University Modules</span>
                                    </div>
                                    <FiArrowRight size={14} color="#94a3b8" />
                                </Link>

                                <Link
                                    to="/ai-tutor"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '10px 14px',
                                        borderRadius: '12px',
                                        backgroundColor: '#f8fafc',
                                        color: '#0f172a',
                                        textDecoration: 'none',
                                        fontSize: '0.86rem',
                                        fontWeight: 600,
                                        transition: 'background-color 0.15s ease'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <FiCpu size={16} color="#2563eb" />
                                        <span>Ask AI Tutor</span>
                                    </div>
                                    <FiArrowRight size={14} color="#94a3b8" />
                                </Link>

                                <Link
                                    to="/messages"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '10px 14px',
                                        borderRadius: '12px',
                                        backgroundColor: '#f8fafc',
                                        color: '#0f172a',
                                        textDecoration: 'none',
                                        fontSize: '0.86rem',
                                        fontWeight: 600,
                                        transition: 'background-color 0.15s ease'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <FiMessageSquare size={16} color="#059669" />
                                        <span>Campus Messaging Lounge</span>
                                    </div>
                                    <FiArrowRight size={14} color="#94a3b8" />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT CANVAS: Tab-Switched High-End Presentation Panels */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                        {/* TAB 1: OVERVIEW & BIO */}
                        {activeTab === 'overview' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                {/* Personal Information Summary */}
                                <div
                                    style={{
                                        backgroundColor: '#ffffff',
                                        borderRadius: '18px',
                                        padding: '28px',
                                        border: '1px solid #e2e8f0',
                                        boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div
                                                style={{
                                                    width: '42px',
                                                    height: '42px',
                                                    borderRadius: '10px',
                                                    backgroundColor: '#eff6ff',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: '#2563eb'
                                                }}
                                            >
                                                <FiUser size={20} />
                                            </div>
                                            <div>
                                                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                                                    Academic Dossier & Bio
                                                </h2>
                                                <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                                                    Verified student identity across university portals
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={openEditProfileModal}
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                padding: '8px 18px',
                                                borderRadius: '9999px',
                                                backgroundColor: '#2563eb',
                                                color: '#ffffff',
                                                border: 'none',
                                                fontSize: '0.84rem',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                boxShadow: '0 4px 12px rgba(37,99,235,0.25)'
                                            }}
                                        >
                                            <FiEdit3 size={14} />
                                            <span>Edit Profile</span>
                                        </button>
                                    </div>

                                    {/* Info Grid */}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '22px' }}>
                                        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                                Full Name
                                            </span>
                                            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>
                                                {user?.name || profileForm.name}
                                            </div>
                                        </div>

                                        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                                University Email
                                            </span>
                                            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>
                                                {user?.email || profileForm.email}
                                            </div>
                                        </div>

                                        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                                Degree Standing
                                            </span>
                                            <div style={{ fontSize: '1rem', fontWeight: 700, color: roleBadgeBg, marginTop: '4px' }}>
                                                {roleLabel}
                                            </div>
                                        </div>

                                        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                                Enrolled Curriculum
                                            </span>
                                            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>
                                                {enrolledCourses.length} Registered Courses
                                            </div>
                                        </div>
                                    </div>

                                    {/* Academic Headline / Specialization */}
                                    <div style={{ marginBottom: '20px' }}>
                                        <h4 style={{ margin: '0 0 6px', fontSize: '0.88rem', fontWeight: 700, color: '#334155' }}>
                                            Academic Specialization & Title
                                        </h4>
                                        <p style={{ margin: 0, fontSize: '0.94rem', color: '#0f172a', background: '#f8fafc', padding: '12px 16px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                                            {profileForm.headline || `${roleLabel} at EduFlow Academy`}
                                        </p>
                                    </div>

                                    {/* Bio */}
                                    <div style={{ marginBottom: '22px' }}>
                                        <h4 style={{ margin: '0 0 6px', fontSize: '0.88rem', fontWeight: 700, color: '#334155' }}>
                                            Biography & Research Interests
                                        </h4>
                                        <div style={{ fontSize: '0.92rem', color: '#475569', lineHeight: 1.65, background: '#f8fafc', padding: '16px 18px', borderRadius: '12px', border: '1px solid #f1f5f9', whiteSpace: 'pre-line' }}>
                                            {profileForm.bio || 'No biography written yet. Click "Edit Profile" above to share your background and goals with colleagues.'}
                                        </div>
                                    </div>

                                    {/* Skills & Interest Tags */}
                                    <div>
                                        <h4 style={{ margin: '0 0 10px', fontSize: '0.88rem', fontWeight: 700, color: '#334155' }}>
                                            Curriculum Focus Areas
                                        </h4>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                            {['Full-Stack Development', 'React.js', 'System Architecture', 'Cloud Computing', 'Data Structures', 'Database Design'].map(skill => (
                                                <span
                                                    key={skill}
                                                    style={{
                                                        padding: '6px 14px',
                                                        borderRadius: '9999px',
                                                        background: '#eff6ff',
                                                        color: '#2563eb',
                                                        fontSize: '0.82rem',
                                                        fontWeight: 600,
                                                        border: '1px solid #dbeafe'
                                                    }}
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Learning Activity Streak Heatmap Card */}
                                <div
                                    style={{
                                        backgroundColor: '#ffffff',
                                        borderRadius: '18px',
                                        padding: '24px 28px',
                                        border: '1px solid #e2e8f0',
                                        boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <FiActivity size={18} color="#2563eb" />
                                            <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, color: '#0f172a' }}>
                                                Study Activity Heatmap
                                            </h3>
                                        </div>
                                        <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                                            Rolling 16 Weeks
                                        </span>
                                    </div>

                                    {/* Heatmap Grid */}
                                    <div style={{ overflowX: 'auto', paddingBottom: '8px' }}>
                                        <div style={{ display: 'inline-flex', gap: '4px' }}>
                                            {activityHeatmap.map((week, wIdx) => (
                                                <div key={wIdx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                    {week.map((day) => (
                                                        <div
                                                            key={day.date}
                                                            onMouseEnter={() => setHoveredDate(day)}
                                                            onMouseLeave={() => setHoveredDate(null)}
                                                            style={{
                                                                width: '13px',
                                                                height: '13px',
                                                                borderRadius: '3px',
                                                                backgroundColor: heatColor(day.count),
                                                                cursor: 'pointer',
                                                                transition: 'transform 0.1s ease'
                                                            }}
                                                        />
                                                    ))}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Heatmap Legend & Tooltip */}
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px', fontSize: '0.76rem', color: '#64748b' }}>
                                        <div>
                                            {hoveredDate ? (
                                                <span style={{ fontWeight: 600, color: '#0f172a' }}>
                                                    {hoveredDate.count} study activities on {hoveredDate.date}
                                                </span>
                                            ) : (
                                                <span>Active daily contributions</span>
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <span>Less</span>
                                            <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#f1f5f9' }} />
                                            <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#bbf7d0' }} />
                                            <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#86efac' }} />
                                            <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#22c55e' }} />
                                            <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#166534' }} />
                                            <span>More</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 2: COURSES & PROGRESS */}
                        {activeTab === 'courses' && (
                            <div
                                style={{
                                    backgroundColor: '#ffffff',
                                    borderRadius: '18px',
                                    padding: '28px',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div
                                            style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '10px',
                                                backgroundColor: '#eff6ff',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: '#2563eb'
                                            }}
                                        >
                                            <FiBookOpen size={20} />
                                        </div>
                                        <div>
                                            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                                                Enrolled Courses & Milestones
                                            </h2>
                                            <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                                                Real-time curriculum progress and completed lesson milestones
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        to="/my-learning"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '8px 18px',
                                            borderRadius: '9999px',
                                            backgroundColor: '#eff6ff',
                                            color: '#2563eb',
                                            fontSize: '0.82rem',
                                            fontWeight: 700,
                                            textDecoration: 'none'
                                        }}
                                    >
                                        <span>Full Dashboard</span>
                                        <FiArrowRight size={13} />
                                    </Link>
                                </div>

                                {enrolledCourses.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b', background: '#f8fafc', borderRadius: '16px' }}>
                                        <FiBookOpen size={40} color="#94a3b8" style={{ marginBottom: '12px' }} />
                                        <h3 style={{ margin: '0 0 6px', fontSize: '1.15rem', color: '#0f172a', fontWeight: 700 }}>
                                            No enrolled courses yet
                                        </h3>
                                        <p style={{ margin: '0 0 20px', fontSize: '0.88rem' }}>
                                            Browse our verified catalog of university courses to start learning today.
                                        </p>
                                        <Link
                                            to="/courses"
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                padding: '10px 24px',
                                                borderRadius: '9999px',
                                                backgroundColor: '#2563eb',
                                                color: '#ffffff',
                                                textDecoration: 'none',
                                                fontWeight: 700,
                                                fontSize: '0.88rem',
                                                boxShadow: '0 4px 12px rgba(37,99,235,0.3)'
                                            }}
                                        >
                                            Explore Courses Catalog
                                        </Link>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                        {enrolledCourses.map((c) => {
                                            const pct = Number(c.progress || c.percentage || 0);
                                            const isDone = pct === 100;

                                            return (
                                                <div
                                                    key={c.id || c.course_id}
                                                    style={{
                                                        padding: '18px 20px',
                                                        borderRadius: '14px',
                                                        border: '1px solid #e2e8f0',
                                                        background: '#ffffff',
                                                        display: 'flex',
                                                        flexWrap: 'wrap',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center',
                                                        gap: '16px',
                                                        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.02)'
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: '240px' }}>
                                                        <div
                                                            style={{
                                                                width: '46px',
                                                                height: '46px',
                                                                borderRadius: '12px',
                                                                backgroundColor: isDone ? '#ecfdf5' : '#eff6ff',
                                                                color: isDone ? '#10b981' : '#2563eb',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                flexShrink: 0
                                                            }}
                                                        >
                                                            {isDone ? <FiCheckCircle size={22} /> : <FiBookOpen size={22} />}
                                                        </div>
                                                        <div>
                                                            <h4 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                                                                {c.title}
                                                            </h4>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#64748b' }}>
                                                                <span>{c.category || 'Curriculum'}</span>
                                                                <span>·</span>
                                                                <span style={{ fontWeight: 700, color: isDone ? '#10b981' : '#2563eb' }}>
                                                                    {isDone ? 'Completed 100%' : `${pct}% completed`}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Progress Bar & Actions */}
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
                                                        <div style={{ width: '120px' }}>
                                                            <div style={{ height: '6px', width: '100%', background: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden' }}>
                                                                <div
                                                                    style={{
                                                                        height: '100%',
                                                                        width: `${pct}%`,
                                                                        background: isDone ? '#10b981' : 'linear-gradient(90deg, #3b82f6 0%, #1d4ed8 100%)',
                                                                        borderRadius: '9999px'
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>

                                                        <Link
                                                            to={c.first_lesson_id ? `/watch/${c.first_lesson_id}` : `/courses/${c.id || c.course_id}`}
                                                            style={{
                                                                padding: '8px 20px',
                                                                borderRadius: '9999px',
                                                                backgroundColor: isDone ? '#ecfdf5' : '#2563eb',
                                                                color: isDone ? '#065f46' : '#ffffff',
                                                                border: isDone ? '1px solid #a7f3d0' : 'none',
                                                                fontSize: '0.84rem',
                                                                fontWeight: 700,
                                                                textDecoration: 'none',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '6px'
                                                            }}
                                                        >
                                                            <span>{isDone ? 'Review' : 'Continue'}</span>
                                                            <FiArrowRight size={13} />
                                                        </Link>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* TAB 3: CERTIFICATES & HONORS (1-Click LinkedIn Integration) */}
                        {activeTab === 'certificates' && (
                            <div
                                style={{
                                    backgroundColor: '#ffffff',
                                    borderRadius: '18px',
                                    padding: '28px',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div
                                            style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '10px',
                                                backgroundColor: '#ecfdf5',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: '#059669'
                                            }}
                                        >
                                            <FiAward size={20} />
                                        </div>
                                        <div>
                                            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                                                Accredited Certificates & Honors
                                            </h2>
                                            <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                                                Official verified credentials with instant 1-click LinkedIn addition
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {completedCourses.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b', background: '#f8fafc', borderRadius: '16px' }}>
                                        <FiAward size={40} color="#94a3b8" style={{ marginBottom: '12px' }} />
                                        <h3 style={{ margin: '0 0 6px', fontSize: '1.15rem', color: '#0f172a', fontWeight: 700 }}>
                                            No earned certificates yet
                                        </h3>
                                        <p style={{ margin: '0 0 20px', fontSize: '0.88rem' }}>
                                            Complete all video modules and quizzes in any course to unlock your accredited certificate.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('courses')}
                                            style={{
                                                padding: '9px 22px',
                                                borderRadius: '9999px',
                                                backgroundColor: '#2563eb',
                                                color: '#ffffff',
                                                border: 'none',
                                                fontWeight: 700,
                                                fontSize: '0.86rem',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            View Active Courses
                                        </button>
                                    </div>
                                ) : (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
                                        {completedCourses.map((c) => {
                                            const certId = `EDU-2026-${(c.id || c.course_id || 101).toString().padStart(4, '0')}`;
                                            const verifyUrl = `${window.location.origin}/verify/${c.id || c.course_id}`;
                                            const linkedInShareUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(c.title)}&organizationName=${encodeURIComponent('EduFlow Online Academy')}&issueYear=2026&certUrl=${encodeURIComponent(verifyUrl)}`;

                                            return (
                                                <div
                                                    key={c.id || c.course_id}
                                                    style={{
                                                        background: '#ffffff',
                                                        border: '1.5px solid #dcfce7',
                                                        borderRadius: '16px',
                                                        padding: '22px',
                                                        boxShadow: '0 4px 14px rgba(16, 185, 129, 0.06)',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        justifyContent: 'space-between'
                                                    }}
                                                >
                                                    <div>
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                                            <span style={{
                                                                background: '#ecfdf5',
                                                                color: '#059669',
                                                                padding: '4px 10px',
                                                                borderRadius: '9999px',
                                                                fontSize: '0.72rem',
                                                                fontWeight: 700,
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '4px'
                                                            }}>
                                                                <FiCheckCircle size={12} />
                                                                <span>Verified Credential</span>
                                                            </span>
                                                            <small style={{ fontSize: '0.74rem', color: '#94a3b8', fontFamily: 'monospace' }}>
                                                                {certId}
                                                            </small>
                                                        </div>

                                                        <h4 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                                                            {c.title}
                                                        </h4>
                                                        <p style={{ margin: '0 0 16px', fontSize: '0.82rem', color: '#64748b' }}>
                                                            Issued by EduFlow Online Academy · Accredited Certificate
                                                        </p>
                                                    </div>

                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                        <a
                                                            href={linkedInShareUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                gap: '6px',
                                                                padding: '9px 16px',
                                                                borderRadius: '9999px',
                                                                backgroundColor: '#0a66c2',
                                                                color: '#ffffff',
                                                                fontSize: '0.82rem',
                                                                fontWeight: 700,
                                                                textDecoration: 'none',
                                                                boxShadow: '0 2px 8px rgba(10, 102, 194, 0.25)'
                                                            }}
                                                        >
                                                            <FiAward size={14} />
                                                            <span>Add to LinkedIn</span>
                                                        </a>

                                                        <Link
                                                            to={`/verify/${c.id || c.course_id}`}
                                                            style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                gap: '6px',
                                                                padding: '8px 16px',
                                                                borderRadius: '9999px',
                                                                backgroundColor: '#f1f5f9',
                                                                color: '#334155',
                                                                fontSize: '0.82rem',
                                                                fontWeight: 600,
                                                                textDecoration: 'none',
                                                                border: '1px solid #cbd5e1'
                                                            }}
                                                        >
                                                            <FiExternalLink size={13} />
                                                            <span>Verify Certificate</span>
                                                        </Link>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* TAB 4: ACTIVITY HEATMAP VIEW */}
                        {activeTab === 'activity' && (
                            <div
                                style={{
                                    backgroundColor: '#ffffff',
                                    borderRadius: '18px',
                                    padding: '28px',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div
                                            style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '10px',
                                                backgroundColor: '#eff6ff',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: '#2563eb'
                                            }}
                                        >
                                            <FiActivity size={20} />
                                        </div>
                                        <div>
                                            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                                                Learning Velocity & Heatmap
                                            </h2>
                                            <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                                                Daily course engagement and assessment activity over the rolling semester
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Heatmap Grid Extended */}
                                <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
                                    <div style={{ overflowX: 'auto', paddingBottom: '10px' }}>
                                        <div style={{ display: 'inline-flex', gap: '5px' }}>
                                            {activityHeatmap.map((week, wIdx) => (
                                                <div key={wIdx} style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                                    {week.map((day) => (
                                                        <div
                                                            key={day.date}
                                                            onMouseEnter={() => setHoveredDate(day)}
                                                            onMouseLeave={() => setHoveredDate(null)}
                                                            style={{
                                                                width: '15px',
                                                                height: '15px',
                                                                borderRadius: '4px',
                                                                backgroundColor: heatColor(day.count),
                                                                cursor: 'pointer',
                                                                transition: 'transform 0.1s ease'
                                                            }}
                                                        />
                                                    ))}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Tooltip & Legend */}
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px', fontSize: '0.8rem', color: '#64748b' }}>
                                        <div>
                                            {hoveredDate ? (
                                                <strong style={{ color: '#0f172a' }}>
                                                    {hoveredDate.count} study contributions on {hoveredDate.date} ({hoveredDate.dayName})
                                                </strong>
                                            ) : (
                                                <span>Hover over blocks to view daily engagement</span>
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <span>Less</span>
                                            <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#f1f5f9' }} />
                                            <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#bbf7d0' }} />
                                            <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#86efac' }} />
                                            <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#22c55e' }} />
                                            <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#166534' }} />
                                            <span>More</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Heatmap Metrics Grid */}
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                                    <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2563eb', marginBottom: '6px' }}>
                                            <FiZap size={16} />
                                            <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>Current Streak</span>
                                        </div>
                                        <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>5 Days</div>
                                        <small style={{ color: '#64748b', fontSize: '0.76rem' }}>Active study streak</small>
                                    </div>

                                    <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#059669', marginBottom: '6px' }}>
                                            <FiTrendingUp size={16} />
                                            <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>Longest Streak</span>
                                        </div>
                                        <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>14 Days</div>
                                        <small style={{ color: '#64748b', fontSize: '0.76rem' }}>Personal semester record</small>
                                    </div>

                                    <div style={{ background: '#ffffff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#7c3aed', marginBottom: '6px' }}>
                                            <FiClock size={16} />
                                            <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>Total Hours</span>
                                        </div>
                                        <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>{estimatedHours}h Study</div>
                                        <small style={{ color: '#64748b', fontSize: '0.76rem' }}>Estimated video study time</small>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 5: SECURITY OVERVIEW */}
                        {activeTab === 'security' && (
                            <div
                                style={{
                                    backgroundColor: '#ffffff',
                                    borderRadius: '18px',
                                    padding: '28px',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div
                                            style={{
                                                width: '42px',
                                                height: '42px',
                                                borderRadius: '10px',
                                                backgroundColor: '#eff6ff',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: '#2563eb'
                                            }}
                                        >
                                            <FiShield size={20} />
                                        </div>
                                        <div>
                                            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                                                Account Security & Credentials
                                            </h2>
                                            <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                                                Protect your EduFlow account and password credentials
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={openSecurityModal}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '9px 22px',
                                            borderRadius: '9999px',
                                            backgroundColor: '#2563eb',
                                            color: '#ffffff',
                                            border: 'none',
                                            fontSize: '0.86rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            boxShadow: '0 4px 12px rgba(37,99,235,0.25)'
                                        }}
                                    >
                                        <FiLock size={14} />
                                        <span>Update Password</span>
                                    </button>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', background: '#f8fafc', borderRadius: '14px', border: '1px solid #f1f5f9' }}>
                                        <div>
                                            <h4 style={{ margin: '0 0 2px', fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>
                                                Account Password
                                            </h4>
                                            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                                                Encrypted via bcrypt hash · Standard security level
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={openSecurityModal}
                                            style={{
                                                padding: '7px 18px',
                                                borderRadius: '9999px',
                                                backgroundColor: '#ffffff',
                                                border: '1px solid #cbd5e1',
                                                color: '#0f172a',
                                                fontSize: '0.82rem',
                                                fontWeight: 600,
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Change Password
                                        </button>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', background: '#f8fafc', borderRadius: '14px', border: '1px solid #f1f5f9' }}>
                                        <div>
                                            <h4 style={{ margin: '0 0 2px', fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>
                                                Authentication Token
                                            </h4>
                                            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                                                Active JWT secure session · Encrypted transmission
                                            </p>
                                        </div>
                                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#16a34a', background: '#ecfdf5', padding: '4px 12px', borderRadius: '9999px' }}>
                                            Protected
                                        </span>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', background: '#f8fafc', borderRadius: '14px', border: '1px solid #f1f5f9' }}>
                                        <div>
                                            <h4 style={{ margin: '0 0 2px', fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>
                                                Academic Verification
                                            </h4>
                                            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                                                Certificates verified under legal student name
                                            </p>
                                        </div>
                                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2563eb', background: '#eff6ff', padding: '4px 12px', borderRadius: '9999px' }}>
                                            Verified
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* POPUP MODAL 1: EDIT PROFILE */}
            {editProfileModalOpen && (
                <div
                    className="profile-modal-overlay"
                    onClick={() => setEditProfileModalOpen(false)}
                >
                    <div
                        className="profile-modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '22px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div
                                    style={{
                                        width: '42px',
                                        height: '42px',
                                        borderRadius: '50%',
                                        backgroundColor: '#eff6ff',
                                        color: '#2563eb',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}
                                >
                                    <FiUser size={22} />
                                </div>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                                        Edit Profile Information
                                    </h2>
                                    <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                                        Update your public identity and academic bio
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setEditProfileModalOpen(false)}
                                aria-label="Close modal"
                                style={{
                                    background: '#f1f5f9',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '32px',
                                    height: '32px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    color: '#64748b',
                                    transition: 'background 0.15s ease'
                                }}
                            >
                                <FiX size={16} />
                            </button>
                        </div>

                        {/* Modal Alerts */}
                        {(modalMessage || modalError) && (
                            <div style={{ marginBottom: '16px' }}>
                                {modalMessage && <Alert type="success" message={modalMessage} />}
                                {modalError && <Alert type="error" message={modalError} />}
                            </div>
                        )}

                        <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Full Name */}
                            <div>
                                <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                                    Full Name *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <FiUser size={16} color="#94a3b8" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                    <input
                                        type="text"
                                        name="name"
                                        value={profileForm.name}
                                        onChange={handleProfileChange}
                                        required
                                        placeholder="Your full name"
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px 12px 46px',
                                            borderRadius: '9999px',
                                            border: '1.5px solid #cbd5e1',
                                            fontSize: '0.92rem',
                                            outline: 'none',
                                            backgroundColor: '#f8fafc',
                                            color: '#0f172a'
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Email Address */}
                            <div>
                                <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                                    Email Address *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <FiMail size={16} color="#94a3b8" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                    <input
                                        type="email"
                                        name="email"
                                        value={profileForm.email}
                                        onChange={handleProfileChange}
                                        required
                                        placeholder="you@example.com"
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px 12px 46px',
                                            borderRadius: '9999px',
                                            border: '1.5px solid #cbd5e1',
                                            fontSize: '0.92rem',
                                            outline: 'none',
                                            backgroundColor: '#f8fafc',
                                            color: '#0f172a'
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Headline */}
                            <div>
                                <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                                    Headline / Academic Specialization
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <FiEdit3 size={16} color="#94a3b8" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                    <input
                                        type="text"
                                        name="headline"
                                        value={profileForm.headline}
                                        onChange={handleProfileChange}
                                        placeholder="e.g. Software Engineering Scholar · React Developer"
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px 12px 46px',
                                            borderRadius: '9999px',
                                            border: '1.5px solid #cbd5e1',
                                            fontSize: '0.92rem',
                                            outline: 'none',
                                            backgroundColor: '#f8fafc',
                                            color: '#0f172a'
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Bio */}
                            <div>
                                <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                                    About Me / Bio
                                </label>
                                <textarea
                                    name="bio"
                                    rows={4}
                                    value={profileForm.bio}
                                    onChange={handleProfileChange}
                                    placeholder="Write a brief introduction about your academic background and career goals..."
                                    style={{
                                        width: '100%',
                                        padding: '14px 18px',
                                        borderRadius: '16px',
                                        border: '1.5px solid #cbd5e1',
                                        fontSize: '0.92rem',
                                        outline: 'none',
                                        backgroundColor: '#f8fafc',
                                        color: '#0f172a',
                                        fontFamily: 'inherit',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            {/* Footer Buttons */}
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                                <button
                                    type="button"
                                    onClick={() => setEditProfileModalOpen(false)}
                                    style={{
                                        padding: '10px 22px',
                                        borderRadius: '9999px',
                                        backgroundColor: '#f1f5f9',
                                        border: '1px solid #e2e8f0',
                                        color: '#475569',
                                        fontSize: '0.88rem',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingProfile}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '11px 26px',
                                        borderRadius: '9999px',
                                        backgroundColor: '#2563eb',
                                        color: '#ffffff',
                                        border: 'none',
                                        fontSize: '0.9rem',
                                        fontWeight: 700,
                                        cursor: savingProfile ? 'not-allowed' : 'pointer',
                                        boxShadow: '0 4px 14px rgba(37,99,235,0.35)'
                                    }}
                                >
                                    <FiSave size={15} />
                                    <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* POPUP MODAL 2: ACCOUNT SECURITY (Matches screenshot exactly) */}
            {securityModalOpen && (
                <div
                    className="profile-modal-overlay"
                    onClick={() => setSecurityModalOpen(false)}
                >
                    <div
                        className="profile-modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '22px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div
                                    style={{
                                        width: '42px',
                                        height: '42px',
                                        borderRadius: '50%',
                                        backgroundColor: '#eff6ff',
                                        color: '#2563eb',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}
                                >
                                    <FiShield size={22} />
                                </div>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                                        Account Security
                                    </h2>
                                    <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                                        Manage your account password and security credentials
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSecurityModalOpen(false)}
                                aria-label="Close modal"
                                style={{
                                    background: '#f1f5f9',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '32px',
                                    height: '32px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    color: '#64748b',
                                    transition: 'background 0.15s ease'
                                }}
                            >
                                <FiX size={16} />
                            </button>
                        </div>

                        {/* Modal Alerts */}
                        {(modalMessage || modalError) && (
                            <div style={{ marginBottom: '16px' }}>
                                {modalMessage && <Alert type="success" message={modalMessage} />}
                                {modalError && <Alert type="error" message={modalError} />}
                            </div>
                        )}

                        <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Current Password */}
                            <div>
                                <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                                    Current Password *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <FiLock size={16} color="#94a3b8" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                    <input
                                        type={showCurrentPw ? 'text' : 'password'}
                                        name="currentPassword"
                                        value={passwordForm.currentPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        placeholder="Enter current password"
                                        style={{
                                            width: '100%',
                                            padding: '12px 46px 12px 46px',
                                            borderRadius: '9999px',
                                            border: '1.5px solid #cbd5e1',
                                            fontSize: '0.92rem',
                                            outline: 'none',
                                            backgroundColor: '#f8fafc',
                                            color: '#0f172a'
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPw(s => !s)}
                                        style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                                        aria-label="Toggle password visibility"
                                    >
                                        {showCurrentPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                                    </button>
                                </div>
                            </div>

                            {/* New Password */}
                            <div>
                                <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                                    New Password *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <FiLock size={16} color="#94a3b8" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                    <input
                                        type={showNewPw ? 'text' : 'password'}
                                        name="newPassword"
                                        minLength={6}
                                        value={passwordForm.newPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        placeholder="At least 6 characters"
                                        style={{
                                            width: '100%',
                                            padding: '12px 46px 12px 46px',
                                            borderRadius: '9999px',
                                            border: '1.5px solid #cbd5e1',
                                            fontSize: '0.92rem',
                                            outline: 'none',
                                            backgroundColor: '#f8fafc',
                                            color: '#0f172a'
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPw(s => !s)}
                                        style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                                        aria-label="Toggle password visibility"
                                    >
                                        {showNewPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                                    </button>
                                </div>
                            </div>

                            {/* Confirm New Password */}
                            <div>
                                <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                                    Confirm New Password *
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <FiLock size={16} color="#94a3b8" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                                    <input
                                        type={showConfirmPw ? 'text' : 'password'}
                                        name="confirmPassword"
                                        minLength={6}
                                        value={passwordForm.confirmPassword}
                                        onChange={handlePasswordChange}
                                        required
                                        placeholder="Repeat new password"
                                        style={{
                                            width: '100%',
                                            padding: '12px 46px 12px 46px',
                                            borderRadius: '9999px',
                                            border: '1.5px solid #cbd5e1',
                                            fontSize: '0.92rem',
                                            outline: 'none',
                                            backgroundColor: '#f8fafc',
                                            color: '#0f172a'
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPw(s => !s)}
                                        style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                                        aria-label="Toggle password visibility"
                                    >
                                        {showConfirmPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                                    </button>
                                </div>
                            </div>

                            {/* Password Match Indicator */}
                            {passwordForm.newPassword && passwordForm.confirmPassword && (
                                <div
                                    style={{
                                        padding: '9px 14px',
                                        borderRadius: '10px',
                                        backgroundColor: passwordForm.newPassword === passwordForm.confirmPassword ? '#ecfdf5' : '#fef2f2',
                                        color: passwordForm.newPassword === passwordForm.confirmPassword ? '#065f46' : '#991b1b',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    {passwordForm.newPassword === passwordForm.confirmPassword ? (
                                        <>
                                            <FiCheckCircle size={14} color="#10b981" />
                                            <span>Passwords match! Ready to save.</span>
                                        </>
                                    ) : (
                                        <>
                                            <FiInfo size={14} color="#ef4444" />
                                            <span>Passwords do not match yet.</span>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* Footer Buttons (Matches screenshot) */}
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                                <button
                                    type="button"
                                    onClick={() => setSecurityModalOpen(false)}
                                    style={{
                                        padding: '10px 22px',
                                        borderRadius: '9999px',
                                        backgroundColor: '#f1f5f9',
                                        border: '1px solid #e2e8f0',
                                        color: '#475569',
                                        fontSize: '0.88rem',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingPassword}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '11px 26px',
                                        borderRadius: '9999px',
                                        backgroundColor: '#2563eb',
                                        color: '#ffffff',
                                        border: 'none',
                                        fontSize: '0.9rem',
                                        fontWeight: 700,
                                        cursor: savingPassword ? 'not-allowed' : 'pointer',
                                        boxShadow: '0 4px 14px rgba(37,99,235,0.35)'
                                    }}
                                >
                                    <FiLock size={15} />
                                    <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
