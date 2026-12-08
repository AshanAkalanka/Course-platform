import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import {
    FiAward,
    FiCheckCircle,
    FiUsers,
    FiShield
} from 'react-icons/fi';

const Footer = () => {
    const { user } = useAuth();

    return (
        <footer className="site-footer" style={{
            background: '#0a0a0a',
            color: '#ffffff',
            paddingTop: '54px',
            paddingBottom: '36px',
            borderTop: '1px solid #1a1a1a'
        }}>
            <div className="footer-inner" style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
                {/* 4 Feature Badges IN ONE LINE */}
                <div className="footer-badges-row" style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '20px',
                    flexWrap: 'wrap',
                    paddingBottom: '32px',
                    marginBottom: '44px',
                    borderBottom: '1px solid #1a1a1a',
                    fontSize: '0.84rem',
                    color: '#e2e8f0'
                }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}>
                        <FiAward color="#38bdf8" size={17} />
                        <span style={{ fontWeight: 500 }}>Verifiable Certificates</span>
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}>
                        <FiCheckCircle color="#34d399" size={17} />
                        <span style={{ fontWeight: 500 }}>Free Auto-Enrollment</span>
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}>
                        <FiUsers color="#a78bfa" size={17} />
                        <span style={{ fontWeight: 500 }}>Instructor Mentorship</span>
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}>
                        <FiShield color="#facc15" size={17} />
                        <span style={{ fontWeight: 500 }}>Enterprise Grade Security</span>
                    </div>
                </div>

                {/* Main Top Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '48px',
                    marginBottom: '48px',
                    alignItems: 'start'
                }}>
                    {/* Brand Column with Description in White */}
                    <div style={{ maxWidth: '380px' }}>
                        <div className="footer-brand-header" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                            <img src="/logo.png" alt="EduFlow logo" style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', lineHeight: 1 }}>
                                    EduFlow
                                </h3>
                                <span style={{ fontSize: '0.72rem', color: '#60a5fa', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                                    Connected LMS Ecosystem
                                </span>
                            </div>
                        </div>

                        {/* Extended Rich Description in White */}
                        <p style={{
                            fontSize: '0.88rem',
                            lineHeight: 1.7,
                            color: '#ffffff',
                            margin: 0
                        }}>
                            EduFlow is a modern connected learning management ecosystem dedicated to accessible, university-caliber education. Master modern science, computing, business, design, and AI through production-ready video curriculum, interactive quiz assessments, direct instructor mentorship, and verifiable cryptographic certificates.
                        </p>
                    </div>

                    {/* Column 1: Academic Curriculum */}
                    <div>
                        <h4 style={{ color: '#ffffff', fontSize: '0.98rem', fontWeight: 700, margin: '0 0 16px', letterSpacing: '-0.01em' }}>
                            Learning Tracks
                        </h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem' }}>
                            <li>
                                <Link to="/courses" style={{ color: '#ffffff', textDecoration: 'none' }}>Full-Stack Web Development</Link>
                            </li>
                            <li>
                                <Link to="/courses" style={{ color: '#ffffff', textDecoration: 'none' }}>Cloud DevOps & Kubernetes</Link>
                            </li>
                            <li>
                                <Link to="/courses" style={{ color: '#ffffff', textDecoration: 'none' }}>Relational Database & SQL Analytics</Link>
                            </li>
                            <li>
                                <Link to="/courses" style={{ color: '#ffffff', textDecoration: 'none' }}>UI/UX & Digital Product Design</Link>
                            </li>
                            <li>
                                <Link to="/courses" style={{ color: '#ffffff', textDecoration: 'none' }}>Python Data Science & AI</Link>
                            </li>
                            <li>
                                <Link to="/courses" style={{ color: '#60a5fa', fontWeight: 600, textDecoration: 'none' }}>Explore All 14+ Tracks →</Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 2: Platform Features */}
                    <div>
                        <h4 style={{ color: '#ffffff', fontSize: '0.98rem', fontWeight: 700, margin: '0 0 16px', letterSpacing: '-0.01em' }}>
                            Learning Platform
                        </h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem' }}>
                            <li>
                                <Link to="/courses" style={{ color: '#ffffff', textDecoration: 'none' }}>Course Catalog & Search</Link>
                            </li>
                            <li>
                                <Link to="/verify" style={{ color: '#ffffff', textDecoration: 'none' }}>Verify Certificate Portal</Link>
                            </li>
                            <li>
                                <a href="/#about" style={{ color: '#ffffff', textDecoration: 'none' }}>How EduFlow LMS Works</a>
                            </li>
                            <li>
                                <a href="/#faq" style={{ color: '#ffffff', textDecoration: 'none' }}>Frequently Asked Questions</a>
                            </li>
                            <li>
                                <Link to={user ? "/my-learning" : "/login"} style={{ color: '#ffffff', textDecoration: 'none' }}>Student Progress & Notes</Link>
                            </li>
                            <li>
                                <Link to="/contact" style={{ color: '#ffffff', textDecoration: 'none' }}>Help & Academic Support</Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Instructors & Roles */}
                    <div>
                        <h4 style={{ color: '#ffffff', fontSize: '0.98rem', fontWeight: 700, margin: '0 0 16px', letterSpacing: '-0.01em' }}>
                            {user?.role === 'admin' ? 'Administration' : 'Instructors & Portals'}
                        </h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem' }}>
                            {user?.role === 'admin' ? (
                                <>
                                    <li><Link to="/admin" style={{ color: '#ffffff', textDecoration: 'none' }}>Admin Overview</Link></li>
                                    <li><Link to="/admin/courses" style={{ color: '#ffffff', textDecoration: 'none' }}>Course Management</Link></li>
                                    <li><Link to="/admin/lessons" style={{ color: '#ffffff', textDecoration: 'none' }}>Lesson & Curriculum Studio</Link></li>
                                    <li><Link to="/admin/enrollments" style={{ color: '#ffffff', textDecoration: 'none' }}>Student Enrollments</Link></li>
                                    <li><Link to="/admin/materials" style={{ color: '#ffffff', textDecoration: 'none' }}>Downloadable Resources</Link></li>
                                    <li><Link to="/admin/users" style={{ color: '#ffffff', textDecoration: 'none' }}>Instructors & Users</Link></li>
                                </>
                            ) : user?.role === 'instructor' ? (
                                <>
                                    <li><Link to="/admin" style={{ color: '#ffffff', textDecoration: 'none' }}>Instructor Dashboard</Link></li>
                                    <li><Link to="/admin/courses" style={{ color: '#ffffff', textDecoration: 'none' }}>My Authored Courses</Link></li>
                                    <li><Link to="/admin/lessons" style={{ color: '#ffffff', textDecoration: 'none' }}>Upload Lessons & Videos</Link></li>
                                    <li><Link to="/admin/materials" style={{ color: '#ffffff', textDecoration: 'none' }}>Attach Study Resources</Link></li>
                                    <li><Link to="/profile" style={{ color: '#ffffff', textDecoration: 'none' }}>Instructor Profile</Link></li>
                                </>
                            ) : (
                                <>
                                    <li><Link to="/register" style={{ color: '#ffffff', textDecoration: 'none' }}>Become an Instructor</Link></li>
                                    <li><Link to="/login" style={{ color: '#ffffff', textDecoration: 'none' }}>Student Login</Link></li>
                                    <li><Link to="/register" style={{ color: '#ffffff', textDecoration: 'none' }}>Create Free Student Account</Link></li>
                                    <li><a href="/#faq" style={{ color: '#ffffff', textDecoration: 'none' }}>Instructor Teaching Guidelines</a></li>
                                    <li><Link to="/contact" style={{ color: '#ffffff', textDecoration: 'none' }}>Partner with EduFlow</Link></li>
                                </>
                            )}
                        </ul>
                    </div>
                </div>

                {/* Bottom Separator & Details in White */}
                <div className="footer-bottom-row" style={{
                    borderTop: '1px solid #1a1a1a',
                    paddingTop: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '16px',
                    fontSize: '0.82rem',
                    color: '#ffffff'
                }}>
                    <div>
                        &copy; {new Date().getFullYear()} EduFlow LMS Inc. All rights reserved. Built for modern education.
                    </div>
                    <div style={{ display: 'flex', gap: '18px' }}>
                        <a href="/#about" style={{ color: '#ffffff', textDecoration: 'none' }}>Privacy</a>
                        <a href="/#about" style={{ color: '#ffffff', textDecoration: 'none' }}>Terms</a>
                        <a href="/#about" style={{ color: '#ffffff', textDecoration: 'none' }}>Security</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
