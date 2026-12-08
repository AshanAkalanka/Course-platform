import { Link } from 'react-router-dom';
import {
    FiAward,
    FiUsers,
    FiGlobe,
    FiCheckCircle,
    FiArrowRight,
    FiBookOpen,
    FiLayers,
    FiShield
} from 'react-icons/fi';

const About = () => {
    return (
        <main className="about-editorial-page" style={{ backgroundColor: '#ffffff', minHeight: '100vh', paddingBottom: '90px' }}>
            {/* Top Luxury Architectural Banner matching Image 3 */}
            <div
                style={{
                    position: 'relative',
                    width: '100%',
                    height: '380px',
                    backgroundImage: 'url("https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1172&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D")',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center 40%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                }}
            >
                {/* Luxury Dark Film Overlay */}
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: 'rgba(15, 23, 42, 0.62)',
                        backdropFilter: 'blur(1px)'
                    }}
                />

                {/* Centered Majestically Spaced Title: ABOUT (Image 3) */}
                <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
                    <h1
                        style={{
                            fontFamily: 'var(--font-heading)',
                            fontSize: 'clamp(2.4rem, 4.5vw, 3.4rem)',
                            fontWeight: 600,
                            letterSpacing: '0.24em',
                            color: '#ffffff',
                            margin: 0,
                            textTransform: 'uppercase',
                            textShadow: '0 4px 18px rgba(0,0,0,0.4)'
                        }}
                    >
                        ABOUT
                    </h1>
                </div>
            </div>

            {/* Breadcrumb: HOME • ABOUT (Image 3) */}
            <div style={{ textAlign: 'center', padding: '28px 0 36px 0' }}>
                <span
                    style={{
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        letterSpacing: '0.18em',
                        color: '#64748b',
                        textTransform: 'uppercase'
                    }}
                >
                    <Link to="/" style={{ color: '#64748b', textDecoration: 'none' }}>HOME</Link>
                    {' • '}
                    <span style={{ color: '#0f172a' }}>ABOUT</span>
                </span>
            </div>

            {/* Main Editorial Narrative Container (Image 3) */}
            <div className="container" style={{ maxWidth: '860px', margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
                {/* Inspirational Academic Lead Statement */}
                <h2
                    style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: 'clamp(1.2rem, 2.2vw, 1.55rem)',
                        fontWeight: 500,
                        lineHeight: 1.65,
                        color: '#334155',
                        margin: '0 auto 40px auto',
                        maxWidth: '820px'
                    }}
                >
                    From centuries of profound scholarly heritage to contemporary digital engineering — empowering curious minds across Sri Lanka and worldwide.
                </h2>

                {/* Core Narrative Paragraphs with Elegant Spacing */}
                <div
                    style={{
                        fontSize: '0.96rem',
                        lineHeight: 1.85,
                        color: '#475569',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '24px',
                        textAlign: 'center',
                        maxWidth: '780px',
                        margin: '0 auto 60px auto'
                    }}
                >
                    <p style={{ margin: 0 }}>
                        Rooted in an unwavering dedication to intellectual discovery, pedagogical integrity, and the democratization of quality education, EduFlow is passionate about transforming learning into an inspiring, barrier-free endeavor.
                    </p>

                    <p style={{ margin: 0 }}>
                        From the historic lecture halls of Sri Lanka's leading universities to modern digital learning ecosystems, every curriculum pathway is meticulously curated. We empower students, researchers, and professionals to master foundational sciences, modern software engineering, and strategic enterprise management while cultivating the critical thinking necessary to solve global challenges.
                    </p>

                    <p style={{ margin: 0 }}>
                        By harmonizing university degree modules with verifiable digital credentials, interactive faculty mentorship, and dynamic real-time discourse, we strive to build an educational sanctuary where academic heritage and modern innovation converge to redefine the art of lifelong learning.
                    </p>
                </div>

                {/* Subtle Divider */}
                <div style={{ width: '60px', height: '2px', backgroundColor: '#e2e8f0', margin: '0 auto 56px auto' }} />

                {/* 3 Pillars of Distinction (with pure React Icons only) */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: '28px',
                        textAlign: 'left',
                        marginBottom: '64px'
                    }}
                >
                    <div
                        style={{
                            padding: '28px 24px',
                            borderRadius: '12px',
                            border: '1px solid #f1f5f9',
                            backgroundColor: '#f8fafc',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
                        }}
                    >
                        <div
                            style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '10px',
                                backgroundColor: '#eff6ff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: '16px'
                            }}
                        >
                            <FiAward size={22} color="#0066ff" />
                        </div>
                        <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#0f172a', margin: '0 0 8px 0' }}>
                            Academic Rigor
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.6, margin: 0 }}>
                            Curricula aligned with verified degree syllabi, structured weekly lecture overviews, and official course materials.
                        </p>
                    </div>

                    <div
                        style={{
                            padding: '28px 24px',
                            borderRadius: '12px',
                            border: '1px solid #f1f5f9',
                            backgroundColor: '#f8fafc',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
                        }}
                    >
                        <div
                            style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '10px',
                                backgroundColor: '#f0fdf4',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: '16px'
                            }}
                        >
                            <FiUsers size={22} color="#059669" />
                        </div>
                        <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#0f172a', margin: '0 0 8px 0' }}>
                            Faculty & Peer Discourse
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.6, margin: 0 }}>
                            Direct communication channels with faculty lecturers, interactive study circles, and vibrant academic forums.
                        </p>
                    </div>

                    <div
                        style={{
                            padding: '28px 24px',
                            borderRadius: '12px',
                            border: '1px solid #f1f5f9',
                            backgroundColor: '#f8fafc',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
                        }}
                    >
                        <div
                            style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '10px',
                                backgroundColor: '#faf5ff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: '16px'
                            }}
                        >
                            <FiGlobe size={22} color="#7c3aed" />
                        </div>
                        <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#0f172a', margin: '0 0 8px 0' }}>
                            Global Excellence
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.6, margin: 0 }}>
                            Accredited technical, software engineering, and managerial competencies built for global career impact.
                        </p>
                    </div>
                </div>

                {/* Key Metric Numbers */}
                <div
                    style={{
                        padding: '36px 20px',
                        borderRadius: '14px',
                        border: '1px solid #e2e8f0',
                        backgroundColor: '#ffffff',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                        gap: '24px',
                        marginBottom: '56px'
                    }}
                >
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0066ff', letterSpacing: '-0.02em' }}>100%</div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b', marginTop: '4px' }}>Verifiable Certificates</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>50+</div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b', marginTop: '4px' }}>Degree & Skill Modules</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>-</div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b', marginTop: '4px' }}>Students & Alumni</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 800, color: '#059669', letterSpacing: '-0.02em' }}>24/7</div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b', marginTop: '4px' }}>Collaborative Community</div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
                    <Link
                        to="/courses"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            backgroundColor: '#0066ff',
                            color: '#ffffff',
                            padding: '12px 28px',
                            borderRadius: '9999px',
                            fontWeight: 600,
                            fontSize: '0.92rem',
                            textDecoration: 'none',
                            boxShadow: '0 4px 14px rgba(0, 102, 255, 0.3)'
                        }}
                    >
                        <span>Explore Courses</span>
                        <FiArrowRight size={15} />
                    </Link>

                    <Link
                        to="/contact"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            backgroundColor: '#f1f5f9',
                            color: '#334155',
                            padding: '12px 28px',
                            borderRadius: '9999px',
                            fontWeight: 600,
                            fontSize: '0.92rem',
                            textDecoration: 'none'
                        }}
                    >
                        <span>Contact Our Team</span>
                    </Link>
                </div>
            </div>
        </main>
    );
};

export default About;
