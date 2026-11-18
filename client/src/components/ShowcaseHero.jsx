import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    FiSearch,
    FiAward,
    FiPlay,
    FiCheckCircle,
    FiBookOpen,
    FiTrendingUp,
    FiStar,
    FiUsers,
    FiShield,
    FiArrowRight,
    FiLayers,
    FiZap
} from 'react-icons/fi';

const HERO_DATA = {
    kicker: 'PREMIER TECH & CREATIVE ACADEMY',
    backgroundUrl: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    trendingTags: ['React 19', 'Next.js', 'Cloud DevOps', 'Python AI', 'UI/UX Design'],
    stats: [
        { icon: FiBookOpen, label: 'Curriculum', val: '7 Core Tracks' },
        { icon: FiCheckCircle, label: 'Assessments', val: 'Interactive Quizzes' },
        { icon: FiAward, label: 'Credentials', val: 'Verified Certificates' },
        { icon: FiZap, label: 'Access', val: 'Instant Enrollment' }
    ]
};

const ShowcaseHero = () => {
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e, customTerm) => {
        if (e) e.preventDefault();
        const term = (customTerm || search).trim();
        if (term) {
            navigate('/courses', { state: { search: term } });
        }
    };

    return (
        <section
            className="showcase-hero-container"
            style={{
                backgroundColor: '#0b1329',
                backgroundImage: `linear-gradient(135deg, rgba(11, 19, 41, 0.94) 0%, rgba(11, 19, 41, 0.82) 48%, rgba(11, 19, 41, 0.50) 100%), url(${HERO_DATA.backgroundUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative',
                width: '100%',
                overflow: 'hidden',
                paddingTop: '120px',
                paddingBottom: '70px',
                minHeight: '88vh',
                display: 'flex',
                alignItems: 'center'
            }}
        >
            <div style={{
                maxWidth: '1280px',
                width: '100%',
                margin: '0 auto',
                padding: '0 24px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '48px',
                alignItems: 'center',
                position: 'relative',
                zIndex: 5
            }}>
                {/* LEFT COLUMN: Hero Copy, Search Bar, Trending Tags, and Stats */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    {/* Glowing Top Kicker Badge */}
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: 'rgba(59, 130, 246, 0.15)',
                        border: '1px solid rgba(147, 197, 253, 0.35)',
                        backdropFilter: 'blur(10px)',
                        padding: '6px 14px',
                        borderRadius: '9999px',
                        marginBottom: '18px'
                    }}>
                        <span style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: '#10b981',
                            boxShadow: '0 0 10px #10b981'
                        }} />
                        <span style={{
                            color: '#93c5fd',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            letterSpacing: '0.12em',
                            textTransform: 'uppercase'
                        }}>
                            {HERO_DATA.kicker}
                        </span>
                    </div>

                    {/* Main Headline */}
                    <h1 style={{
                        color: '#ffffff',
                        fontFamily: 'var(--font-heading)',
                        fontSize: 'clamp(2.2rem, 4vw, 3.5rem)',
                        fontWeight: 800,
                        lineHeight: 1.15,
                        margin: '0 0 16px',
                        letterSpacing: '-0.02em',
                        textShadow: '0 4px 20px rgba(0, 0, 0, 0.5)'
                    }}>
                        Master High-Impact Tech Skills.{' '}
                        <span style={{
                            background: 'linear-gradient(135deg, #60a5fa 0%, #38bdf8 50%, #facc15 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            display: 'inline-block'
                        }}>
                            Launch Your Future.
                        </span>
                    </h1>

                    {/* Better, Comprehensive Platform Description */}
                    <p style={{
                        color: '#cbd5e1',
                        fontSize: 'clamp(1rem, 1.25vw, 1.12rem)',
                        lineHeight: 1.65,
                        maxWidth: '580px',
                        margin: '0 0 24px',
                        textShadow: '0 2px 8px rgba(0, 0, 0, 0.4)'
                    }}>
                        Accelerate your career with university-caliber courses, hands-on video curriculum, interactive quiz assessments, and verified career credentials led by expert instructors.
                    </p>

                    {/* Integrated Glass Search Pill */}
                    <form
                        onSubmit={(e) => handleSearch(e)}
                        style={{
                            width: '100%',
                            maxWidth: '540px',
                            display: 'flex',
                            alignItems: 'center',
                            background: 'rgba(255, 255, 255, 0.98)',
                            backdropFilter: 'blur(16px)',
                            borderRadius: '9999px',
                            padding: '6px 8px 6px 20px',
                            boxShadow: '0 16px 36px rgba(0, 0, 0, 0.35)',
                            marginBottom: '14px',
                            border: '1px solid rgba(255, 255, 255, 0.8)'
                        }}
                    >
                        <FiSearch size={18} color="#64748b" style={{ marginRight: '10px', flexShrink: 0 }} />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="What do you want to master today? (e.g. React, Python)"
                            style={{
                                flex: 1,
                                background: 'transparent',
                                border: 'none',
                                outline: 'none',
                                fontSize: '0.94rem',
                                color: '#0f172a',
                                padding: '8px 0',
                                fontFamily: 'inherit'
                            }}
                        />
                        <button
                            type="submit"
                            style={{
                                background: '#f59e0b',
                                color: '#0f172a',
                                fontWeight: 700,
                                fontSize: '0.88rem',
                                border: 'none',
                                borderRadius: '9999px',
                                padding: '10px 24px',
                                cursor: 'pointer',
                                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                                boxShadow: '0 4px 14px rgba(245, 158, 11, 0.35)'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'none'}
                        >
                            Search
                        </button>
                    </form>

                    {/* Quick Trending Keyword Pills */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap',
                        marginBottom: '26px',
                        fontSize: '0.78rem',
                        color: '#94a3b8'
                    }}>
                        <span style={{ fontWeight: 600, color: '#cbd5e1' }}>Trending:</span>
                        {HERO_DATA.trendingTags.map((tag) => (
                            <button
                                key={tag}
                                type="button"
                                onClick={() => handleSearch(null, tag)}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.10)',
                                    border: '1px solid rgba(255, 255, 255, 0.18)',
                                    color: '#f1f5f9',
                                    padding: '3px 10px',
                                    borderRadius: '9999px',
                                    cursor: 'pointer',
                                    fontSize: '0.76rem',
                                    fontWeight: 500,
                                    transition: 'all 0.15s ease'
                                }}
                                onMouseOver={(e) => {
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.22)';
                                    e.currentTarget.style.color = '#ffffff';
                                }}
                                onMouseOut={(e) => {
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.10)';
                                    e.currentTarget.style.color = '#f1f5f9';
                                }}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '32px' }}>
                        <Link
                            to="/courses"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '10px',
                                background: '#ffffff',
                                color: '#0f172a',
                                fontWeight: 700,
                                fontSize: '0.92rem',
                                padding: '9px 12px 9px 24px',
                                borderRadius: '9999px',
                                textDecoration: 'none',
                                boxShadow: '0 10px 24px rgba(0, 0, 0, 0.25)',
                                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'none'}
                        >
                            <span>Explore Course Catalog</span>
                            <span style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '50%',
                                background: '#2563eb',
                                color: '#ffffff',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <FiArrowRight size={13} />
                            </span>
                        </Link>

                        <a
                            href="/#about"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '11px 22px',
                                borderRadius: '9999px',
                                border: '1px solid rgba(255, 255, 255, 0.3)',
                                background: 'rgba(255, 255, 255, 0.08)',
                                color: '#ffffff',
                                fontSize: '0.88rem',
                                fontWeight: 600,
                                textDecoration: 'none',
                                backdropFilter: 'blur(10px)',
                                transition: 'all 0.2s'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)';
                                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.5)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
                            }}
                        >
                            How EduFlow Works
                        </a>
                    </div>

                    {/* Trust & Capability Metrics */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                        gap: '14px',
                        width: '100%',
                        maxWidth: '580px',
                        borderTop: '1px solid rgba(255, 255, 255, 0.15)',
                        paddingTop: '20px'
                    }}>
                        {HERO_DATA.stats.map((s, idx) => {
                            const Icon = s.icon;
                            return (
                                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '8px',
                                        background: 'rgba(255, 255, 255, 0.12)',
                                        color: '#60a5fa',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}>
                                        <Icon size={16} />
                                    </span>
                                    <div>
                                        <strong style={{ display: 'block', color: '#ffffff', fontSize: '0.82rem', fontWeight: 700 }}>
                                            {s.val}
                                        </strong>
                                        <small style={{ color: '#94a3b8', fontSize: '0.72rem' }}>
                                            {s.label}
                                        </small>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* RIGHT COLUMN: Modern Floating Glassmorphic Spotlight Card (The "Things") */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative'
                }}>
                    {/* Top Floating Badge */}
                    <div style={{
                        position: 'absolute',
                        top: '-16px',
                        right: '12px',
                        background: 'rgba(15, 23, 42, 0.85)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        backdropFilter: 'blur(12px)',
                        color: '#ffffff',
                        padding: '6px 14px',
                        borderRadius: '9999px',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
                        zIndex: 10
                    }}>
                        <FiStar size={13} fill="#fbbf24" color="#fbbf24" />
                        <span>4.9 / 5.0 Rating (4,800+ Students)</span>
                    </div>

                    {/* Main Glassmorphic Showcase Spotlight Card */}
                    <div style={{
                        background: 'rgba(15, 23, 42, 0.78)',
                        border: '1px solid rgba(255, 255, 255, 0.18)',
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)',
                        borderRadius: '20px',
                        padding: '28px',
                        boxShadow: '0 24px 60px -12px rgba(0, 0, 0, 0.55)',
                        width: '100%',
                        maxWidth: '430px',
                        color: '#ffffff',
                        position: 'relative'
                    }}>
                        {/* Header: Live Badge & Ribbon */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                                <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.08em', color: '#6ee7b7' }}>
                                    FEATURED SHOWCASE
                                </span>
                            </div>
                            <span style={{
                                background: '#2563eb',
                                color: '#ffffff',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                padding: '3px 9px',
                                borderRadius: '4px'
                            }}>
                                Best Seller
                            </span>
                        </div>

                        {/* Course Preview */}
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 10px', lineHeight: 1.35, color: '#ffffff' }}>
                            React 19 & Next.js Full-Stack Masterclass
                        </h3>
                        <p style={{ fontSize: '0.84rem', color: '#cbd5e1', lineHeight: 1.5, margin: '0 0 18px' }}>
                            Master Server Components (RSC), Server Actions, and full-stack edge deployments with Docker and Railway.
                        </p>

                        {/* Included Features Checklist */}
                        <div style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '12px',
                            padding: '14px 16px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            marginBottom: '20px',
                            fontSize: '0.8rem',
                            color: '#e2e8f0'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiCheckCircle size={14} color="#10b981" />
                                <span>Interactive Quizzes & Instant Grading</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiCheckCircle size={14} color="#10b981" />
                                <span>Lesson-Level Q&A with Instructor Badges</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiAward size={14} color="#f59e0b" />
                                <span>Authentic Shareable Certificate</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <FiZap size={14} color="#38bdf8" />
                                <span>Demo Checkout with Instant Coupons</span>
                            </div>
                        </div>

                        {/* Bottom CTA Row inside Card */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255, 255, 255, 0.12)', paddingTop: '16px' }}>
                            <div>
                                <span style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    Special Offer
                                </span>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                                    <strong style={{ fontSize: '1.25rem', color: '#ffffff', fontWeight: 800 }}>$49.99</strong>
                                    <span style={{ fontSize: '0.82rem', color: '#94a3b8', textDecoration: 'line-through' }}>$89.99</span>
                                </div>
                            </div>

                            <Link
                                to="/courses/1"
                                style={{
                                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                                    color: '#ffffff',
                                    textDecoration: 'none',
                                    fontWeight: 700,
                                    fontSize: '0.84rem',
                                    padding: '8px 18px',
                                    borderRadius: '8px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)',
                                    transition: 'all 0.15s ease'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
                                onMouseOut={(e) => e.currentTarget.style.transform = 'none'}
                            >
                                <span>View Course</span>
                                <FiArrowRight size={13} />
                            </Link>
                        </div>
                    </div>

                    {/* Bottom Floating Badge */}
                    <div style={{
                        position: 'absolute',
                        bottom: '-14px',
                        left: '12px',
                        background: 'rgba(15, 23, 42, 0.85)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        backdropFilter: 'blur(12px)',
                        color: '#ffffff',
                        padding: '6px 14px',
                        borderRadius: '9999px',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
                        zIndex: 10
                    }}>
                        <FiShield size={13} color="#10b981" />
                        <span>Instant Auto-Enrollment on Free Courses</span>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ShowcaseHero;
