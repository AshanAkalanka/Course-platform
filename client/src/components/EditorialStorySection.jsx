import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle, FiAward, FiBookOpen } from 'react-icons/fi';

const EditorialStorySection = () => {
    return (
        <section className="editorial-story-root fade-up" style={{ margin: '80px 0' }}>
            {/* Split Editorial Story Showcase */}
            <div className="editorial-split-grid">
                <div className="editorial-media-column">
                    <img
                        src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1600&auto=format&fit=crop"
                        alt="Students collaborating in modern university library"
                        className="editorial-split-img"
                    />
                    <div className="editorial-floating-stat">
                        <strong>15,000+</strong>
                        <span>Graduated Students Across 40 Countries</span>
                    </div>
                </div>

                <div className="editorial-copy-column">
                    <p className="editorial-kicker">
                        Pioneering Modern Education
                    </p>
                    <h2 className="editorial-headline">
                        STYLISH & SUSTAINABLE LEARNING JOURNEYS
                    </h2>
                    <p className="editorial-paragraph">
                        We are an award-winning learning management collective designed for students and professionals seeking rigorous, deep mastery. Every course curriculum combines live video classrooms, downloadable study guides, and milestone tracking.
                    </p>
                    <p className="editorial-paragraph" style={{ marginTop: '14px' }}>
                        Our commitment is rooted in human-first mentorship, hands-on capstone engineering, and issuing officially accredited certificates with lifelong cryptographic verification.
                    </p>
                    <div style={{ marginTop: '32px' }}>
                        <Link to="/courses" className="editorial-text-link">
                            <span>EXPLORE ACADEMIC CURRICULUM</span>
                            <FiArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Wide Architectural Campus Banner with 'Our Story' Narrative */}
            <div className="editorial-banner-card" style={{ marginTop: '80px' }}>
                <div className="editorial-banner-img-wrap">
                    <img
                        src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2000&auto=format&fit=crop"
                        alt="Modern university campus amphitheater and courtyard"
                        className="editorial-banner-img"
                    />
                    <div className="editorial-banner-overlay" />
                    <div className="editorial-banner-content">
                        <span className="banner-tag-pill">ACCREDITED EXCELLENCE</span>
                        <h3>Learn Without Boundaries.</h3>
                        <p>Join a global network of ambitious builders, creators, and technologists.</p>
                    </div>
                </div>

                <div className="editorial-narrative-row">
                    <div className="narrative-title-col">
                        <p className="narrative-eyebrow">Unmistakable style and rigor</p>
                        <h3 className="narrative-heading">OUR STORY</h3>
                    </div>
                    <div className="narrative-body-col">
                        <p>
                            EduFlow LMS was founded to solve a fundamental disconnect in modern online education: video catalogs without structured accountability. We engineered a platform that unites continuous progress analytics, verifiable cryptographic certificate minting, and direct lesson attachments into one seamless experience.
                        </p>
                    </div>
                </div>
            </div>

            {/* Full-bleed Lifestyle Learning Banner */}
            <div className="lifestyle-callout-banner" style={{ marginTop: '80px' }}>
                <img
                    src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2000&auto=format&fit=crop"
                    alt="Creative learning space"
                    className="lifestyle-banner-bg"
                />
                <div className="lifestyle-banner-overlay" />
                <div className="lifestyle-banner-inner">
                    <span className="lifestyle-kicker">EDUFLOW DIGITAL ACCESS</span>
                    <h2 className="lifestyle-title">
                        Empower Your Mind.<br />Achieve Measurable Mastery.
                    </h2>
                    <p className="lifestyle-desc">
                        Access structured lesson sequences, interactive player notes, and lifetime certificates across desktop, tablet, and mobile.
                    </p>
                    <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                        <Link to="/courses" className="btn-lifestyle-cta">
                            <span>Browse All Courses</span>
                            <FiArrowRight size={15} />
                        </Link>
                        <a href="/#about" className="btn-lifestyle-ghost">
                            LMS Philosophy
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default EditorialStorySection;
