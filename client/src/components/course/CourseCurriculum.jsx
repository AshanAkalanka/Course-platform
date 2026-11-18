import React from 'react';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';

const CourseCurriculum = ({ lessons = [], expandedModules, toggleModule }) => {
    return (
        <div style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '28px 24px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)'
        }}>
            <div style={{ marginBottom: '20px' }}>
                <h3 style={{
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    margin: '0 0 6px',
                    color: '#0f172a',
                    fontFamily: 'var(--font-heading)'
                }}>
                    What you will learn ({lessons.length} Modules)
                </h3>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>
                    Click any module below to preview the syllabus breakdown.
                </p>
            </div>

            {lessons.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {lessons.map((lesson, idx) => {
                        const isOpen = !!expandedModules[idx];
                        return (
                            <div
                                key={lesson.id}
                                style={{
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px',
                                    padding: '14px 18px',
                                    background: isOpen ? '#f8fafc' : '#ffffff',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <div
                                    onClick={() => toggleModule(idx)}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        cursor: 'pointer',
                                        userSelect: 'none'
                                    }}
                                >
                                    <div>
                                        <h4 style={{
                                            fontSize: '1rem',
                                            fontWeight: 600,
                                            color: '#0f172a',
                                            margin: '0 0 4px',
                                            lineHeight: 1.4
                                        }}>
                                            {lesson.title}
                                        </h4>
                                        <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                                            Module {lesson.lesson_order || idx + 1} · {lesson.duration_minutes ? `${lesson.duration_minutes} mins` : 'Core Module'}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        style={{
                                            background: 'transparent',
                                            border: 'none',
                                            cursor: 'pointer',
                                            color: '#2563eb',
                                            padding: '6px'
                                        }}
                                        aria-label="Expand module"
                                    >
                                        {isOpen ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                                    </button>
                                </div>

                                {isOpen && (
                                    <div
                                        className="accordion-smooth-body"
                                        style={{
                                            marginTop: '12px',
                                            padding: '14px 16px',
                                            background: '#f8fafc',
                                            borderRadius: '8px',
                                            fontSize: '0.88rem',
                                            color: '#475569',
                                            lineHeight: 1.6
                                        }}
                                    >
                                        {lesson.content || 'Structured module covering key concepts, interactive lesson playback, and knowledge checks.'}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="empty-state" style={{ padding: '24px 0', color: '#94a3b8' }}>
                    No syllabus modules have been uploaded yet.
                </div>
            )}
        </div>
    );
};

export default CourseCurriculum;
