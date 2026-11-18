import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    FiSearch,
    FiAward,
    FiPlay,
    FiLayers,
    FiCheckCircle
} from 'react-icons/fi';

const HERO_DATA = {
    kicker: 'DIGITAL PRODUCT DESIGN & UI/UX',
    title: 'Craft Experiences That Millions Love.',
    description: 'Master user interaction, visual hierarchy, and design tokens for real-world products.',
    badge: 'Creative Excellence',
    colorTheme: '#3b82f6',
    backgroundUrl: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    stats: [
        { icon: FiLayers, label: 'Design Systems', val: 'Figma + React' },
        { icon: FiAward, label: 'Mentorship', val: '1-on-1 Reviews' },
        { icon: FiCheckCircle, label: 'Portfolio', val: 'Graduation Ready' }
    ]
};

const ShowcaseHero = () => {
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e) => {
        if (e) e.preventDefault();
        const term = search.trim();
        if (term) {
            navigate('/courses', { state: { search: term } });
        } else {
            navigate('/courses');
        }
    };

    return (
        <section
            className="showcase-hero-container"
            style={{
                backgroundImage: `url(${HERO_DATA.backgroundUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                position: 'relative',
                width: '100%',
                overflow: 'hidden',
                minHeight: '82vh',
                display: 'flex',
                alignItems: 'center'
            }}
        >
            <div className="showcase-hero-inner" style={{ maxWidth: '1280px', width: '100%', margin: '0 auto', padding: '80px 24px 60px' }}>
                {/* Left Side: Clean text directly on hero without color overlays */}
                <div className="showcase-hero-content-clean" style={{ maxWidth: '680px' }}>
                    <div className="showcase-kicker-badge" style={{ borderColor: HERO_DATA.colorTheme, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(8px)' }}>
                        <span className="kicker-pulse" style={{ background: HERO_DATA.colorTheme }} />
                        <span style={{ letterSpacing: '0.08em', fontWeight: 600 }}>{HERO_DATA.kicker}</span>
                    </div>

                    <h1 className="showcase-title keyframe-slide-in" style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: 'clamp(2.4rem, 4.2vw, 3.8rem)',
                        fontWeight: 800,
                        color: '#ffffff',
                        lineHeight: 1.15,
                        margin: '14px 0 16px',
                        textShadow: '0 2px 14px rgba(0, 0, 0, 0.95), 0 4px 32px rgba(0, 0, 0, 0.9)'
                    }}>
                        {HERO_DATA.title}
                    </h1>

                    <p className="showcase-desc keyframe-slide-in" style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: 'clamp(1rem, 1.25vw, 1.15rem)',
                        color: '#f8fafc',
                        lineHeight: 1.6,
                        margin: '0 0 28px',
                        textShadow: '0 2px 10px rgba(0, 0, 0, 0.9)'
                    }}>
                        {HERO_DATA.description}
                    </p>

                    {/* Integrated Search Bar with 9999px Capsule Pill Style */}
                    <form className="showcase-search-pill" onSubmit={handleSearch}>
                        <FiSearch size={18} className="search-pill-icon" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="What do you want to learn today?"
                            className="search-pill-input"
                        />
                        <button type="submit" className="search-pill-submit">
                            Search
                        </button>
                    </form>

                    {/* Action Buttons */}
                    <div className="showcase-action-group" style={{ display: 'flex', gap: '14px', alignItems: 'center', margin: '24px 0 36px', flexWrap: 'wrap' }}>
                        <Link to="/courses" className="btn-showcase-primary">
                            <span>Explore Catalog</span>
                            <span className="btn-circle-arrow">
                                <FiPlay size={12} />
                            </span>
                        </Link>
                        <a href="/#about" className="btn-showcase-outline">
                            How EduFlow Works
                        </a>
                    </div>

                    {/* Live Stats Row */}
                    <div className="showcase-stats-row">
                        {HERO_DATA.stats.map((s, idx) => {
                            const Icon = s.icon;
                            return (
                                <div key={idx} className="showcase-stat-item">
                                    <span className="stat-item-icon">
                                        <Icon size={16} />
                                    </span>
                                    <div>
                                        <strong>{s.val}</strong>
                                        <small>{s.label}</small>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ShowcaseHero;
