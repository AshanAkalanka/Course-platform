import React, { useState } from 'react';
import { FiChevronDown, FiHelpCircle } from 'react-icons/fi';

const FAQ_ITEMS = [
    {
        question: 'How does course enrollment work on EduFlow?',
        answer: 'For all free courses, enrollment is instant with zero waiting—you gain immediate access to video streaming, downloadable materials, and quizzes. For premium courses, you can enroll directly via our checkout or apply promotional discount codes (e.g., PROMO50, FREE100, EDUSAVE20). All enrolled courses are saved to your personal dashboard with lifetime access.'
    },
    {
        question: 'Are certificates of completion verified and shareable?',
        answer: 'Yes! Upon completing 100% of lesson modules and passing the course quizzes, EduFlow automatically issues an official Certificate of Completion with a unique cryptographic verification ID (e.g. EDF-...). You can view, verify online, download as high-res PDF, or share the certificate URL on your LinkedIn and resume.'
    },
    {
        question: 'Can I register as an instructor and create courses?',
        answer: 'Absolutely. During sign-up, you can register as an Instructor. Instructors receive a dedicated workspace where they can create new courses, upload curriculum lessons, attach downloadable learning resources (source code, PDFs, lecture slides), and manage lesson assessments.'
    },
    {
        question: 'How do interactive lesson quizzes and assessments work?',
        answer: 'Each lesson can feature interactive knowledge checks and quizzes. You answer multiple-choice questions with immediate feedback, detailed explanations, and score tracking. Reaching the passing score automatically marks the lesson complete and updates your course progress.'
    },
    {
        question: 'Can I take private study notes and download materials during lessons?',
        answer: 'Yes. The lesson player includes an integrated student workspace with tabs for personal auto-saved study notes, downloadable attachments (cheat sheets, code repositories, slides), and an interactive Q&A discussion board to ask questions directly to instructors.'
    },
    {
        question: 'What happens if I get stuck or have questions about a lesson?',
        answer: 'Every lesson features a dedicated Q&A thread right below the video player. You can post questions with code snippets, receive answers from verified instructors and fellow peers, and browse community upvoted solutions.'
    }
];

const FAQSection = () => {
    // Keep track of which question is open. Default to the first one open or null.
    const [openIndex, setOpenIndex] = useState(null);

    const toggleItem = (index) => {
        setOpenIndex((prev) => (prev === index ? null : index));
    };

    return (
        <section
            id="faq"
            className="faq-section fade-up"
            style={{
                marginTop: '64px',
                marginBottom: '64px',
                paddingTop: '32px'
            }}
            aria-label="Frequently Asked Questions"
        >
            <div style={{ maxWidth: '940px', margin: '0 auto', padding: '0 20px' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '44px' }}>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: '#eff6ff',
                        color: '#2563eb',
                        border: '1px solid #bfdbfe',
                        padding: '4px 12px',
                        borderRadius: '9999px',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        marginBottom: '14px'
                    }}>
                        <FiHelpCircle size={14} />
                        <span>Got Questions?</span>
                    </div>

                    <h2 style={{
                        fontSize: 'clamp(1.8rem, 3vw, 2.3rem)',
                        fontWeight: 800,
                        color: '#0f172a',
                        lineHeight: 1.25,
                        margin: '0 0 12px',
                        fontFamily: 'var(--font-heading)',
                        letterSpacing: '-0.01em'
                    }}>
                        Frequently Asked Questions
                    </h2>

                    <p style={{
                        fontSize: '1rem',
                        color: '#64748b',
                        maxWidth: '600px',
                        margin: '0 auto',
                        lineHeight: 1.6
                    }}>
                        Everything you need to know about our syllabus, verified credentials, instructor portal, and learning platform.
                    </p>
                </div>

                {/* FAQ Accordion List matching the user design */}
                <div style={{
                    borderTop: '1px solid #e2e8f0'
                }}>
                    {FAQ_ITEMS.map((item, index) => {
                        const isOpen = openIndex === index;
                        return (
                            <div
                                key={index}
                                style={{
                                    borderBottom: '1px solid #e2e8f0',
                                    transition: 'background-color 0.2s ease'
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={() => toggleItem(index)}
                                    aria-expanded={isOpen}
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '22px 4px',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        textAlign: 'left',
                                        gap: '16px'
                                    }}
                                >
                                    <span style={{
                                        fontSize: 'clamp(1rem, 1.3vw, 1.12rem)',
                                        fontWeight: 600,
                                        color: isOpen ? '#2563eb' : '#0f172a',
                                        lineHeight: 1.45,
                                        fontFamily: 'var(--font-heading)',
                                        transition: 'color 0.18s ease'
                                    }}>
                                        {item.question}
                                    </span>
                                    <span
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                            width: '28px',
                                            height: '28px',
                                            borderRadius: '50%',
                                            backgroundColor: isOpen ? '#eff6ff' : 'transparent',
                                            color: isOpen ? '#2563eb' : '#64748b',
                                            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                            transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s ease, color 0.2s ease'
                                        }}
                                    >
                                        <FiChevronDown size={20} />
                                    </span>
                                </button>

                                {isOpen && (
                                    <div
                                        style={{
                                            paddingBottom: '22px',
                                            paddingLeft: '4px',
                                            paddingRight: '32px',
                                            animation: 'fadeIn 0.25s ease'
                                        }}
                                    >
                                        <p style={{
                                            margin: 0,
                                            fontSize: '0.96rem',
                                            color: '#475569',
                                            lineHeight: 1.7
                                        }}>
                                            {item.answer}
                                        </p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default FAQSection;
