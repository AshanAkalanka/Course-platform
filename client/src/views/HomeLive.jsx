import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import Alert from '../components/Alert';
import CourseCard from '../components/CourseCard';
import MaterialIcon from '../components/MaterialIcon';
import ShowcaseHero from '../components/ShowcaseHero';
import CalendarWidget from '../components/CalendarWidget';
import FAQSection from '../components/FAQSection';
import { CourseCardSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/useAuth';
import {
    FiArrowRight,
    FiAward,
    FiTrendingUp,
    FiBriefcase,
    FiCpu,
    FiDatabase,
    FiCode,
    FiMonitor,
    FiCompass,
    FiGlobe,
    FiBookOpen,
    FiMessageSquare,
    FiZap,
    FiClock,
    FiUsers,
    FiImage,
    FiCheckCircle
} from 'react-icons/fi';

const CATEGORY_ICONS = {
    'Web Development': FiCode,
    'Software Engineering': FiMonitor,
    'Computer Science': FiCode,
    'Information Technology': FiMonitor,
    'Data Science': FiDatabase,
    'Artificial Intelligence': FiCpu,
    'Business': FiBriefcase,
    'Design': FiCompass,
    'Languages': FiGlobe
};

const HomeLive = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [learning, setLearning] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');
    const [activeBannerTab, setActiveBannerTab] = useState('All');

    useEffect(() => {
        const loadCatalog = async () => {
            try {
                const [coursesResponse, categoriesResponse] = await Promise.all([
                    api.get('/courses'),
                    api.get('/courses/categories')
                ]);
                setCourses(coursesResponse.data);
                setCategories(categoriesResponse.data);
            } catch (error) {
                setErrorMessage(getErrorMessage(error));
            } finally {
                setLoading(false);
            }
        };

        void loadCatalog();
    }, []);

    useEffect(() => {
        if (!user || user.role === 'admin') {
            setLearning([]);
            return;
        }

        api.get('/progress/my-courses')
            .then((response) => setLearning(response.data))
            .catch(() => setLearning([]));
    }, [user]);

    const levels = useMemo(
        () => [...new Set(courses.map((course) => course.level).filter(Boolean))],
        [courses]
    );

    const currentCourse = learning[0];

    // Filter courses for Banner track tabs based on REAL website data
    const bannerCourses = useMemo(() => {
        if (activeBannerTab === 'All') return courses.slice(0, 4);
        return courses
            .filter(c => (c.category && c.category.toLowerCase().includes(activeBannerTab.toLowerCase())) ||
                         (c.title && c.title.toLowerCase().includes(activeBannerTab.toLowerCase())) ||
                         (c.level && c.level.toLowerCase().includes(activeBannerTab.toLowerCase())))
            .slice(0, 4);
    }, [courses, activeBannerTab]);

    // Distinct category tabs from real categories in database
    const bannerTabs = useMemo(() => {
        const tabs = ['All'];
        categories.forEach(c => {
            if (c && !tabs.includes(c)) tabs.push(c);
        });
        return tabs.slice(0, 6);
    }, [categories]);

    return (
        <div className="home-page-wrapper" style={{ position: 'relative', width: '100%', overflowX: 'hidden', fontFamily: 'var(--font-body)', background: '#ffffff' }}>
            <ShowcaseHero />

            {/* 1. Explore Categories Pills (Seamless white background with generous spacing from hero separator line) */}
            {categories.length > 0 && (
                <section style={{ background: '#ffffff', width: '100%', padding: '48px 0 36px' }}>
                    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#0f172a', margin: 0, fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}>
                                Explore Categories
                            </h2>
                            <Link to="/courses" style={{ color: '#0066ff', fontSize: '0.84rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                View all <FiArrowRight size={13} />
                            </Link>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                            {categories.map((cat) => {
                                const IconComponent = CATEGORY_ICONS[cat] || FiBookOpen;
                                return (
                                    <Link
                                        key={cat}
                                        to="/courses"
                                        state={{ category: cat }}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '8px 18px',
                                            borderRadius: '9999px',
                                            background: '#ffffff',
                                            border: '1px solid #cbd5e1',
                                            color: '#334155',
                                            fontSize: '0.84rem',
                                            fontWeight: 600,
                                            textDecoration: 'none',
                                            transition: 'all 0.15s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.borderColor = '#0066ff';
                                            e.currentTarget.style.color = '#0066ff';
                                            e.currentTarget.style.background = '#eff6ff';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.borderColor = '#cbd5e1';
                                            e.currentTarget.style.color = '#334155';
                                            e.currentTarget.style.background = '#ffffff';
                                        }}
                                    >
                                        <IconComponent size={14} />
                                        <span>{cat}</span>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Interactive Feature Details Description (Matching Website Theme) */}
                        <div
                            style={{
                                marginTop: '22px',
                                padding: '18px 22px',
                                background: '#f8fafc',
                                borderRadius: '16px',
                                border: '1px solid #e2e8f0',
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                                gap: '20px',
                                alignItems: 'center'
                            }}
                        >
                            {/* AI Chat Detail */}
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                <div
                                    style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '50%',
                                        backgroundColor: '#eff6ff',
                                        color: '#0066ff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                        marginTop: '2px'
                                    }}
                                >
                                    <FiZap size={16} />
                                </div>
                                <div style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55 }}>
                                    <span style={{ fontWeight: 700, color: '#0f172a' }}>24/7 AI Learning Mentor: </span>
                                    <span>Ask course concepts anytime, debug programming code with live syntax formatting, and review degree syllabi with auto-saved chat history. </span>
                                    <Link
                                        to="/ai-tutor"
                                        style={{
                                            color: '#0066ff',
                                            fontWeight: 600,
                                            textDecoration: 'none',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '3px',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        <span>Chat with AI</span>
                                        <FiArrowRight size={12} />
                                    </Link>
                                </div>
                            </div>

                            {/* Real-Time Messaging Detail */}
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                <div
                                    style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '50%',
                                        backgroundColor: '#eff6ff',
                                        color: '#0066ff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                        marginTop: '2px'
                                    }}
                                >
                                    <FiMessageSquare size={16} />
                                </div>
                                <div style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55 }}>
                                    <span style={{ fontWeight: 700, color: '#0f172a' }}>Real-Time Campus Lounge: </span>
                                    <span>Connect directly with instructors, create student study circles, and collaborate with whiteboard photo sharing via live Socket.IO messaging. </span>
                                    <Link
                                        to="/messages"
                                        style={{
                                            color: '#0066ff',
                                            fontWeight: 600,
                                            textDecoration: 'none',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '3px',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        <span>Open Messages</span>
                                        <FiArrowRight size={12} />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            <main style={{ position: 'relative' }}>
                <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 20px' }}>
                    <Alert type="error" message={errorMessage} />
                </div>

                {/* 2. FULL-WIDTH LIGHT BLUE BANNER (Per User Request & Screenshot) */}
                <section style={{
                    width: '100vw',
                    position: 'relative',
                    left: '50%',
                    right: '50%',
                    marginLeft: '-50vw',
                    marginRight: '-50vw',
                    background: '#f0f7ff',
                    borderTop: '1px solid #dbeafe',
                    borderBottom: '1px solid #dbeafe',
                    padding: '48px 0',
                    marginBottom: '52px'
                }}>
                    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 20px' }}>
                        {/* Header Row: Title/Subtitle on Left, Explore programs button on Right */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '22px' }}>
                            <div>
                                <h2 style={{
                                    fontFamily: 'var(--font-heading)',
                                    fontSize: 'clamp(1.4rem, 2.5vw, 1.9rem)',
                                    fontWeight: 700,
                                    margin: '0 0 6px',
                                    color: '#0f172a'
                                }}>
                                    Get job-ready for an in-demand career
                                </h2>
                                <p style={{ margin: 0, fontSize: '0.92rem', color: '#475569' }}>
                                    No prior experience needed to get started with verified certificates.
                                </p>
                            </div>

                            {/* Explore programs Button (Aligned to Top Right) */}
                            <Link
                                to="/courses"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    background: '#2563eb',
                                    color: '#ffffff',
                                    fontWeight: 700,
                                    fontSize: '0.86rem',
                                    padding: '10px 22px',
                                    borderRadius: '9999px',
                                    textDecoration: 'none',
                                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                                    flexShrink: 0,
                                    transition: 'all 0.15s ease'
                                }}
                            >
                                <span>Explore programs</span>
                                <FiArrowRight size={14} />
                            </Link>
                        </div>

                        {/* Banner Filter Tabs Row */}
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '28px' }}>
                            {bannerTabs.map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setActiveBannerTab(tab)}
                                    style={{
                                        border: '1px solid #cbd5e1',
                                        padding: '7px 18px',
                                        borderRadius: '9999px',
                                        fontSize: '0.82rem',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        background: activeBannerTab === tab ? '#0f172a' : '#ffffff',
                                        color: activeBannerTab === tab ? '#ffffff' : '#334155',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* Banner Courses Grid (Shows REAL courses from DB) */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                            gap: '20px'
                        }}>
                            {(bannerCourses.length ? bannerCourses : courses.slice(0, 4)).map((course, idx) => (
                                <CourseCard key={course.id} course={course} index={idx} />
                            ))}
                        </div>
                    </div>
                </section>

                <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 20px' }}>
                    {/* 3. New and Popular 3-Column Grid (Shows REAL Course Catalog Data) */}
                    <section style={{ marginBottom: '52px' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', margin: '0 0 18px', fontFamily: 'var(--font-heading)' }}>
                            New and popular courses
                        </h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '20px' }}>
                            {/* Column 1: Most popular */}
                            <div style={{ background: '#f8fafc', borderRadius: '14px', padding: '18px', border: '1px solid #e2e8f0' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                    <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>Most popular</h3>
                                    <Link to="/courses" style={{ color: '#2563eb', fontSize: '0.8rem', fontWeight: 600 }}>Explore <FiArrowRight size={12} /></Link>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {courses.slice(0, 3).map((c, i) => (
                                        <Link key={c.id || i} to={`/courses/${c.id}`} style={{
                                            display: 'flex',
                                            gap: '12px',
                                            alignItems: 'center',
                                            background: '#ffffff',
                                            padding: '10px 12px',
                                            borderRadius: '8px',
                                            border: '1px solid #e2e8f0',
                                            textDecoration: 'none',
                                            color: 'inherit'
                                        }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '6px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                <FiAward size={18} color="#2563eb" />
                                            </div>
                                            <div style={{ overflow: 'hidden' }}>
                                                <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>{c.category || 'Course'}</span>
                                                <strong style={{ display: 'block', fontSize: '0.86rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.title}</strong>
                                                <span style={{ fontSize: '0.74rem', color: '#0284c7', fontWeight: 600 }}>{c.lesson_count || c.lessons?.length || 0} Lessons · {c.level || 'All levels'}</span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Column 2: Hot new releases */}
                            <div style={{ background: '#f8fafc', borderRadius: '14px', padding: '18px', border: '1px solid #e2e8f0' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                    <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>Hot new releases</h3>
                                    <Link to="/courses" style={{ color: '#2563eb', fontSize: '0.8rem', fontWeight: 600 }}>Explore <FiArrowRight size={12} /></Link>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {courses.slice(2, 5).map((c, i) => (
                                        <Link key={c.id || i} to={`/courses/${c.id}`} style={{
                                            display: 'flex',
                                            gap: '12px',
                                            alignItems: 'center',
                                            background: '#ffffff',
                                            padding: '10px 12px',
                                            borderRadius: '8px',
                                            border: '1px solid #e2e8f0',
                                            textDecoration: 'none',
                                            color: 'inherit'
                                        }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '6px', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                <FiTrendingUp size={18} color="#16a34a" />
                                            </div>
                                            <div style={{ overflow: 'hidden' }}>
                                                <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>{c.instructor || 'EduFlow'}</span>
                                                <strong style={{ display: 'block', fontSize: '0.86rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.title}</strong>
                                                <span style={{ fontSize: '0.74rem', color: '#059669', fontWeight: 600 }}>{c.lesson_count || c.lessons?.length || 0} Lessons · Certificate</span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Column 3: Featured Tracks */}
                            <div style={{ background: '#f8fafc', borderRadius: '14px', padding: '18px', border: '1px solid #e2e8f0' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                    <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>Specialized tracks</h3>
                                    <Link to="/courses" style={{ color: '#2563eb', fontSize: '0.8rem', fontWeight: 600 }}>Explore <FiArrowRight size={12} /></Link>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {courses.slice(1, 4).map((c, i) => (
                                        <Link key={c.id || i} to={`/courses/${c.id}`} style={{
                                            display: 'flex',
                                            gap: '12px',
                                            alignItems: 'center',
                                            background: '#ffffff',
                                            padding: '10px 12px',
                                            borderRadius: '8px',
                                            border: '1px solid #e2e8f0',
                                            textDecoration: 'none',
                                            color: 'inherit'
                                        }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '6px', background: '#faf5ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                <FiBookOpen size={18} color="#9333ea" />
                                            </div>
                                            <div style={{ overflow: 'hidden' }}>
                                                <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>{c.category || 'Curriculum'}</span>
                                                <strong style={{ display: 'block', fontSize: '0.86rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.title}</strong>
                                                <span style={{ fontSize: '0.74rem', color: '#7c3aed', fontWeight: 600 }}>Verified Completion Track</span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 4. Dashboard Grid: Latest Courses + Right-Side Corner Academic Calendar */}
                    <section className="home-courses-dashboard-layout" style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0, 1fr) 340px',
                        gap: '32px',
                        marginBottom: '64px',
                        alignItems: 'start'
                    }}>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', margin: 0, fontFamily: 'var(--font-heading)' }}>
                                    All Courses
                                </h2>
                                <Link to="/courses" style={{ color: '#2563eb', fontSize: '0.84rem', fontWeight: 600 }}>
                                    View full catalog <FiArrowRight size={13} />
                                </Link>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
                                {loading ? (
                                    Array.from({ length: 4 }).map((_, i) => <CourseCardSkeleton key={i} />)
                                ) : (
                                    courses.map((course, index) => (
                                        <CourseCard key={course.id} course={course} index={index} />
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Right-Side Corner Panel: My Learning & Academic Calendar */}
                        <aside className="home-learning-panel">
                            <div className="learning-panel-card">
                                <div className="section-heading-row compact">
                                    <h3>{user ? 'My Learning' : 'Start Learning'}</h3>
                                    {user && <Link to="/my-learning">See all</Link>}
                                </div>
                                {currentCourse ? (
                                    <>
                                        <div className="current-course">
                                            <span className="current-course-icon"><MaterialIcon name="school" /></span>
                                            <div>
                                                <strong>{currentCourse.title}</strong>
                                                <div className="course-progress"><i style={{ width: `${currentCourse.percentage}%` }} /></div>
                                                <small>{currentCourse.completedLessons} of {currentCourse.totalLessons} lessons · {currentCourse.percentage}%</small>
                                            </div>
                                        </div>
                                        <Link className="continue-learning" to={`/watch/${currentCourse.id}`}>
                                            <MaterialIcon name="play_arrow" filled /> Continue Learning
                                        </Link>
                                    </>
                                ) : user ? (
                                    <div className="learning-panel-empty"><MaterialIcon name="school" /><p>No enrolled courses yet.</p><Link to="/courses">Browse courses</Link></div>
                                ) : (
                                    <div className="learning-panel-empty"><MaterialIcon name="login" /><p>Sign in to enroll in courses and track your progress.</p><Link to="/login">Sign in</Link></div>
                                )}
                            </div>

                            <div className="learning-panel-card">
                                <div className="section-heading-row compact">
                                    <h3>Catalog Levels</h3>
                                    <Link to="/courses">View courses</Link>
                                </div>
                                {levels.length ? levels.map((level) => {
                                    const count = courses.filter((course) => course.level === level).length;
                                    return (
                                        <div className="catalog-level-row" key={level}>
                                            <span><MaterialIcon name="signal_cellular_alt" />{level}</span>
                                            <strong>{count}</strong>
                                        </div>
                                    );
                                }) : <div className="learning-panel-empty compact"><p>No course levels are available yet.</p></div>}
                            </div>

                            {/* Corner Academic Calendar Widget */}
                            <CalendarWidget />
                        </aside>
                    </section>

                    {/* 5. Unified About EduFlow LMS & Our Story Section */}
                    <section id="about" style={{ marginTop: '56px', borderTop: '1px solid #e2e8f0', paddingTop: '48px', marginBottom: '64px' }}>
                        <div className="editorial-banner-card" style={{
                            borderRadius: '24px',
                            overflow: 'hidden',
                            background: '#ffffff',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 10px 30px -10px rgba(15, 23, 42, 0.08)',
                            marginBottom: '40px'
                        }}>
                            <div className="editorial-banner-img-wrap" style={{ position: 'relative', height: '280px', width: '100%', overflow: 'hidden' }}>
                                <img
                                    src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2000&auto=format&fit=crop"
                                    alt="University campus students celebrating graduation"
                                    className="editorial-banner-img"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                <div className="editorial-banner-overlay" style={{
                                    position: 'absolute',
                                    inset: 0,
                                    background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.35) 0%, rgba(15, 23, 42, 0.82) 100%)'
                                }} />
                                <div className="editorial-banner-content" style={{
                                    position: 'absolute',
                                    bottom: '28px',
                                    left: '32px',
                                    right: '32px',
                                    color: '#ffffff'
                                }}>
                                    <span style={{
                                        display: 'inline-block',
                                        fontSize: '0.72rem',
                                        fontWeight: 800,
                                        letterSpacing: '0.12em',
                                        padding: '4px 12px',
                                        borderRadius: '9999px',
                                        background: 'rgba(255, 255, 255, 0.2)',
                                        backdropFilter: 'blur(8px)',
                                        color: '#ffffff',
                                        marginBottom: '10px'
                                    }}>
                                        ACCREDITED EXCELLENCE
                                    </span>
                                    <h3 style={{
                                        fontFamily: 'var(--font-heading)',
                                        fontSize: 'clamp(1.5rem, 3vw, 2.1rem)',
                                        fontWeight: 800,
                                        letterSpacing: '-0.02em',
                                        color: '#ffffff',
                                        margin: '0 0 6px'
                                    }}>
                                        Learn Without Boundaries.
                                    </h3>
                                    <p style={{
                                        fontSize: '0.95rem',
                                        color: 'rgba(255, 255, 255, 0.9)',
                                        margin: 0,
                                        maxWidth: '680px',
                                        lineHeight: 1.5
                                    }}>
                                        Join a global network of ambitious builders, creators, and technologists.
                                    </p>
                                </div>
                            </div>

                            <div className="editorial-narrative-row" style={{
                                display: 'grid',
                                gridTemplateColumns: 'minmax(200px, 1fr) minmax(300px, 2.2fr)',
                                gap: '36px',
                                padding: '36px 36px 40px',
                                alignItems: 'start'
                            }}>
                                <div className="narrative-title-col">
                                    <p style={{
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        letterSpacing: '0.12em',
                                        textTransform: 'uppercase',
                                        color: '#2563eb',
                                        margin: '0 0 8px'
                                    }}>
                                        Unmistakable style and rigor
                                    </p>
                                    <h3 style={{
                                        fontFamily: 'var(--font-heading)',
                                        fontSize: '1.9rem',
                                        fontWeight: 800,
                                        letterSpacing: '-0.02em',
                                        color: '#0f172a',
                                        margin: '0 0 14px'
                                    }}>
                                        OUR STORY
                                    </h3>
                                    <div style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        background: '#f8fafc',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        padding: '6px 12px',
                                        fontSize: '0.78rem',
                                        color: '#475569',
                                        fontWeight: 600
                                    }}>
                                        <MaterialIcon name="verified" style={{ color: '#2563eb' }} /> Verified Platform
                                    </div>
                                </div>
                                <div className="narrative-body-col">
                                    <p style={{
                                        fontWeight: 700,
                                        color: '#0f172a',
                                        marginBottom: '12px',
                                        fontSize: '1.12rem',
                                        lineHeight: 1.5,
                                        fontFamily: 'var(--font-heading)'
                                    }}>
                                        A Connected Learning Management System For Modern Education
                                    </p>
                                    <p style={{ fontSize: '0.92rem', lineHeight: 1.7, color: '#334155', margin: '0 0 12px' }}>
                                        EduFlow is an all-in-one LMS built to streamline online education. From curriculum planning and admin enrollment approvals to lesson tracking, study notes, downloadable course materials, and verifiable certificates.
                                    </p>
                                    <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: '#64748b', margin: 0 }}>
                                        EduFlow LMS was founded to solve a fundamental disconnect in modern online education: video catalogs without structured accountability. We engineered a platform that unites continuous progress analytics, verifiable cryptographic certificate minting, and direct lesson attachments into one seamless experience.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* LMS Feature Pillars */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '18px' }}>
                            <div style={{
                                padding: '24px',
                                background: '#ffffff',
                                borderRadius: '16px',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 4px 14px rgba(0,0,0,0.03)',
                                transition: 'all 0.2s ease'
                            }}>
                                <span style={{ color: '#2563eb', fontSize: '24px', display: 'inline-block', marginBottom: '12px' }}>
                                    <MaterialIcon name="school" />
                                </span>
                                <h4 style={{ margin: '0 0 8px', fontSize: '1.02rem', fontWeight: 700, color: '#0f172a', fontFamily: 'var(--font-heading)' }}>
                                    Curriculum & Syllabus
                                </h4>
                                <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b', lineHeight: 1.6 }}>
                                    Step-by-step modular lesson sequences with embedded video playback, lesson order, and rich instructional notes.
                                </p>
                            </div>
                            <div style={{
                                padding: '24px',
                                background: '#ffffff',
                                borderRadius: '16px',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 4px 14px rgba(0,0,0,0.03)',
                                transition: 'all 0.2s ease'
                            }}>
                                <span style={{ color: '#059669', fontSize: '24px', display: 'inline-block', marginBottom: '12px' }}>
                                    <MaterialIcon name="monitoring" />
                                </span>
                                <h4 style={{ margin: '0 0 8px', fontSize: '1.02rem', fontWeight: 700, color: '#0f172a', fontFamily: 'var(--font-heading)' }}>
                                    Progress & Gradebook
                                </h4>
                                <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b', lineHeight: 1.6 }}>
                                    Real-time percentage calculations and completed lesson tracking automatically recorded to your personal student profile.
                                </p>
                            </div>
                            <div style={{
                                padding: '24px',
                                background: '#ffffff',
                                borderRadius: '16px',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 4px 14px rgba(0,0,0,0.03)',
                                transition: 'all 0.2s ease'
                            }}>
                                <span style={{ color: '#7c3aed', fontSize: '24px', display: 'inline-block', marginBottom: '12px' }}>
                                    <MaterialIcon name="folder_open" />
                                </span>
                                <h4 style={{ margin: '0 0 8px', fontSize: '1.02rem', fontWeight: 700, color: '#0f172a', fontFamily: 'var(--font-heading)' }}>
                                    Course Materials
                                </h4>
                                <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b', lineHeight: 1.6 }}>
                                    Download official study guides, code repositories, lecture slides, and notices directly within the lesson player.
                                </p>
                            </div>
                            <div style={{
                                padding: '24px',
                                background: '#ffffff',
                                borderRadius: '16px',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 4px 14px rgba(0,0,0,0.03)',
                                transition: 'all 0.2s ease'
                            }}>
                                <span style={{ color: '#ea580c', fontSize: '24px', display: 'inline-block', marginBottom: '12px' }}>
                                    <MaterialIcon name="workspace_premium" />
                                </span>
                                <h4 style={{ margin: '0 0 8px', fontSize: '1.02rem', fontWeight: 700, color: '#0f172a', fontFamily: 'var(--font-heading)' }}>
                                    Verifiable Certificates
                                </h4>
                                <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b', lineHeight: 1.6 }}>
                                    Earn official graduation credentials with a unique cryptographic verification ID and one-click PDF print export.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* 6. Frequently Asked Questions Accordion */}
                    <FAQSection />
                </div>
            </main>
        </div>
    );
};

export default HomeLive;
