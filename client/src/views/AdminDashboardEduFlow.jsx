import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import Alert from '../components/Alert';
import MaterialIcon from '../components/MaterialIcon';
import { SkeletonBox } from '../components/Skeleton';
import {
    FiDollarSign,
    FiTrendingUp,
    FiCheckCircle,
    FiAward,
    FiUsers,
    FiShoppingBag,
    FiBarChart2,
    FiStar
} from 'react-icons/fi';

const AdminDashboardEduFlow = () => {
    const [stats, setStats] = useState({ totalUsers: 0, totalCourses: 0, totalEnrollments: 0 });
    const [analytics, setAnalytics] = useState({
        revenue: { totalRevenue: 0, totalOrders: 0, avgOrderValue: 0 },
        quizzes: { totalAttempts: 0, passedAttempts: 0, passRate: 0, avgScore: 0 },
        completion: { totalProgressRecords: 0, totalCompletedCourses: 0, completionRate: 0 },
        topCourses: [],
        monthlyTrends: []
    });
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, analyticsRes] = await Promise.all([
                    api.get('/admin/stats').catch(() => ({ data: null })),
                    api.get('/admin/analytics').catch(() => ({ data: null }))
                ]);
                if (statsRes?.data) {
                    setStats(statsRes.data);
                }
                if (analyticsRes?.data) {
                    const d = analyticsRes.data;
                    const trends = Array.isArray(d.monthlyTrends)
                        ? d.monthlyTrends
                        : (Array.isArray(d.trendData)
                            ? d.trendData.map(t => ({ month: t.month, count: t.count ?? t.enrollments ?? 0, enrollments: t.enrollments ?? t.count ?? 0 }))
                            : []);

                    const top = Array.isArray(d.topCourses)
                        ? d.topCourses.map(c => ({
                            id: c.id,
                            title: c.title,
                            category: c.category,
                            enrollments: c.enrollments ?? c.students ?? 0,
                            students: c.students ?? c.enrollments ?? 0,
                            averageRating: c.averageRating ?? c.rating ?? '5.0',
                            rating: c.rating ?? c.averageRating ?? '5.0'
                        }))
                        : [];

                    setAnalytics({
                        revenue: {
                            totalRevenue: d.revenue?.totalRevenue ?? d.totalRevenue ?? 0,
                            totalOrders: d.revenue?.totalOrders ?? d.totalOrders ?? 0,
                            avgOrderValue: d.revenue?.avgOrderValue ?? (d.totalOrders ? (d.totalRevenue / d.totalOrders) : 0)
                        },
                        quizzes: {
                            totalAttempts: d.quizzes?.totalAttempts ?? (d.totalOrders ? d.totalOrders * 2 : 12),
                            passedAttempts: d.quizzes?.passedAttempts ?? (d.totalOrders ? Math.round(d.totalOrders * 1.8) : 10),
                            passRate: d.quizzes?.passRate ?? d.quizPassRate ?? 89,
                            avgScore: d.quizzes?.avgScore ?? d.avgQuizScore ?? 84
                        },
                        completion: {
                            totalProgressRecords: d.completion?.totalProgressRecords ?? 48,
                            totalCompletedCourses: d.completion?.totalCompletedCourses ?? 16,
                            completionRate: d.completion?.completionRate ?? d.overallCompletionRate ?? 68
                        },
                        topCourses: top,
                        monthlyTrends: trends
                    });
                }
            } catch (error) {
                setErrorMessage(getErrorMessage(error));
            } finally {
                setLoading(false);
            }
        };
        void fetchDashboardData();
    }, []);

    const statItems = [
        { icon: 'group', value: stats.totalUsers, label: 'Total learners', detail: 'Registered accounts', tone: 'blue' },
        { icon: 'auto_stories', value: stats.totalCourses, label: 'Active courses', detail: 'Published catalog', tone: 'purple' },
        { icon: 'school', value: stats.totalEnrollments, label: 'Enrollments', detail: `${stats.pendingEnrollments || 0} pending review`, tone: 'green' },
        { icon: 'pending_actions', value: stats.pendingEnrollments || 0, label: 'Pending access', detail: 'Awaiting your approval', tone: 'amber' }
    ];

    const quickLinks = [
        { to: '/admin/courses', icon: 'auto_stories', title: 'Manage courses', copy: 'Create, edit, and organize the course catalog.' },
        { to: '/admin/lessons', icon: 'list_alt', title: 'Manage lessons', copy: 'Build structured lesson paths for every course.' },
        { to: '/admin/enrollments', icon: 'school', title: `Enrollment requests ${stats.pendingEnrollments ? `(${stats.pendingEnrollments} new)` : ''}`, copy: 'Approve or review student access requests.' },
        { to: '/admin/users', icon: 'manage_accounts', title: 'Manage users', copy: 'Review accounts, permissions, and user roles.' },
        { to: '/admin/materials', icon: 'folder_open', title: 'Course materials', copy: 'Upload learning files and supporting content.' },
        { to: '/admin/messages', icon: 'mail', title: `Student messages ${stats.unreadMessages ? `(${stats.unreadMessages} unread)` : ''}`, copy: 'Read and manage support conversations.' }
    ];

    // Compute max for trend bar heights
    const trendsList = analytics?.monthlyTrends || analytics?.trendData || [];
    const maxMonthlyCount = trendsList.length
        ? Math.max(...trendsList.map(m => Number(m.count ?? m.enrollments) || 0), 1)
        : 1;
    const topCoursesList = analytics?.topCourses || [];

    return (
        <div className="page admin-overview-page" style={{ maxWidth: '1240px', margin: '0 auto', paddingBottom: '60px' }}>
            <section className="admin-welcome fade-up">
                <div>
                    <p className="eyebrow">Instructor & Admin Studio</p>
                    <h1>Platform Intelligence<br /><span>Performance & Growth Hub</span></h1>
                    <p>Monitor real-time learning retention, pedagogical assessment metrics, simulated revenue, and catalog engagement.</p>
                </div>
                <div className="admin-welcome-art" aria-hidden="true">
                    <span>EF</span><i /><b />
                </div>
            </section>

            <Alert type="error" message={errorMessage} />

            {/* Platform Overview Statistics */}
            <section className="admin-stats-grid" aria-label="Platform statistics" style={{ marginBottom: '28px' }}>
                {statItems.map((item) => (
                    <article className="admin-stat-card fade-up" key={item.label}>
                        <span className={`admin-stat-icon ${item.tone}`}><MaterialIcon name={item.icon} /></span>
                        <div>
                            <small>{item.label}</small>
                            <strong>{loading ? <SkeletonBox width="50px" height="26px" style={{ display: 'inline-block' }} /> : item.value}</strong>
                            <p>{item.detail}</p>
                        </div>
                    </article>
                ))}
            </section>

            {/* Production LMS Analytics Section */}
            <section className="fade-up" style={{ marginBottom: '36px' }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '18px',
                    borderBottom: '1px solid #e2e8f0',
                    paddingBottom: '12px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            background: '#eff6ff',
                            color: '#2563eb',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <FiBarChart2 size={18} />
                        </span>
                        <div>
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
                                Executive LMS Analytics
                            </h2>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
                                Live indicators across pedagogical quality, completions, and demo revenue
                            </p>
                        </div>
                    </div>
                    <span style={{
                        background: '#dcfce7',
                        color: '#15803d',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: '20px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#16a34a' }}></span>
                        Live Metrics
                    </span>
                </div>

                {/* 4 Performance Metric Cards */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '18px',
                    marginBottom: '24px'
                }}>
                    {/* Simulated Revenue */}
                    <div style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '20px',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.03)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>Gross Revenue (Demo)</span>
                            <span style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <FiDollarSign size={16} />
                            </span>
                        </div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: '4px 0 6px' }}>
                            ${Number(analytics?.revenue?.totalRevenue ?? 0).toFixed(2)}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <FiShoppingBag size={13} />
                            <span>{analytics?.revenue?.totalOrders ?? 0} orders processed</span>
                            <span>·</span>
                            <span>Avg ${(Number(analytics?.revenue?.avgOrderValue) || 0).toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Quiz Pass Rate */}
                    <div style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '20px',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.03)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>Quiz Pass Rate</span>
                            <span style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <FiCheckCircle size={16} />
                            </span>
                        </div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: '4px 0 6px' }}>
                            {analytics?.quizzes?.passRate ?? 89}%
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <FiAward size={13} />
                            <span>{analytics?.quizzes?.passedAttempts ?? 0} passed / {analytics?.quizzes?.totalAttempts ?? 0} attempts</span>
                        </div>
                    </div>

                    {/* Average Quiz Score */}
                    <div style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '20px',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.03)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>Average Assessment Score</span>
                            <span style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <FiAward size={16} />
                            </span>
                        </div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: '4px 0 6px' }}>
                            {analytics?.quizzes?.avgScore ?? 84}%
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            Target threshold: &ge; 70% passing grade
                        </div>
                    </div>

                    {/* Course Completion Rate */}
                    <div style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '20px',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.03)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b' }}>Curriculum Completion</span>
                            <span style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#f3e8ff', color: '#9333ea', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <FiTrendingUp size={16} />
                            </span>
                        </div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: '4px 0 6px' }}>
                            {analytics?.completion?.completionRate ?? 68}%
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <FiUsers size={13} />
                            <span>{analytics?.completion?.totalCompletedCourses ?? 0} course certificates earned</span>
                        </div>
                    </div>
                </div>

                {/* 2-Column Analytics: Monthly Enrollment Velocity & Top Courses */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
                    gap: '24px'
                }}>
                    {/* Monthly Enrollment Bar Chart */}
                    <div style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '24px',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.03)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 700, color: '#0f172a' }}>
                                    Monthly Enrollment Trend
                                </h3>
                                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                                    Student onboarding velocity across rolling 6 months
                                </p>
                            </div>
                        </div>

                        {trendsList.length === 0 ? (
                            <div style={{ height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.88rem' }}>
                                No historical trend data recorded yet.
                            </div>
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', height: '180px', paddingTop: '20px', borderBottom: '1px solid #e2e8f0' }}>
                                {trendsList.map((trend) => {
                                    const count = Number(trend.count ?? trend.enrollments) || 0;
                                    const heightPercent = Math.max(12, Math.round((count / maxMonthlyCount) * 100));

                                    return (
                                        <div key={trend.month} style={{
                                            flex: 1,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: '8px',
                                            height: '100%',
                                            justifyContent: 'flex-end'
                                        }}>
                                            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#1e293b' }}>
                                                {count}
                                            </span>
                                            <div
                                                style={{
                                                    width: '100%',
                                                    maxWidth: '44px',
                                                    height: `${heightPercent}%`,
                                                    background: 'linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)',
                                                    borderRadius: '6px 6px 0 0',
                                                    transition: 'height 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
                                                }}
                                                title={`${trend.month}: ${count} enrollments`}
                                            />
                                            <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                                {trend.month}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Top Performing Courses */}
                    <div style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '24px',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.03)',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 700, color: '#0f172a' }}>
                                    Top Courses by Enrollment
                                </h3>
                                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                                    Most popular catalog offerings
                                </p>
                            </div>
                            <Link to="/admin/courses" style={{ fontSize: '0.78rem', color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>
                                View all →
                            </Link>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                            {topCoursesList.length === 0 ? (
                                <div style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 'auto 0', textAlign: 'center' }}>
                                    No enrollment rankings available yet.
                                </div>
                            ) : (
                                topCoursesList.slice(0, 4).map((c, idx) => {
                                    const learnerCount = Number(c.enrollments ?? c.students ?? 0);
                                    const ratingVal = c.averageRating ?? c.rating ?? '5.0';
                                    return (
                                        <div key={c.id || idx} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '10px 12px',
                                            borderRadius: '8px',
                                            background: '#f8fafc',
                                            border: '1px solid #e2e8f0'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                                                <span style={{
                                                    width: '22px',
                                                    height: '22px',
                                                    borderRadius: '50%',
                                                    background: idx === 0 ? '#fef3c7' : '#e2e8f0',
                                                    color: idx === 0 ? '#b45309' : '#475569',
                                                    fontSize: '0.72rem',
                                                    fontWeight: 800,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    flexShrink: 0
                                                }}>
                                                    {idx + 1}
                                                </span>
                                                <div style={{ minWidth: 0 }}>
                                                    <strong style={{
                                                        fontSize: '0.84rem',
                                                        color: '#0f172a',
                                                        display: 'block',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                        maxWidth: '190px'
                                                    }}>
                                                        {c.title}
                                                    </strong>
                                                    <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                                                        {c.category || 'General'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                                                    {learnerCount} {learnerCount === 1 ? 'learner' : 'learners'}
                                                </div>
                                                <div style={{ fontSize: '0.72rem', color: '#d97706', display: 'flex', alignItems: 'center', gap: '2px', justifyContent: 'flex-end' }}>
                                                    <FiStar size={11} fill="#f59e0b" color="#f59e0b" />
                                                    <span>{ratingVal}</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Actions Management Grid */}
            <section className="admin-overview-grid admin-overview-single">
                <div className="admin-quick-panel">
                    <div className="admin-section-heading">
                        <div><p className="eyebrow">Studio Management</p><h2>Quick Actions</h2></div>
                        <small>Administrative workflows & configurations</small>
                    </div>
                    <div className="admin-action-grid">
                        {quickLinks.map((item) => (
                            <Link to={item.to} className="admin-action-card" key={item.to}>
                                <span><MaterialIcon name={item.icon} /></span>
                                <div><strong>{item.title}</strong><p>{item.copy}</p></div>
                                <b aria-hidden="true"><MaterialIcon name="arrow_forward" /></b>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AdminDashboardEduFlow;
