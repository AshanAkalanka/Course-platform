import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiGlobe } from 'react-icons/fi';

const POPULAR_TAGS = [
    'Business & Management',
    'Artificial Intelligence',
    'Science & Mathematics',
    'Digital Design',
    'Languages'
];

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

    const handleTagClick = (tag) => {
        navigate('/courses', { state: { search: tag } });
    };

    return (
        <section
            className="showcase-hero-container"
            style={{
                background: '#ffffff',
                backgroundImage: 'none',
                width: '100%',
                position: 'relative',
                overflow: 'hidden',
                minHeight: '72vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '145px 24px 45px',
                borderBottom: 'none',
                boxShadow: 'none'
            }}
        >
            <div
                className="showcase-hero-inner"
                style={{
                    maxWidth: '920px',
                    width: '100%',
                    margin: '0 auto',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center'
                }}
            >
                <div
                    className="showcase-hero-content-clean"
                    style={{
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center'
                    }}
                >
                    {/* Centered Kicker / Eyebrow with React Icon */}
                    <div
                        className="showcase-kicker-olee"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            color: '#475569',
                            fontSize: '0.88rem',
                            fontWeight: 600,
                            marginBottom: '20px',
                            letterSpacing: '0.01em'
                        }}
                    >
                        <FiGlobe size={15} color="#0066ff" />
                        <span>Built in Sri Lanka. Trusted by learners worldwide.</span>
                    </div>

                    {/* Centered Headline: Line 1 in one line, Bold Title Font, Increased Font Size */}
                    <h1
                        className="showcase-title"
                        style={{
                            fontFamily: 'var(--font-heading)',
                            fontSize: 'clamp(2.3rem, 3.8vw, 3.4rem)',
                            fontWeight: 800,
                            lineHeight: 1.22,
                            letterSpacing: '-0.025em',
                            color: '#0f172a',
                            margin: '0 auto 16px',
                            maxWidth: '980px',
                            textAlign: 'center',
                            textShadow: 'none'
                        }}
                    >
                        <span className="hero-title-line-1" style={{ display: 'inline-block' }}>
                            Transform future with <span style={{ color: '#0066ff' }}>quality education</span>
                        </span>
                        <br />
                        <span className="hero-title-line-2" style={{ display: 'inline-block', color: '#0f172a' }}>
                            and lifelong learning
                        </span>
                    </h1>

                    {/* Compact Subtitle / Small Description Font */}
                    <p
                        className="showcase-desc"
                        style={{
                            fontFamily: 'var(--font-body)',
                            fontSize: '0.88rem',
                            color: '#64748b',
                            lineHeight: 1.6,
                            maxWidth: '560px',
                            margin: '0 auto 28px',
                            textAlign: 'center',
                            textShadow: 'none'
                        }}
                    >
                        Explore accredited, expert-led courses across science, computing, business, and design with verifiable certificates and hands-on projects.
                    </p>

                    {/* Centered Pill Search Bar with Blue Search Button (Clean, Non-Clipping Placeholder) */}
                    <form
                        className="showcase-search-pill"
                        onSubmit={handleSearch}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            width: '100%',
                            maxWidth: '620px',
                            background: '#ffffff',
                            borderRadius: '9999px',
                            padding: '6px 8px 6px 20px',
                            boxShadow: '0 12px 32px -6px rgba(15, 23, 42, 0.08), 0 4px 12px -2px rgba(15, 23, 42, 0.04)',
                            border: '1.5px solid #e2e8f0',
                            margin: '0 auto 20px',
                            boxSizing: 'border-box'
                        }}
                    >
                        <FiSearch size={20} style={{ color: '#64748b', marginRight: '12px', flexShrink: 0 }} />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="What do you want to learn today?"
                            className="search-pill-input"
                            style={{
                                flex: 1,
                                background: 'transparent',
                                border: 'none',
                                outline: 'none',
                                fontSize: '0.96rem',
                                color: '#0f172a',
                                padding: '8px 0',
                                fontFamily: 'var(--font-body)'
                            }}
                        />
                        <button
                            type="submit"
                            className="search-pill-submit"
                            style={{
                                background: '#0066ff',
                                color: '#ffffff',
                                fontWeight: 600,
                                fontSize: '0.92rem',
                                border: 'none',
                                borderRadius: '9999px',
                                padding: '11px 28px',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 4px 14px rgba(0, 102, 255, 0.35)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                flexShrink: 0
                            }}
                        >
                            <span>Search</span>
                        </button>
                    </form>

                    {/* Popular Topic Chips */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            flexWrap: 'wrap',
                            marginTop: '4px'
                        }}
                    >
                        <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: 500 }}>Popular:</span>
                        {POPULAR_TAGS.map((tag) => (
                            <button
                                key={tag}
                                type="button"
                                onClick={() => handleTagClick(tag)}
                                style={{
                                    background: '#f8fafc',
                                    color: '#475569',
                                    fontSize: '0.8rem',
                                    fontWeight: 500,
                                    padding: '5px 14px',
                                    borderRadius: '9999px',
                                    border: '1px solid #e2e8f0',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#eff6ff';
                                    e.currentTarget.style.color = '#0066ff';
                                    e.currentTarget.style.borderColor = '#bfdbfe';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = '#f8fafc';
                                    e.currentTarget.style.color = '#475569';
                                    e.currentTarget.style.borderColor = '#e2e8f0';
                                }}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ShowcaseHero;
