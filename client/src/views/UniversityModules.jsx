import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    FiChevronDown,
    FiDownload,
    FiExternalLink,
    FiBookOpen,
    FiUserCheck,
    FiAward,
    FiX,
    FiCheckCircle,
    FiSearch,
    FiArrowLeft,
    FiStar,
    FiLayers
} from 'react-icons/fi';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';
import { getAssetUrl } from '../utils/media';

// Blue PDF Badge matching the university lecture materials screenshot
const PdfBadge = () => (
    <div
        style={{
            width: '32px',
            height: '32px',
            backgroundColor: '#0284c7',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            flexShrink: 0,
            boxShadow: '0 2px 5px rgba(2, 132, 199, 0.25)'
        }}
    >
        <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="#0284c7" />
            <polyline points="14 2 14 8 20 8" stroke="#ffffff" />
            <text
                x="6.2"
                y="16.5"
                fill="#ffffff"
                stroke="none"
                fontSize="6"
                fontWeight="900"
                fontFamily="system-ui, -apple-system, sans-serif"
                letterSpacing="-0.3px"
            >
                PDF
            </text>
        </svg>
    </div>
);

// Moodle-style pattern thumbnails matching Image 2
const ModulePatternThumbnail = ({ index = 0 }) => {
    const patterns = [
        // 1. Purple Plaid / Gingham pattern (IT3012 style)
        {
            background: 'repeating-linear-gradient(0deg, #a78bfa 0, #a78bfa 12px, #c4b5fd 12px, #c4b5fd 24px), repeating-linear-gradient(90deg, rgba(255,255,255,0.25) 0, rgba(255,255,255,0.25) 12px, transparent 12px, transparent 24px)',
            backgroundColor: '#8b5cf6'
        },
        // 2. Cyan Wave / Satin pattern (IT3091 style)
        {
            background: 'linear-gradient(135deg, #38bdf8 0%, #60a5fa 40%, #93c5fd 70%, #38bdf8 100%)',
            backgroundColor: '#0284c7'
        },
        // 3. Grey Mosaic / Pixel pattern (IT3120 style)
        {
            background: 'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
            backgroundSize: '16px 16px',
            backgroundColor: '#e2e8f0'
        },
        // 4. Blue Geometric Facet pattern (SE3090 style)
        {
            background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 50%, #075985 100%)',
            backgroundColor: '#0369a1'
        }
    ];

    const current = patterns[index % patterns.length];

    return (
        <div
            style={{
                width: '110px',
                height: '70px',
                borderRadius: '6px',
                flexShrink: 0,
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                ...current
            }}
        />
    );
};

