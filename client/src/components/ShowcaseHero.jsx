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
    backgroundUrl: 'https://images.unsplash.com/photo-1566296314736-6eaac1ca0cb9?q=80&w=1228&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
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
        e.preventDefault();
        if (search.trim()) {
            navigate('/courses', { state: { search: search.trim() } });
        }
    };

    return (
        <section
            className="showcase-hero-container"
            style={{
                backgroundColor: '#0b1329',
                backgroundImage: `linear-gradient(to right, rgba(11, 19, 41, 0.90) 0%, rgba(11, 19, 41, 0.65) 52%, rgba(11, 19, 41, 0.25) 100%), url(${HERO_DATA.backgroundUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative',
                width: '100%',
                overflow: 'hidden'
            }}
        >
            <div className="showcase-hero-inner">
                {/* Left Side: Clean text directly on hero without dark box container */}
                <div className="showcase-hero-content-clean">
                    <div className="showcase-kicker-badge" style={{ borderColor: HERO_DATA.colorTheme }}>
                        <span className="kicker-pulse" style={{ background: HERO_DATA.colorTheme }} />
                        <span style={{ letterSpacing: '0.08em', fontWeight: 600 }}>{HERO_DATA.kicker}</span>
                    </div>

                    <h1 className="showcase-title keyframe-slide-in" style={{ fontFamily: 'var(--font-heading)' }}>
                        {HERO_DATA.title}
                    </h1>

                    <p className="showcase-desc keyframe-slide-in" style={{ fontFamily: 'var(--font-body)' }}>
                        {HERO_DATA.description}
                    </p>

                    {/* Integrated Search Bar with 9999px Pill Style */}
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
                    <div className="showcase-action-group">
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
