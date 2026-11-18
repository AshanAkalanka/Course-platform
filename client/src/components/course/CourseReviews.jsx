import React from 'react';
import { FiStar, FiCheck, FiRefreshCw } from 'react-icons/fi';
import { getAssetUrl } from '../../utils/media';

const CourseReviews = ({
    user,
    enrollmentStatus,
    reviewsData,
    userRating,
    setUserRating,
    hoverRating,
    setHoverRating,
    userComment,
    setUserComment,
    submittingReview,
    reviewSuccess,
    handleSubmitReview
}) => {
    const isEnrolledOrAdmin = enrollmentStatus === 'approved' || user?.role === 'admin';

    return (
        <div style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '28px 24px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '24px' }}>
                <div>
                    <h3 style={{
                        fontSize: '1.2rem',
                        fontWeight: 700,
                        margin: '0 0 6px',
                        color: '#0f172a',
                        fontFamily: 'var(--font-heading)'
                    }}>
                        Student Ratings & Reviews
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.92rem', color: '#475569' }}>
                        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>
                            {reviewsData.averageRating}
                        </span>
                        <div style={{ display: 'flex', gap: '2px', color: '#f59e0b' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <FiStar
                                    key={star}
                                    size={16}
                                    fill={star <= Math.round(reviewsData.averageRating) ? '#f59e0b' : 'none'}
                                    color="#f59e0b"
                                />
                            ))}
                        </div>
                        <span>({reviewsData.totalReviews} {reviewsData.totalReviews === 1 ? 'review' : 'reviews'})</span>
                    </div>
                </div>
            </div>

            {/* Write a Review Form for enrolled users */}
            {user && isEnrolledOrAdmin ? (
                <form onSubmit={handleSubmitReview} style={{
                    background: '#f8fafc',
                    borderRadius: '10px',
                    padding: '20px',
                    border: '1px solid #e2e8f0',
                    marginBottom: '28px'
                }}>
                    <h4 style={{ margin: '0 0 10px', fontSize: '0.98rem', fontWeight: 700, color: '#0f172a' }}>
                        Write your review
                    </h4>

                    {reviewSuccess && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#16a34a', fontSize: '0.84rem', fontWeight: 600, marginBottom: '12px' }}>
                            <FiCheck size={16} />
                            <span>{reviewSuccess}</span>
                        </div>
                    )}

                    {/* Interactive Star Picker */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                        <span style={{ fontSize: '0.84rem', color: '#475569', fontWeight: 600 }}>Your rating:</span>
                        <div style={{ display: 'flex', gap: '4px' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setUserRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        padding: '2px',
                                        color: (hoverRating || userRating) >= star ? '#f59e0b' : '#cbd5e1'
                                    }}
                                >
                                    <FiStar
                                        size={20}
                                        fill={(hoverRating || userRating) >= star ? '#f59e0b' : 'none'}
                                    />
                                </button>
                            ))}
                        </div>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f59e0b' }}>
                            {hoverRating || userRating} / 5 Stars
                        </span>
                    </div>

                    <textarea
                        value={userComment}
                        onChange={(e) => setUserComment(e.target.value)}
                        placeholder="What did you like about this course? How were the lessons and resources?"
                        rows={3}
                        style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: '8px',
                            border: '1px solid #cbd5e1',
                            fontSize: '0.9rem',
                            resize: 'vertical',
                            boxSizing: 'border-box',
                            fontFamily: 'inherit',
                            outline: 'none',
                            marginBottom: '12px'
                        }}
                    />

                    <button
                        type="submit"
                        disabled={submittingReview}
                        className="btn-primary"
                        style={{
                            fontSize: '0.86rem',
                            padding: '8px 20px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            opacity: submittingReview ? 0.7 : 1
                        }}
                    >
                        {submittingReview ? (
                            <>
                                <FiRefreshCw className="spin" size={14} /> Submitting...
                            </>
                        ) : (
                            'Submit Review'
                        )}
                    </button>
                </form>
            ) : user && !isEnrolledOrAdmin ? (
                <div style={{ padding: '14px 18px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '24px', fontSize: '0.88rem', color: '#64748b' }}>
                    Enroll and get approved in this course to share your review and rating with other students.
                </div>
            ) : null}

            {/* Existing Reviews List */}
            {reviewsData.reviews && reviewsData.reviews.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {reviewsData.reviews.map((rev) => (
                        <div
                            key={rev.id}
                            style={{
                                padding: '16px',
                                borderBottom: '1px solid #f1f5f9'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <img
                                        src={rev.user_avatar ? getAssetUrl(rev.user_avatar) : `https://ui-avatars.com/api/?name=${encodeURIComponent(rev.user_name || 'Student')}&background=2563eb&color=fff&size=64`}
                                        alt={rev.user_name}
                                        style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                                    />
                                    <div>
                                        <h5 style={{ margin: 0, fontSize: '0.9rem', color: '#0f172a', fontWeight: 600 }}>
                                            {rev.user_name || 'Student'}
                                        </h5>
                                        <div style={{ display: 'flex', gap: '2px', color: '#f59e0b' }}>
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <FiStar
                                                    key={s}
                                                    size={12}
                                                    fill={s <= rev.rating ? '#f59e0b' : 'none'}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                    {new Date(rev.created_at).toLocaleDateString()}
                                </span>
                            </div>
                            {rev.comment && (
                                <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: '#475569', lineHeight: 1.5 }}>
                                    {rev.comment}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div style={{ textAlign: 'center', padding: '24px 0', color: '#94a3b8', fontSize: '0.9rem' }}>
                    No reviews yet. Be the first to review this course!
                </div>
            )}
        </div>
    );
};

export default CourseReviews;
