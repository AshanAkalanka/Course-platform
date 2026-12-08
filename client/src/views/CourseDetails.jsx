import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import Alert from '../components/Alert';
import { useAuth } from '../context/useAuth';
import { getCourseImage, handleImageError, getAssetUrl } from '../utils/media';
import CourseCurriculum from '../components/course/CourseCurriculum';
import CourseMaterialsTab from '../components/course/CourseMaterialsTab';
import CourseReviews from '../components/course/CourseReviews';
import DemoCheckoutModal from '../components/checkout/DemoCheckoutModal';
import { CourseDetailsSkeleton } from '../components/Skeleton';
import {
    FiAward,
    FiStar,
    FiBookOpen,
    FiPlay,
    FiUsers,
    FiCheck,
    FiTag,
    FiCheckCircle,
    FiClock
} from 'react-icons/fi';

const CourseDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [course, setCourse] = useState(null);
    const [message, setMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [enrollmentStatus, setEnrollmentStatus] = useState(null); // null | 'pending' | 'approved' | 'rejected'
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [materials, setMaterials] = useState([]);
    const [expandedModules, setExpandedModules] = useState({});
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

    // Rating & Reviews State
    const [reviewsData, setReviewsData] = useState({ averageRating: 5.0, totalReviews: 0, reviews: [] });
    const [userRating, setUserRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [userComment, setUserComment] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);
    const [reviewSuccess, setReviewSuccess] = useState('');

    const loadReviews = async () => {
        try {
            const res = await api.get(`/reviews/course/${id}`);
            setReviewsData(res.data);
            if (user) {
                const myRev = res.data.reviews.find(r => r.user_id === user.id);
                if (myRev) {
                    setUserRating(myRev.rating);
                    setUserComment(myRev.comment || '');
                }
            }
        } catch {
            setReviewsData({ averageRating: 5.0, totalReviews: 0, reviews: [] });
        }
    };

    useEffect(() => {
        const loadPageData = async () => {
            try {
                const courseRequest = api.get(`/courses/${id}`);
                const statusRequest = user ? api.get('/enrollments/my-statuses') : Promise.resolve({ data: [] });
                const materialsRequest = user ? api.get(`/materials/${id}`).catch(() => ({ data: [] })) : Promise.resolve({ data: [] });
                const [courseResponse, statusResponse, materialsResponse] = await Promise.all([courseRequest, statusRequest, materialsRequest]);

                setCourse(courseResponse.data);
                const found = statusResponse.data.find(e => Number(e.course_id) === Number(id));
                setEnrollmentStatus(found ? found.status : null);
                setMaterials(materialsResponse.data || []);
            } catch (error) {
                setErrorMessage(getErrorMessage(error));
            }
        };

        void loadPageData();
        void loadReviews();
    }, [id, user]);

    const toggleModule = (index) => {
        setExpandedModules(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    const handleEnroll = async () => {
        try {
            setIsSubmitting(true);
            const res = await api.post('/enrollments', { course_id: id });
            const newStatus = res.data.status || (isPaid ? 'pending' : 'approved');
            setMessage(res.data.message || (newStatus === 'approved' ? 'Successfully enrolled! You can start learning.' : 'Enrollment request submitted. Awaiting approval.'));
            setErrorMessage('');
            setEnrollmentStatus(newStatus);
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!userRating) return;

        try {
            setSubmittingReview(true);
            setReviewSuccess('');
            const res = await api.post(`/reviews/course/${id}`, {
                rating: userRating,
                comment: userComment
            });
            setReviewSuccess(res.data.message || 'Review submitted successfully!');
            void loadReviews();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to submit review');
        } finally {
            setSubmittingReview(false);
        }
    };

    if (!course && !errorMessage) {
        return <CourseDetailsSkeleton />;
    }

    const courseImage = course ? getCourseImage(course) : '';
    const lessons = course?.lessons || [];
    const instructorName = course?.instructor || 'EduFlow Instructor';

    const isPaid = Number(course?.price) > 0;
    const currentPrice = isPaid ? Number(course.discount_price || course.price) : 0;
    const originalPrice = isPaid && Number(course.discount_price) > 0 ? Number(course.price) : null;
    const discountPercent = originalPrice && currentPrice ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100) : null;

    return (
        <div className="coursera-details-page" style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '115px 20px 80px',
            fontFamily: 'var(--font-body)'
        }}>
            <Alert type="success" message={message} />
            <Alert type="error" message={errorMessage} />

            {course ? (
                <div>
                    {/* Header Banner Row */}
                    <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '32px',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'linear-gradient(135deg, #0b1329 0%, #1e293b 100%)',
                        color: '#ffffff',
                        padding: '36px 32px',
                        borderRadius: '16px',
                        marginBottom: '36px',
                        boxShadow: '0 12px 36px rgba(11, 19, 41, 0.15)'
                    }}>
                        <div style={{ flex: '1 1 500px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                {course.category && (
                                    <span style={{
                                        background: '#2563eb',
                                        color: '#ffffff',
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        padding: '3px 10px',
                                        borderRadius: '4px'
                                    }}>
                                        {course.category}
                                    </span>
                                )}
                                {course.level && (
                                    <span style={{
                                        background: 'rgba(255, 255, 255, 0.15)',
                                        color: '#ffffff',
                                        fontSize: '0.75rem',
                                        fontWeight: 600,
                                        padding: '3px 10px',
                                        borderRadius: '4px'
                                    }}>
                                        {course.level}
                                    </span>
                                )}
                            </div>

                            <h1 style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)',
                                fontWeight: 700,
                                margin: '0 0 12px',
                                color: '#ffffff',
                                lineHeight: 1.25
                            }}>
                                {course.title}
                            </h1>

                            <p style={{
                                fontSize: '0.98rem',
                                color: '#cbd5e1',
                                lineHeight: 1.6,
                                maxWidth: '720px',
                                margin: '0 0 20px'
                            }}>
                                {course.description}
                            </p>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', fontSize: '0.86rem', color: '#94a3b8' }}>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#fbbf24', fontWeight: 700 }}>
                                    <FiStar size={15} fill="#fbbf24" color="#fbbf24" />
                                    <span>{reviewsData.averageRating}</span>
                                    <span style={{ color: '#cbd5e1', fontWeight: 400 }}>({reviewsData.totalReviews} {reviewsData.totalReviews === 1 ? 'review' : 'reviews'})</span>
                                </span>
                                <span>·</span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#93c5fd', fontWeight: 600 }}>
                                    <FiBookOpen size={14} />
                                    <span>{lessons.length} {lessons.length === 1 ? 'Lesson' : 'Lessons'}</span>
                                </span>
                                <span>·</span>
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                    <FiUsers size={14} />
                                    <span>{course.student_count || 0} Learners enrolled</span>
                                </span>
                            </div>
                        </div>

                        {/* Top Enrollment CTA Button Box */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: '220px' }}>
                            {user ? (
                                <>
                                    {(enrollmentStatus === 'approved' || user?.role === 'admin') && (
                                        <button
                                            type="button"
                                            className="btn-primary"
                                            onClick={() => navigate(`/watch/${course.id}`)}
                                            style={{
                                                padding: '12px 24px',
                                                fontSize: '0.95rem',
                                                fontWeight: 700,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '8px'
                                            }}
                                        >
                                            <FiPlay size={16} /> Go to Course Lessons
                                        </button>
                                    )}

                                    {enrollmentStatus === 'pending' && user?.role !== 'admin' && (
                                        <div style={{
                                            padding: '12px 20px',
                                            borderRadius: '8px',
                                            background: '#fef3c7',
                                            color: '#92400e',
                                            fontSize: '0.86rem',
                                            fontWeight: 600,
                                            textAlign: 'center',
                                            border: '1px solid #fde68a'
                                        }}>
                                            Enrollment Pending Approval
                                        </div>
                                    )}

                                    {(!enrollmentStatus || enrollmentStatus === 'rejected') && user?.role !== 'admin' && (
                                        <button
                                            type="button"
                                            className="btn-primary"
                                            onClick={() => isPaid ? setIsCheckoutOpen(true) : handleEnroll()}
                                            disabled={isSubmitting}
                                            style={{
                                                padding: '12px 24px',
                                                fontSize: '0.95rem',
                                                fontWeight: 700,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '8px'
                                            }}
                                        >
                                            {isPaid ? `Enroll Now · $${currentPrice.toFixed(2)}` : (isSubmitting ? 'Requesting...' : 'Enroll for Free')}
                                        </button>
                                    )}
                                </>
                            ) : (
                                <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={() => navigate('/login')}
                                    style={{
                                        padding: '12px 24px',
                                        fontSize: '0.95rem',
                                        fontWeight: 700
                                    }}
                                >
                                    Sign In to Enroll
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Main Two-Column Layout */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0, 1fr) 340px',
                        gap: '36px',
                        alignItems: 'start'
                    }} className="coursera-details-grid">
                        {/* LEFT COLUMN: Overview, Syllabus, Certificate info, Reviews */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                            {/* Course Image Preview */}
                            {courseImage && (
                                <div style={{
                                    borderRadius: '12px',
                                    overflow: 'hidden',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
                                    maxHeight: '380px'
                                }}>
                                    <img
                                        src={courseImage}
                                        alt={course.title}
                                        onError={handleImageError}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                    />
                                </div>
                            )}

                            {/* Modular Syllabus Curriculum Component */}
                            <CourseCurriculum
                                lessons={lessons}
                                expandedModules={expandedModules}
                                toggleModule={toggleModule}
                            />

                            {/* Career Certificate Callout */}
                            <div style={{
                                background: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                borderRadius: '12px',
                                padding: '24px 28px',
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '18px'
                            }}>
                                <div style={{
                                    width: '44px',
                                    height: '44px',
                                    borderRadius: '8px',
                                    background: '#eff6ff',
                                    color: '#2563eb',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    <FiAward size={24} />
                                </div>
                                <div>
                                    <h4 style={{
                                        fontSize: '1.02rem',
                                        fontWeight: 700,
                                        color: '#0f172a',
                                        margin: '0 0 6px',
                                        fontFamily: 'var(--font-heading)'
                                    }}>
                                        Earn a career certificate
                                    </h4>
                                    <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569', lineHeight: 1.6 }}>
                                        Complete all lessons to earn an authentic, verifiable certificate to showcase on LinkedIn or your resume.
                                    </p>
                                </div>
                            </div>

                            {/* Modular Materials Component */}
                            <CourseMaterialsTab materials={materials} />

                            {/* Modular Reviews Component */}
                            <CourseReviews
                                user={user}
                                enrollmentStatus={enrollmentStatus}
                                reviewsData={reviewsData}
                                userRating={userRating}
                                setUserRating={setUserRating}
                                hoverRating={hoverRating}
                                setHoverRating={setHoverRating}
                                userComment={userComment}
                                setUserComment={setUserComment}
                                submittingReview={submittingReview}
                                reviewSuccess={reviewSuccess}
                                handleSubmitReview={handleSubmitReview}
                            />
                        </div>

                        {/* RIGHT COLUMN: Pricing Card + Instructor & Info */}
                        <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {/* Course Pricing Box */}
                            <div style={{
                                background: '#ffffff',
                                borderRadius: '12px',
                                border: '1px solid #e2e8f0',
                                padding: '24px',
                                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '8px' }}>
                                    <span style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a' }}>
                                        {isPaid ? `$${currentPrice.toFixed(2)}` : 'FREE'}
                                    </span>
                                    {originalPrice && (
                                        <span style={{ fontSize: '1.05rem', color: '#94a3b8', textDecoration: 'line-through' }}>
                                            ${originalPrice.toFixed(2)}
                                        </span>
                                    )}
                                    {discountPercent && (
                                        <span style={{
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            background: '#dcfce7',
                                            color: '#15803d',
                                            padding: '2px 8px',
                                            borderRadius: '4px'
                                        }}>
                                            {discountPercent}% OFF
                                        </span>
                                    )}
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#b45309', fontSize: '0.78rem', fontWeight: 600, marginBottom: '16px' }}>
                                    <FiClock size={13} />
                                    <span>Special showcase launch pricing</span>
                                </div>

                                {user ? (
                                    <>
                                        {(enrollmentStatus === 'approved' || user?.role === 'admin') ? (
                                            <button
                                                type="button"
                                                className="btn-primary"
                                                onClick={() => navigate(`/watch/${course.id}`)}
                                                style={{ width: '100%', padding: '12px', fontSize: '0.95rem', fontWeight: 700 }}
                                            >
                                                Go to Course Lessons
                                            </button>
                                        ) : enrollmentStatus === 'pending' ? (
                                            <div style={{
                                                padding: '10px',
                                                background: '#fef3c7',
                                                color: '#92400e',
                                                borderRadius: '8px',
                                                textAlign: 'center',
                                                fontSize: '0.84rem',
                                                fontWeight: 600
                                            }}>
                                                Enrollment Pending Approval
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                className="btn-primary"
                                                onClick={() => isPaid ? setIsCheckoutOpen(true) : handleEnroll()}
                                                disabled={isSubmitting}
                                                style={{ width: '100%', padding: '12px', fontSize: '0.95rem', fontWeight: 700 }}
                                            >
                                                {isPaid ? 'Enroll with Demo Checkout' : (isSubmitting ? 'Requesting...' : 'Enroll for Free')}
                                            </button>
                                        )}
                                    </>
                                ) : (
                                    <button
                                        type="button"
                                        className="btn-primary"
                                        onClick={() => navigate('/login')}
                                        style={{ width: '100%', padding: '12px', fontSize: '0.95rem', fontWeight: 700 }}
                                    >
                                        Sign In to Enroll
                                    </button>
                                )}

                                {/* Value perks */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px', fontSize: '0.84rem', color: '#475569' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiCheckCircle size={15} color="#16a34a" /> Lifetime access to all {lessons.length} lessons
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiCheckCircle size={15} color="#16a34a" /> Interactive quizzes & pass certifications
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiCheckCircle size={15} color="#16a34a" /> Lesson Q&A thread with instructor badges
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiCheckCircle size={15} color="#16a34a" /> Shareable verified course certificate
                                    </div>
                                </div>

                                {/* Promo teaser */}
                                <div style={{
                                    marginTop: '16px',
                                    padding: '10px 12px',
                                    background: '#eff6ff',
                                    borderRadius: '8px',
                                    border: '1px dashed #93c5fd',
                                    fontSize: '0.78rem',
                                    color: '#1e40af'
                                }}>
                                    <FiTag size={12} style={{ marginRight: '4px' }} />
                                    Use code <strong>PROMO50</strong> for 50% discount or <strong>FREE100</strong> for 100% off in demo checkout!
                                </div>
                            </div>

                            <div style={{
                                background: '#ffffff',
                                borderRadius: '12px',
                                border: '1px solid #e2e8f0',
                                padding: '24px',
                                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)'
                            }}>
                                <h4 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#0f172a', margin: '0 0 14px', fontFamily: 'var(--font-heading)' }}>
                                    Instructor
                                </h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '8px' }}>
                                    {course.instructor_profile_image ? (
                                        <img
                                            src={getAssetUrl(course.instructor_profile_image)}
                                            alt={instructorName}
                                            style={{
                                                width: '44px',
                                                height: '44px',
                                                borderRadius: '50%',
                                                objectFit: 'cover'
                                            }}
                                        />
                                    ) : (
                                        <div style={{
                                            width: '44px',
                                            height: '44px',
                                            borderRadius: '50%',
                                            background: '#2563eb',
                                            color: '#ffffff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 800,
                                            fontSize: '1.1rem'
                                        }}>
                                            {instructorName.charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <h5 style={{ margin: '0 0 2px', fontSize: '0.94rem', fontWeight: 700, color: '#0f172a' }}>
                                            {instructorName}
                                        </h5>
                                        <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b' }}>
                                            {course.instructor_headline || 'Course Instructor'}
                                        </p>
                                    </div>
                                </div>
                                {course.instructor_bio && (
                                    <p style={{ fontSize: '0.84rem', color: '#64748b', lineHeight: 1.5, margin: '8px 0 0' }}>
                                        {course.instructor_bio}
                                    </p>
                                )}

                                <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '20px 0' }} />

                                <h4 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#0f172a', margin: '0 0 14px', fontFamily: 'var(--font-heading)' }}>
                                    Offered by
                                </h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '4px'
                                    }}>
                                        <img
                                            src="/eduflow-favicon.png"
                                            alt="EduFlow"
                                            style={{ width: '28px', height: '28px', objectFit: 'contain' }}
                                        />
                                    </div>
                                    <div>
                                        <strong style={{ fontSize: '0.92rem', color: '#0f172a', display: 'block' }}>
                                            EduFlow LMS
                                        </strong>
                                        <Link to="/about" style={{ fontSize: '0.8rem', color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>
                                            Learn more
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>

                    <DemoCheckoutModal
                        course={course}
                        isOpen={isCheckoutOpen}
                        onClose={() => setIsCheckoutOpen(false)}
                        onSuccess={(order) => {
                            setEnrollmentStatus('approved');
                            setMessage(`Enrollment activated successfully! Order #${order.order_number} confirmed.`);
                        }}
                    />
                </div>
            ) : (
                <div className="empty-state">Unable to load this course.</div>
            )}
        </div>
    );
};

export default CourseDetails;