const UniversityModules = () => {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const [modules, setModules] = useState([]);
    const [selectedModule, setSelectedModule] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filter controls for Course Overview list (Image 2)
    const [filterOption, setFilterOption] = useState('All'); // 'All' | 'Starred' | 'In progress'
    const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Week accordion open/close state
    const [expandedWeeks, setExpandedWeeks] = useState({});

    // Material preview modal
    const [previewMaterial, setPreviewMaterial] = useState(null);

    // Initial load
    useEffect(() => {
        fetchUniversityModules();
    }, []);

    // Check query params for direct module id: e.g. /university-modules?id=5
    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const moduleIdParam = queryParams.get('id');
        if (moduleIdParam && modules.length > 0) {
            const found = modules.find((m) => String(m.id) === String(moduleIdParam));
            if (found) {
                openModuleDetail(found);
            }
        }
    }, [location.search, modules]);

    const fetchUniversityModules = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get('/university/my-modules');
            const data = Array.isArray(res.data) ? res.data : [];
            setModules(data);
        } catch (err) {
            console.error('Failed to load university modules:', err);
            setError(err.response?.data?.message || 'Failed to load university enrolled modules.');
        } finally {
            setLoading(false);
        }
    };

    const openModuleDetail = (mod) => {
        setSelectedModule(mod);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Expand all existing weeks by default
        const initialExpanded = {};
        if (mod.weeks && mod.weeks.length > 0) {
            mod.weeks.forEach((w) => {
                initialExpanded[w.id] = true;
            });
        }
        setExpandedWeeks(initialExpanded);
    };

    const backToCourseOverview = () => {
        setSelectedModule(null);
        navigate('/university-modules', { replace: true });
    };

    const toggleStar = async (e, mod) => {
        e.stopPropagation();
        try {
            const res = await api.put(`/university/modules/${mod.id}/star`);
            const isStarred = res.data.is_starred;

            setModules((prev) =>
                prev.map((m) => (m.id === mod.id ? { ...m, is_starred: isStarred } : m))
            );

            if (selectedModule?.id === mod.id) {
                setSelectedModule((prev) => ({ ...prev, is_starred: isStarred }));
            }
        } catch (err) {
            console.error('Failed to toggle star:', err);
        }
    };

    const toggleWeek = (weekId) => {
        setExpandedWeeks((prev) => ({
            ...prev,
            [weekId]: !prev[weekId]
        }));
    };

    const expandAll = () => {
        if (!selectedModule?.weeks) return;
        const all = {};
        selectedModule.weeks.forEach((w) => {
            all[w.id] = true;
        });
        setExpandedWeeks(all);
    };

    const collapseAll = () => {
        setExpandedWeeks({});
    };

    // Filtered modules in Course Overview
    const filteredModules = modules.filter((mod) => {
        if (filterOption === 'Starred' && !mod.is_starred) return false;

        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        const code = (mod.code || '').toLowerCase();
        const name = (mod.name || '').toLowerCase();
        const semester = (mod.semester || '').toLowerCase();
        return code.includes(q) || name.includes(q) || semester.includes(q);
    });

    if (loading) {
        return (
            <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p style={{ marginTop: '16px', color: '#64748b', fontSize: '0.95rem', fontWeight: 500 }}>
                        Loading University Academic Modules...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="university-modules-page" style={{ backgroundColor: '#ffffff', minHeight: '100vh', paddingBottom: '90px' }}>
            <div className="container" style={{ maxWidth: '1180px', margin: '0 auto', padding: '115px 20px 0 20px' }}>
                {error && (
                    <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '14px 18px', borderRadius: '8px', marginBottom: '24px', fontSize: '0.9rem' }}>
                        {error}
                    </div>
                )}

                {/* =========================================================================
                    STEP 1: COURSE OVERVIEW LIST (EXACT MATCH WITH IMAGE 2)
                    Rendered first when visiting University
                   ========================================================================= */}
                {!selectedModule ? (
                    <div>
                        {/* Course Overview Tab with Amber/Orange underline bar (matching Image 2) */}
                        <div style={{ borderBottom: '1px solid #e2e8f0', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '14px' }}>
                            <div style={{ display: 'inline-block' }}>
                                <div
                                    style={{
                                        fontSize: '1.25rem',
                                        fontWeight: 800,
                                        color: '#1e293b',
                                        paddingBottom: '10px',
                                        borderBottom: '3px solid #f59e0b',
                                        display: 'inline-block',
                                        letterSpacing: '-0.01em'
                                    }}
                                >
                                    Course overview
                                </div>
                            </div>

                            {/* Faculty Access Note & Admin Portal shortcut */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '8px' }}>
                                {(user?.role === 'admin' || user?.role === 'instructor') && (
                                    <Link
                                        to="/admin/university"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            backgroundColor: '#0f172a',
                                            color: '#ffffff',
                                            padding: '6px 14px',
                                            borderRadius: '6px',
                                            fontSize: '0.8rem',
                                            fontWeight: 600,
                                            textDecoration: 'none'
                                        }}
                                    >
                                        <FiLayers size={13} />
                                        <span>Faculty Admin Console</span>
                                    </Link>
                                )}
                            </div>
                        </div>

                        {/* Controls Row: Dropdown filter on left, Search box with 'x' on right (Image 2) */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
                            {/* Filter Dropdown */}
                            <div style={{ position: 'relative' }}>
                                <button
                                    type="button"
                                    onClick={() => setFilterDropdownOpen((o) => !o)}
                                    style={{
                                        backgroundColor: '#475569',
                                        color: '#ffffff',
                                        border: 'none',
                                        borderRadius: '6px',
                                        padding: '8px 16px',
                                        fontSize: '0.86rem',
                                        fontWeight: 600,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        cursor: 'pointer',
                                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                    }}
                                >
                                    <span>{filterOption === 'All' ? 'All (except removed from view)' : filterOption}</span>
                                    <FiChevronDown size={14} />
                                </button>

                                {filterDropdownOpen && (
                                    <div
                                        style={{
                                            position: 'absolute',
                                            top: 'calc(100% + 4px)',
                                            left: 0,
                                            backgroundColor: '#ffffff',
                                            borderRadius: '8px',
                                            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                                            border: '1px solid #e2e8f0',
                                            minWidth: '220px',
                                            zIndex: 50,
                                            overflow: 'hidden'
                                        }}
                                    >
                                        {['All', 'Starred', 'In progress'].map((opt) => (
                                            <button
                                                key={opt}
                                                type="button"
                                                onClick={() => {
                                                    setFilterOption(opt);
                                                    setFilterDropdownOpen(false);
                                                }}
                                                style={{
                                                    width: '100%',
                                                    textAlign: 'left',
                                                    padding: '9px 16px',
                                                    fontSize: '0.84rem',
                                                    border: 'none',
                                                    backgroundColor: filterOption === opt ? '#eff6ff' : '#ffffff',
                                                    color: filterOption === opt ? '#1e40af' : '#334155',
                                                    fontWeight: filterOption === opt ? 700 : 500,
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                {opt === 'All' ? 'All (except removed from view)' : opt}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Prominent Visible Search Area with Search Icon (Circular Pill) */}
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    border: '1.5px solid #cbd5e1',
                                    borderRadius: '9999px',
                                    padding: '9px 20px',
                                    width: '100%',
                                    maxWidth: '340px',
                                    backgroundColor: '#ffffff',
                                    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                                    transition: 'border-color 0.2s ease, box-shadow 0.2s ease'
                                }}
                            >
                                <FiSearch size={16} color="#64748b" style={{ marginRight: '10px', flexShrink: 0 }} />
                                <input
                                    type="text"
                                    placeholder="Search modules, codes or terms..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{
                                        border: 'none',
                                        outline: 'none',
                                        fontSize: '0.88rem',
                                        width: '100%',
                                        color: '#0f172a',
                                        backgroundColor: 'transparent'
                                    }}
                                />
                            </div>
                        </div>

                        {/* List of Enrolled University Modules matching Image 2 */}
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {filteredModules.length === 0 ? (
                                <div style={{ padding: '60px 20px', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', color: '#64748b' }}>
                                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px auto', color: '#94a3b8' }}>
                                        <FiBookOpen size={26} />
                                    </div>
                                    <h3 style={{ margin: '0 0 6px 0', fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                                        {modules.length === 0 ? 'No university modules enrolled yet' : 'No courses match your filter'}
                                    </h3>
                                    <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b', maxWidth: '480px', margin: '0 auto' }}>
                                        {modules.length === 0
                                            ? 'University degree modules are assigned directly by faculty administration. When authorized by an administrator, your enrolled modules will appear here.'
                                            : 'Try clearing your search query or choosing "All" from the filter dropdown.'}
                                    </p>
                                </div>
                            ) : (
                                filteredModules.map((mod, index) => {
                                    const isStarred = !!mod.is_starred;
                                    const semesterLabel = mod.semester || '2026 July';
                                    const codeTag = `[${semesterLabel.replace(/\s+/g, '/').toUpperCase()}]`;

                                    return (
                                        <div
                                            key={mod.id}
                                            onClick={() => openModuleDetail(mod)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '20px',
                                                padding: '16px 8px',
                                                borderBottom: '1px solid #f1f5f9',
                                                cursor: 'pointer',
                                                transition: 'background-color 0.15s ease',
                                                borderRadius: '6px'
                                            }}
                                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                                        >
                                            {/* Pattern Thumbnail on left (Image 2) */}
                                            <ModulePatternThumbnail index={index} />

                                            {/* Course Information on right (Image 2) */}
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                                    {/* Star Icon (Image 2) */}
                                                    <button
                                                        type="button"
                                                        onClick={(e) => toggleStar(e, mod)}
                                                        style={{
                                                            background: 'none',
                                                            border: 'none',
                                                            cursor: 'pointer',
                                                            padding: 0,
                                                            color: isStarred ? '#f59e0b' : '#fbbf24',
                                                            display: 'flex',
                                                            alignItems: 'center'
                                                        }}
                                                        title={isStarred ? 'Unstar course' : 'Star course'}
                                                    >
                                                        <FiStar size={16} fill={isStarred ? '#f59e0b' : 'none'} color="#f59e0b" />
                                                    </button>

                                                    {/* Title: Code - Name [Term] */}
                                                    <h3
                                                        style={{
                                                            margin: 0,
                                                            fontSize: '1rem',
                                                            fontWeight: 700,
                                                            color: '#334155',
                                                            letterSpacing: '-0.01em'
                                                        }}
                                                    >
                                                        {mod.code} - {mod.name} {codeTag}
                                                    </h3>
                                                </div>

                                                {/* Term subtitle (e.g. 2026 July) */}
                                                <div style={{ fontSize: '0.84rem', color: '#94a3b8', paddingLeft: '24px' }}>
                                                    {semesterLabel}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                ) : (
                    /* =========================================================================
                        STEP 2: WEEK-BY-WEEK VIEW (AFTER CLICKING A MODULE)
                        Pure real data entered by admin (zero hardcoded values!)
                       ========================================================================= */
                    <div>
                        {/* Back to Course Overview Button */}
                        <div style={{ marginBottom: '20px' }}>
                            <button
                                type="button"
                                onClick={backToCourseOverview}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    background: 'none',
                                    border: 'none',
                                    color: '#0284c7',
                                    fontSize: '0.88rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    padding: '4px 0'
                                }}
                            >
                                <FiArrowLeft size={16} />
                                <span>Back to Course overview</span>
                            </button>
                        </div>

                        {/* Module Info Header Card */}
                        <div
                            style={{
                                backgroundColor: '#ffffff',
                                borderRadius: '10px',
                                border: '1px solid #e2e8f0',
                                padding: '24px 28px',
                                marginBottom: '32px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                                <div style={{ flex: 1, minWidth: '280px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                        <span
                                            style={{
                                                backgroundColor: '#0284c7',
                                                color: '#ffffff',
                                                padding: '3px 9px',
                                                borderRadius: '5px',
                                                fontSize: '0.82rem',
                                                fontWeight: 800
                                            }}
                                        >
                                            {selectedModule.code}
                                        </span>
                                        <span style={{ fontSize: '0.84rem', color: '#64748b', fontWeight: 600 }}>
                                            {selectedModule.faculty || 'Faculty of Computing'}
                                        </span>
                                        <span style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>•</span>
                                        <span style={{ fontSize: '0.84rem', color: '#64748b' }}>
                                            {selectedModule.semester || 'Academic Semester'}
                                        </span>
                                    </div>

                                    <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f172a', margin: '0 0 10px 0' }}>
                                        {selectedModule.name}
                                    </h1>

                                    {selectedModule.description && (
                                        <p style={{ color: '#475569', fontSize: '0.92rem', margin: '0 0 16px 0', lineHeight: 1.6 }}>
                                            {selectedModule.description}
                                        </p>
                                    )}

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap', fontSize: '0.86rem', color: '#334155' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <FiUserCheck size={16} color="#0284c7" />
                                            <span>Lecturer: <strong>{selectedModule.lecturer || 'Faculty Staff'}</strong></span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <FiAward size={16} color="#eab308" />
                                            <span>Credits: <strong>{selectedModule.credits || 3} Academic Credits</strong></span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <FiCheckCircle size={16} color="#16a34a" />
                                            <span style={{ color: '#16a34a', fontWeight: 600 }}>Officially Enrolled</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Expand all / Collapse all */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <button
                                        type="button"
                                        onClick={expandAll}
                                        style={{
                                            padding: '6px 12px',
                                            borderRadius: '6px',
                                            border: '1px solid #e2e8f0',
                                            backgroundColor: '#ffffff',
                                            fontSize: '0.8rem',
                                            fontWeight: 600,
                                            color: '#475569',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Expand All
                                    </button>
                                    <button
                                        type="button"
                                        onClick={collapseAll}
                                        style={{
                                            padding: '6px 12px',
                                            borderRadius: '6px',
                                            border: '1px solid #e2e8f0',
                                            backgroundColor: '#ffffff',
                                            fontSize: '0.8rem',
                                            fontWeight: 600,
                                            color: '#475569',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Collapse All
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Week-by-Week Accordion List (PURE REAL DATA ADDED BY ADMIN ONLY) */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
                            {(!selectedModule.weeks || selectedModule.weeks.length === 0) ? (
                                <div
                                    style={{
                                        backgroundColor: '#ffffff',
                                        borderRadius: '10px',
                                        border: '1px dashed #cbd5e1',
                                        padding: '48px 24px',
                                        textAlign: 'center',
                                        color: '#64748b'
                                    }}
                                >
                                    <FiBookOpen size={30} style={{ color: '#94a3b8', marginBottom: '12px' }} />
                                    <h3 style={{ margin: '0 0 6px 0', fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                                        No weekly curriculum materials published yet
                                    </h3>
                                    <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>
                                        Weekly lecture overviews and learning materials for this module will appear here as soon as they are published by faculty administration.
                                    </p>
                                </div>
                            ) : (
                                selectedModule.weeks.map((week) => {
                                    const isExpanded = !!expandedWeeks[week.id];

                                    return (
                                        <div
                                            key={week.id}
                                            style={{
                                                backgroundColor: '#ffffff',
                                                borderRadius: '10px',
                                                border: '1px solid #e2e8f0',
                                                boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
                                                overflow: 'hidden'
                                            }}
                                        >
                                            {/* Accordion Week Header */}
                                            <div
                                                onClick={() => toggleWeek(week.id)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '12px',
                                                    padding: '16px 24px',
                                                    cursor: 'pointer',
                                                    userSelect: 'none',
                                                    borderBottom: isExpanded ? '1px solid #f1f5f9' : 'none',
                                                    backgroundColor: '#ffffff'
                                                }}
                                            >
                                                {/* Circular toggle icon matching screenshot */}
                                                <div
                                                    style={{
                                                        width: '28px',
                                                        height: '28px',
                                                        borderRadius: '50%',
                                                        backgroundColor: '#e2e8f0',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        color: '#475569',
                                                        flexShrink: 0,
                                                        transition: 'transform 0.2s ease',
                                                        transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)'
                                                    }}
                                                >
                                                    <FiChevronDown size={17} strokeWidth={2.4} />
                                                </div>

                                                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>
                                                    WEEK {week.week_number} - {week.week_title}
                                                </h3>
                                            </div>

                                            {/* Expanded Week Content */}
                                            {isExpanded && (
                                                <div style={{ padding: '24px 28px 32px 28px' }}>
                                                    {/* Lavender / Lilac Card with 4px Dark Purple Left Border */}
                                                    <div
                                                        style={{
                                                            backgroundColor: '#fae8ff',
                                                            borderLeft: '4px solid #86198f',
                                                            borderRadius: '3px 8px 8px 3px',
                                                            padding: '24px 28px',
                                                            marginBottom: '26px'
                                                        }}
                                                    >
                                                        <h4
                                                            style={{
                                                                fontSize: '1.28rem',
                                                                fontWeight: 800,
                                                                color: '#3b0764',
                                                                margin: '0 0 12px 0',
                                                                lineHeight: 1.3
                                                            }}
                                                        >
                                                            {week.lecture_title}
                                                        </h4>
                                                        {week.lecture_description && (
                                                            <p
                                                                style={{
                                                                    fontSize: '0.94rem',
                                                                    color: '#475569',
                                                                    margin: 0,
                                                                    lineHeight: 1.65
                                                                }}
                                                            >
                                                                {week.lecture_description}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Learning Materials List with Blue PDF Badge */}
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                        {(!week.materials || week.materials.length === 0) ? (
                                                            <div style={{ color: '#94a3b8', fontSize: '0.88rem', fontStyle: 'italic', padding: '6px 0' }}>
                                                                No documents attached for this week yet.
                                                            </div>
                                                        ) : (
                                                            week.materials.map((mat) => (
                                                                <div
                                                                    key={mat.id}
                                                                    onClick={() => setPreviewMaterial(mat)}
                                                                    style={{
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'space-between',
                                                                        padding: '8px 12px',
                                                                        borderRadius: '8px',
                                                                        cursor: 'pointer',
                                                                        transition: 'background-color 0.15s ease'
                                                                    }}
                                                                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f1f5f9'; }}
                                                                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                                                                >
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                                                        <PdfBadge />
                                                                        <span style={{ fontSize: '0.96rem', fontWeight: 500, color: '#334155' }}>
                                                                            {mat.title}
                                                                        </span>
                                                                    </div>

                                                                    <span style={{ fontSize: '0.78rem', color: '#0284c7', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                        <FiDownload size={13} />
                                                                        <span>Open / Download</span>
                                                                    </span>
                                                                </div>
                                                            ))
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Material Modal */}
            {previewMaterial && (
                <div
                    className="admin-modal-overlay"
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(15, 23, 42, 0.45)',
                        backdropFilter: 'none',
                        WebkitBackdropFilter: 'none',
                        zIndex: 99999,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '20px'
                    }}
                    onClick={() => setPreviewMaterial(null)}
                >
                    <div
                        className="modal-box-spring"
                        style={{
                            backgroundColor: '#ffffff',
                            borderRadius: '16px',
                            maxWidth: '640px',
                            width: '100%',
                            boxShadow: '0 20px 45px rgba(0,0,0,0.25)',
                            overflow: 'hidden'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ padding: '18px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f8fafc' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <PdfBadge />
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                                        {previewMaterial.title}
                                    </h3>
                                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                                        Official University PDF Course Material
                                    </span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPreviewMaterial(null)}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        <div style={{ padding: '28px 24px', textAlign: 'center' }}>
                            <h4 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                                {previewMaterial.title}
                            </h4>
                            <p style={{ color: '#64748b', fontSize: '0.9rem', maxWidth: '440px', margin: '0 auto 24px auto', lineHeight: 1.6 }}>
                                Academic lecture material published by university administration for your enrolled module.
                            </p>

                            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                <a
                                    href={getAssetUrl(previewMaterial.file_url)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        backgroundColor: '#0284c7',
                                        color: '#ffffff',
                                        padding: '10px 22px',
                                        borderRadius: '8px',
                                        fontWeight: 600,
                                        fontSize: '0.9rem',
                                        textDecoration: 'none'
                                    }}
                                >
                                    <FiExternalLink size={16} />
                                    <span>Open Document</span>
                                </a>

                                <a
                                    href={getAssetUrl(previewMaterial.file_url)}
                                    download={`${previewMaterial.title}.pdf`}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        backgroundColor: '#f1f5f9',
                                        color: '#334155',
                                        padding: '10px 20px',
                                        borderRadius: '8px',
                                        fontWeight: 600,
                                        fontSize: '0.9rem',
                                        textDecoration: 'none'
                                    }}
                                >
                                    <FiDownload size={16} />
                                    <span>Download PDF</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UniversityModules;
