import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import {
    FiAward,
    FiCheckCircle,
    FiBookOpen,
    FiUsers,
    FiShield,
    FiGlobe,
    FiHelpCircle,
    FiExternalLink
} from 'react-icons/fi';

const Footer = () => {
    const { user } = useAuth();

    return (
        <footer className="site-footer" style={{
            background: '#0a0f1d',
            color: '#94a3b8',
            paddingTop: '64px',
            paddingBottom: '32px',
            borderTop: '1px solid #1e293b'
        }}>
            <div className="footer-inner" style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
                {/* Main Top Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '48px',
                    marginBottom: '48px',
                    alignItems: 'start'
                }}>
                    {/* Brand Column with Long Comprehensive Description */}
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

                        {/* Extended Rich Description */}
                        <p style={{
                            fontSize: '0.88rem',
                            lineHeight: 1.7,
                            color: '#94a3b8',
                            margin: '0 0 20px'
                        }}>
                            EduFlow is a modern connected learning management ecosystem dedicated to accessible, university-caliber technical education. Master software engineering, cloud architecture, system design, and AI through production-ready video curriculum, interactive quiz assessments, direct instructor mentorship, and verifiable cryptographic certificates.
                        </p>

                        {/* Feature Badges Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.78rem', color: '#cbd5e1' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <FiAward color="#38bdf8" size={14} />
                                <span>Verifiable Certificates</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <FiCheckCircle color="#34d399" size={14} />
                                <span>Free Auto-Enrollment</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <FiUsers color="#a78bfa" size={14} />
                                <span>Instructor Mentorship</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <FiShield color="#facc15" size={14} />
                                <span>Enterprise Grade Security</span>
                            </div>
                        </div>
                    </div>

                    {/* Column 1: Academic Curriculum */}
                    <div>
                        <h4 style={{ color: '#ffffff', fontSize: '0.98rem', fontWeight: 700, margin: '0 0 16px', letterSpacing: '0.02em' }}>
                            Learning Tracks
                        </h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem' }}>
                            <li>
                                <Link to="/courses" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Full-Stack Web Development</Link>
                            </li>
                            <li>
                                <Link to="/courses" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Cloud DevOps & Kubernetes</Link>
                            </li>
                            <li>
                                <Link to="/courses" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Relational Database & SQL Analytics</Link>
                            </li>
                            <li>
                                <Link to="/courses" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>UI/UX & Digital Product Design</Link>
                            </li>
                            <li>
                                <Link to="/courses" style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}>Python Data Science & AI</Link>
                            </li>
                            <li>
                                <Link to="/courses" style={{ color: '#60a5fa', fontWeight: 600, textDecoration: 'none' }}>Explore All 14+ Tracks →</Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 2: Platform Features */}
                    <div>
                        <h4 style={{ color: '#ffffff', fontSize: '0.98rem', fontWeight: 700, margin: '0 0 16px', letterSpacing: '0.02em' }}>
                            Learning Platform
                        </h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem' }}>
                            <li>
                                <Link to="/courses" style={{ color: '#94a3b8', textDecoration: 'none' }}>Course Catalog & Search</Link>
                            </li>
                            <li>
                                <Link to="/verify" style={{ color: '#94a3b8', textDecoration: 'none' }}>Verify Certificate Portal</Link>
                            </li>
                            <li>
                                <a href="/#about" style={{ color: '#94a3b8', textDecoration: 'none' }}>How EduFlow LMS Works</a>
                            </li>
                            <li>
                                <a href="/#faq" style={{ color: '#94a3b8', textDecoration: 'none' }}>Frequently Asked Questions</a>
                            </li>
                            <li>
                                <Link to={user ? "/my-learning" : "/login"} style={{ color: '#94a3b8', textDecoration: 'none' }}>Student Progress & Notes</Link>
                            </li>
                            <li>
                                <Link to="/contact" style={{ color: '#94a3b8', textDecoration: 'none' }}>Help & Academic Support</Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Instructors & Roles */}
                    <div>
                        <h4 style={{ color: '#ffffff', fontSize: '0.98rem', fontWeight: 700, margin: '0 0 16px', letterSpacing: '0.02em' }}>
                            {user?.role === 'admin' ? 'Administration' : 'Instructors & Portals'}
                        </h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem' }}>
                            {user?.role === 'admin' ? (
                                <>
                                    <li><Link to="/admin" style={{ color: '#94a3b8', textDecoration: 'none' }}>Admin Overview</Link></li>
                                    <li><Link to="/admin/courses" style={{ color: '#94a3b8', textDecoration: 'none' }}>Course Management</Link></li>
                                    <li><Link to="/admin/lessons" style={{ color: '#94a3b8', textDecoration: 'none' }}>Lesson & Curriculum Studio</Link></li>
                                    <li><Link to="/admin/enrollments" style={{ color: '#94a3b8', textDecoration: 'none' }}>Student Enrollments</Link></li>
                                    <li><Link to="/admin/materials" style={{ color: '#94a3b8', textDecoration: 'none' }}>Downloadable Resources</Link></li>
                                    <li><Link to="/admin/users" style={{ color: '#94a3b8', textDecoration: 'none' }}>Instructors & Users</Link></li>
                                </>
                            ) : user?.role === 'instructor' ? (
                                <>
                                    <li><Link to="/admin" style={{ color: '#94a3b8', textDecoration: 'none' }}>Instructor Dashboard</Link></li>
                                    <li><Link to="/admin/courses" style={{ color: '#94a3b8', textDecoration: 'none' }}>My Authored Courses</Link></li>
                                    <li><Link to="/admin/lessons" style={{ color: '#94a3b8', textDecoration: 'none' }}>Upload Lessons & Videos</Link></li>
                                    <li><Link to="/admin/materials" style={{ color: '#94a3b8', textDecoration: 'none' }}>Attach Study Resources</Link></li>
                                    <li><Link to="/profile" style={{ color: '#94a3b8', textDecoration: 'none' }}>Instructor Profile</Link></li>
                                </>
                            ) : (
                                <>
                                    <li><Link to="/register" style={{ color: '#94a3b8', textDecoration: 'none' }}>Become an Instructor</Link></li>
                                    <li><Link to="/login" style={{ color: '#94a3b8', textDecoration: 'none' }}>Student Login</Link></li>
                                    <li><Link to="/register" style={{ color: '#94a3b8', textDecoration: 'none' }}>Create Free Student Account</Link></li>
                                    <li><a href="/#faq" style={{ color: '#94a3b8', textDecoration: 'none' }}>Instructor Teaching Guidelines</a></li>
                                    <li><Link to="/contact" style={{ color: '#94a3b8', textDecoration: 'none' }}>Partner with EduFlow</Link></li>
                                </>
                            )}
                        </ul>
                    </div>
                </div>

                {/* Bottom Separator & Details */}
                <div style={{
                    borderTop: '1px solid #1e293b',
                    paddingTop: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '16px',
                    fontSize: '0.82rem',
                    color: '#64748b'
                }}>
                    <div>
                        &copy; {new Date().getFullYear()} EduFlow LMS Inc. All rights reserved. Built for modern tech education.
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: '#10b981',
                            display: 'inline-block',
                            boxShadow: '0 0 8px #10b981'
                        }} />
                        <span style={{ color: '#cbd5e1' }}>All Systems Operational</span>
                        <span style={{ margin: '0 6px' }}>·</span>
                        <span>v2.4 Production</span>
                    </div>

                    <div style={{ display: 'flex', gap: '18px' }}>
                        <a href="/#about" style={{ color: '#64748b', textDecoration: 'none' }}>Privacy</a>
                        <a href="/#about" style={{ color: '#64748b', textDecoration: 'none' }}>Terms</a>
                        <a href="/#about" style={{ color: '#64748b', textDecoration: 'none' }}>Security</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
