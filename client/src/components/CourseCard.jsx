import React from 'react';
import { Link } from 'react-router-dom';
import { FiBookOpen, FiAward, FiStar, FiArrowRight } from 'react-icons/fi';
import { getCourseImage, handleImageError } from '../utils/media';

const CourseCard = ({ course, index = 0, view = 'grid' }) => {
    const isList = view === 'list';
    const imageUrl = getCourseImage(course, index);
    const instructorName = course.instructor || 'EduFlow Instructor';
    const category = course.category || 'Education';
    const levelText = course.level || 'All Levels';
    const lessonCount = course.lesson_count || course.lessons?.length || 0;
    const avgRating = course.average_rating ? Number(course.average_rating).toFixed(1) : '5.0';
    const reviewCount = course.review_count !== undefined ? course.review_count : 1;

    return (
        <article className={`coursera-card-style ${isList ? 'coursera-card-list-mode' : ''} fade-up`} style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            height: '100%',
            position: 'relative'
        }}>
            <Link to={`/courses/${course.id}`} style={{
                textDecoration: 'none',
                color: 'inherit',
                display: 'flex',
                flexDirection: isList ? 'row' : 'column',
                height: '100%',
                flexWrap: isList ? 'wrap' : 'nowrap'
            }}>
                {/* Thumbnail Header */}
                <div style={{
                    position: 'relative',
                    width: isList ? '280px' : '100%',
                    minWidth: isList ? '240px' : 'auto',
                    paddingTop: isList ? 0 : '56.25%',
                    height: isList ? 'auto' : 0,
                    minHeight: isList ? '190px' : 'auto',
                    overflow: 'hidden',
                    backgroundColor: '#0f172a',
                    flexShrink: 0
                }}>
                    <img
                        src={imageUrl}
                        alt={course.title}
                        onError={(e) => handleImageError(e, index)}
                        loading="lazy"
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                        }}
                    />
                    {/* Category Ribbon */}
                    {category && (
                        <div style={{
                            position: 'absolute',
                            top: '10px',
                            left: '10px',
                            background: 'rgba(15, 23, 42, 0.78)',
                            backdropFilter: 'blur(8px)',
                            padding: '3px 9px',
                            borderRadius: '4px',
                            color: '#ffffff',
                            fontSize: '0.72rem',
                            fontWeight: 600
                        }}>
                            {category}
                        </div>
                    )}
                </div>

                {/* Card Content Body */}
                <div style={{
                    padding: isList ? '18px 24px' : '16px 16px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    gap: '8px',
                    justifyContent: 'space-between',
                    minWidth: '260px'
                }}>
                    <div>
                        {/* Instructor & Level Meta */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#64748b' }}>
                                <span style={{
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '4px',
                                    backgroundColor: '#2563eb',
                                    color: '#ffffff',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.68rem',
                                    fontWeight: 700
                                }}>
                                    {instructorName.charAt(0)}
                                </span>
                                <span style={{ fontWeight: 600, color: '#334155' }}>{instructorName}</span>
                            </div>

                            <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600, background: '#f8fafc', padding: '2px 8px', borderRadius: '4px', border: '1px solid #f1f5f9' }}>
                                {levelText}
                            </span>
                        </div>

                        {/* Title */}
                        <h3 style={{
                            fontSize: isList ? '1.12rem' : '1rem',
                            fontWeight: 700,
                            color: '#0f172a',
                            lineHeight: 1.35,
                            margin: '2px 0 6px',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            minHeight: isList ? 'auto' : '2.7em',
                            fontFamily: 'var(--font-heading)'
                        }}>
                            {course.title}
                        </h3>

                        {/* Description (visible in list view) */}
                        {isList && course.description && (
                            <p style={{
                                fontSize: '0.85rem',
                                color: '#475569',
                                lineHeight: 1.55,
                                margin: '0 0 10px',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                            }}>
                                {course.description}
                            </p>
                        )}
                    </div>

                    <div>
                        {/* Rating & Lessons Meta Row */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#475569', flexWrap: 'wrap', marginBottom: '8px' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#b45309', fontWeight: 700 }}>
                                <FiStar size={13} fill="#f59e0b" color="#f59e0b" />
                                <span>{avgRating}</span>
                            </span>
                            <span>({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})</span>
                            <span>·</span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#64748b' }}>
                                <FiBookOpen size={12} color="#2563eb" /> {lessonCount} {lessonCount === 1 ? 'lesson' : 'lessons'}
                            </span>
                            <span>·</span>
                            <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                backgroundColor: '#eff6ff',
                                color: '#1d4ed8',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                padding: '2px 7px',
                                borderRadius: '4px',
                                border: '1px solid #bfdbfe'
                            }}>
                                <FiAward size={11} />
                                <span>Certificate Included</span>
                            </span>
                        </div>

                        {/* Price and Action Row */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginTop: '6px',
                            paddingTop: '8px',
                            borderTop: '1px solid #f1f5f9'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                                {Number(course.price) > 0 ? (
                                    <>
                                        {Number(course.discount_price) > 0 ? (
                                            <>
                                                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                                                    ${Number(course.discount_price).toFixed(2)}
                                                </span>
                                                <span style={{ fontSize: '0.82rem', color: '#94a3b8', textDecoration: 'line-through' }}>
                                                    ${Number(course.price).toFixed(2)}
                                                </span>
                                            </>
                                        ) : (
                                            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                                                ${Number(course.price).toFixed(2)}
                                            </span>
                                        )}
                                    </>
                                ) : (
                                    <span style={{
                                        fontSize: '0.88rem',
                                        fontWeight: 800,
                                        color: '#059669',
                                        letterSpacing: '0.5px'
                                    }}>
                                        FREE
                                    </span>
                                )}
                            </div>

                            <span style={{
                                fontSize: '0.8rem',
                                fontWeight: 700,
                                color: '#2563eb',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                            }}>
                                View Course <FiArrowRight size={13} />
                            </span>
                        </div>
                    </div>
                </div>
            </Link>
        </article>
    );
};

export default CourseCard;
