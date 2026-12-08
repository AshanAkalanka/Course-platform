import { useState, useRef, useEffect } from 'react';
import api, { getErrorMessage } from '../api/axios';
import Alert from '../components/Alert';
import MaterialIcon from '../components/MaterialIcon';
import { useAuth } from '../context/useAuth';

const INQUIRY_TOPICS = [
    {
        id: 'Course Inquiry',
        title: 'Course Inquiry',
        desc: 'Curriculum questions, prerequisites, syllabus details & requirements',
        icon: 'menu_book',
        badge: 'Academics',
        color: '#2563eb'
    },
    {
        id: 'Enrollment & Admissions',
        title: 'Enrollment & Admissions',
        desc: 'Student onboarding, approvals, auto-enrollment assistance',
        icon: 'how_to_reg',
        badge: 'Admissions',
        color: '#059669'
    },
    {
        id: 'Account & Technical Support',
        title: 'Account & Technical Support',
        desc: 'Login troubleshooting, password reset, video player issues',
        icon: 'support_agent',
        badge: 'Technical',
        color: '#ea580c'
    },
    {
        id: 'Certificate Verification',
        title: 'Certificate Verification',
        desc: 'Cryptographic credentials, certificate lookup, and PDF export',
        icon: 'workspace_premium',
        badge: 'Credentials',
        color: '#7c3aed'
    },
    {
        id: 'Instructor & Faculty Partnership',
        title: 'Instructor & Faculty Partnership',
        desc: 'Teaching on EduFlow, course authorship, and instructor dashboard',
        icon: 'school',
        badge: 'Faculty',
        color: '#0284c7'
    },
    {
        id: 'General Feedback',
        title: 'General Feedback',
        desc: 'Suggestions, feature requests, or learning experience feedback',
        icon: 'chat_bubble_outline',
        badge: 'Feedback',
        color: '#64748b'
    }
];

const Contact = () => {
    const { user } = useAuth();
    const nameParts = (user?.name || '').trim().split(' ');
    const initialFirstName = nameParts[0] || '';
    const initialLastName = nameParts.slice(1).join(' ') || '';

    const [form, setForm] = useState(() => ({
        firstName: initialFirstName,
        lastName: initialLastName,
        email: user?.email || '',
        mobile: '',
        subject: '',
        category: 'Course Inquiry',
        message: ''
    }));
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (event) => {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError('');
        try {
            const fullName = `${form.firstName} ${form.lastName}`.trim() || form.firstName || user?.name || 'Learner';
            const subjectLine = form.subject ? `[${form.category}] ${form.subject}` : form.category;
            const messageBody = form.mobile ? `${form.message}\n\n[Contact Mobile: ${form.mobile}]` : form.message;

            await api.post('/contact', {
                name: fullName,
                email: form.email,
                subject: subjectLine,
                message: messageBody
            });
            setSubmitted(true);
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setSubmitted(false);
        setForm({
            firstName: initialFirstName,
            lastName: initialLastName,
            email: user?.email || '',
            mobile: '',
            subject: '',
            category: 'Course Inquiry',
            message: ''
        });
    };

    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setDropdownOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const selectedTopic = INQUIRY_TOPICS.find((t) => t.id === form.category) || INQUIRY_TOPICS[0];

    return (
        <div style={{ background: '#ffffff', minHeight: '85vh', width: '100%', padding: '115px 24px 100px' }}>
            <div style={{ maxWidth: '920px', margin: '0 auto' }}>
                {/* Centered Header Without Background */}
                <div style={{ textAlign: 'center', marginBottom: '52px' }}>
                    <p style={{
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: '#0066ff',
                        margin: '0 0 10px'
                    }}>
                        Get in touch
                    </p>
                    <h1 style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: 'clamp(2.2rem, 4vw, 3.2rem)',
                        fontWeight: 600,
                        letterSpacing: '-0.025em',
                        color: '#0f172a',
                        lineHeight: 1.15,
                        margin: '0 0 14px'
                    }}>
                        How can we help?
                    </h1>
                    <p style={{
                        fontSize: 'clamp(0.98rem, 1.25vw, 1.12rem)',
                        color: '#64748b',
                        maxWidth: '640px',
                        margin: '0 auto',
                        lineHeight: 1.65
                    }}>
                        Send a question, report an issue, or share feedback with the EduFlow team.
                    </p>
                </div>

                <Alert type="error" message={error} />

                {submitted ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '60px 24px',
                        background: '#f8fafc',
                        borderRadius: '20px',
                        border: '1px solid #e2e8f0',
                        maxWidth: '560px',
                        margin: '0 auto'
                    }}>
                        <div style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '50%',
                            background: '#dcfce7',
                            color: '#16a34a',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 20px',
                            fontSize: '36px'
                        }}>
                            <MaterialIcon name="check_circle" filled />
                        </div>
                        <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#0f172a', margin: '0 0 10px' }}>
                            Message Sent Successfully
                        </h2>
                        <p style={{ color: '#64748b', fontSize: '0.96rem', lineHeight: 1.6, margin: '0 0 28px' }}>
                            Thank you for reaching out to EduFlow. Our support team will review your message and respond to <strong>{form.email}</strong> shortly.
                        </p>
                        <button
                            type="button"
                            onClick={resetForm}
                            style={{
                                background: '#0066ff',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '9999px',
                                padding: '12px 32px',
                                fontSize: '0.92rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                boxShadow: '0 4px 14px rgba(0, 102, 255, 0.35)'
                            }}
                        >
                            <MaterialIcon name="refresh" />
                            <span>Send another message</span>
                        </button>
                    </div>
                ) : (
                    /* Minimalist Underline Form Layout (Strict Flat Underlines Matching Reference) */
                    <form
                        onSubmit={handleSubmit}
                        className="contact-flat-form"
                        style={{
                            maxWidth: '820px',
                            margin: '0 auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '36px'
                        }}
                    >
                        {/* Row 1: First Name & Last Name */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                            gap: '36px 32px'
                        }}>
                            <div>
                                <label
                                    htmlFor="firstName"
                                    style={{ display: 'block', fontSize: '0.86rem', fontWeight: 500, color: '#64748b', marginBottom: '8px' }}
                                >
                                    First Name*
                                </label>
                                <input
                                    id="firstName"
                                    name="firstName"
                                    type="text"
                                    className="contact-underline-input"
                                    placeholder="Enter your first name"
                                    value={form.firstName}
                                    onChange={handleChange}
                                    required
                                    style={{
                                        width: '100%',
                                        borderRadius: 0
                                    }}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="lastName"
                                    style={{ display: 'block', fontSize: '0.86rem', fontWeight: 500, color: '#64748b', marginBottom: '8px' }}
                                >
                                    Last Name*
                                </label>
                                <input
                                    id="lastName"
                                    name="lastName"
                                    type="text"
                                    className="contact-underline-input"
                                    placeholder="Enter your last name"
                                    value={form.lastName}
                                    onChange={handleChange}
                                    required
                                    style={{
                                        width: '100%',
                                        borderRadius: 0
                                    }}
                                />
                            </div>
                        </div>

                        {/* Row 2: Mobile & Email */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                            gap: '36px 32px'
                        }}>
                            <div>
                                <label
                                    htmlFor="mobile"
                                    style={{ display: 'block', fontSize: '0.86rem', fontWeight: 500, color: '#64748b', marginBottom: '8px' }}
                                >
                                    Mobile / Phone (Optional)
                                </label>
                                <input
                                    id="mobile"
                                    name="mobile"
                                    type="tel"
                                    className="contact-underline-input"
                                    placeholder="+94 7X XXX XXXX"
                                    value={form.mobile}
                                    onChange={handleChange}
                                    style={{
                                        width: '100%',
                                        borderRadius: 0
                                    }}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="email"
                                    style={{ display: 'block', fontSize: '0.86rem', fontWeight: 500, color: '#64748b', marginBottom: '8px' }}
                                >
                                    Your Email*
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    className="contact-underline-input"
                                    placeholder="you@example.com"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                    style={{
                                        width: '100%',
                                        borderRadius: 0
                                    }}
                                />
                            </div>
                        </div>

                        {/* Row 3: Subject & Inquiry Category */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                            gap: '36px 32px'
                        }}>
                            <div>
                                <label
                                    htmlFor="subject"
                                    style={{ display: 'block', fontSize: '0.86rem', fontWeight: 500, color: '#64748b', marginBottom: '8px' }}
                                >
                                    Subject*
                                </label>
                                <input
                                    id="subject"
                                    name="subject"
                                    type="text"
                                    className="contact-underline-input"
                                    placeholder="What is your message regarding?"
                                    value={form.subject}
                                    onChange={handleChange}
                                    required
                                    style={{
                                        width: '100%',
                                        borderRadius: 0
                                    }}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="category"
                                    style={{ display: 'block', fontSize: '0.86rem', fontWeight: 500, color: '#64748b', marginBottom: '8px' }}
                                >
                                    Inquiry Topic*
                                </label>
                                <div ref={dropdownRef} style={{ position: 'relative' }}>
                                    {/* Elevated Underline Trigger with Category Color Badge */}
                                    <button
                                        type="button"
                                        id="category"
                                        onClick={() => setDropdownOpen((o) => !o)}
                                        aria-haspopup="listbox"
                                        aria-expanded={dropdownOpen}
                                        className="contact-underline-input"
                                        style={{
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            textAlign: 'left',
                                            cursor: 'pointer',
                                            borderRadius: 0,
                                            padding: '10px 0',
                                            border: 'none',
                                            borderBottom: dropdownOpen ? '1.5px solid #0066ff' : '1.5px solid #d1d5db',
                                            background: 'transparent',
                                            color: '#0f172a',
                                            fontSize: '0.98rem',
                                            fontFamily: 'inherit',
                                            transition: 'border-color 0.2s ease',
                                            boxSizing: 'border-box'
                                        }}
                                    >
                                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                                            <span style={{
                                                width: '26px',
                                                height: '26px',
                                                borderRadius: '50%',
                                                background: `${selectedTopic.color}18`,
                                                color: selectedTopic.color,
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '16px',
                                                flexShrink: 0
                                            }}>
                                                <MaterialIcon name={selectedTopic.icon} />
                                            </span>
                                            <span style={{ fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap' }}>
                                                {selectedTopic.title}
                                            </span>
                                            <span style={{
                                                fontSize: '0.7rem',
                                                fontWeight: 600,
                                                padding: '2px 8px',
                                                borderRadius: '9999px',
                                                background: `${selectedTopic.color}15`,
                                                color: selectedTopic.color,
                                                whiteSpace: 'nowrap'
                                            }}>
                                                {selectedTopic.badge}
                                            </span>
                                        </div>
                                        <span style={{
                                            color: '#64748b',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                            transition: 'transform 0.2s ease',
                                            flexShrink: 0
                                        }}>
                                            <MaterialIcon name="expand_more" />
                                        </span>
                                    </button>

                                    {/* Custom Elevated UI Dropdown Popover */}
                                    {dropdownOpen && (
                                        <div
                                            role="listbox"
                                            className="fade-up"
                                            style={{
                                                position: 'absolute',
                                                top: 'calc(100% + 8px)',
                                                left: 0,
                                                right: 0,
                                                minWidth: '280px',
                                                maxHeight: '360px',
                                                overflowY: 'auto',
                                                background: '#ffffff',
                                                borderRadius: '16px',
                                                border: '1px solid #e2e8f0',
                                                boxShadow: '0 20px 48px -10px rgba(15, 23, 42, 0.16), 0 4px 14px rgba(15, 23, 42, 0.04)',
                                                padding: '8px',
                                                zIndex: 100
                                            }}
                                        >
                                            {INQUIRY_TOPICS.map((topic) => {
                                                const isSelected = form.category === topic.id;
                                                return (
                                                    <div
                                                        key={topic.id}
                                                        role="option"
                                                        aria-selected={isSelected}
                                                        onClick={() => {
                                                            setForm((current) => ({ ...current, category: topic.id }));
                                                            setDropdownOpen(false);
                                                        }}
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between',
                                                            gap: '12px',
                                                            padding: '10px 12px',
                                                            borderRadius: '10px',
                                                            cursor: 'pointer',
                                                            background: isSelected ? '#eff6ff' : 'transparent',
                                                            border: isSelected ? '1px solid #bfdbfe' : '1px solid transparent',
                                                            transition: 'all 0.15s ease',
                                                            marginBottom: '4px'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            if (!isSelected) {
                                                                e.currentTarget.style.background = '#f8fafc';
                                                            }
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            if (!isSelected) {
                                                                e.currentTarget.style.background = 'transparent';
                                                            }
                                                        }}
                                                    >
                                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                                            <span style={{
                                                                width: '32px',
                                                                height: '32px',
                                                                borderRadius: '50%',
                                                                background: `${topic.color}18`,
                                                                color: topic.color,
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                fontSize: '18px',
                                                                flexShrink: 0,
                                                                marginTop: '2px'
                                                            }}>
                                                                <MaterialIcon name={topic.icon} />
                                                            </span>
                                                            <div>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                                                                    <strong style={{ fontSize: '0.88rem', color: isSelected ? '#1e40af' : '#0f172a', fontWeight: 600 }}>
                                                                        {topic.title}
                                                                    </strong>
                                                                    <span style={{
                                                                        fontSize: '0.68rem',
                                                                        fontWeight: 600,
                                                                        padding: '1px 6px',
                                                                        borderRadius: '9999px',
                                                                        background: `${topic.color}15`,
                                                                        color: topic.color
                                                                    }}>
                                                                        {topic.badge}
                                                                    </span>
                                                                </div>
                                                                <p style={{ margin: 0, fontSize: '0.76rem', color: '#64748b', lineHeight: 1.35 }}>
                                                                    {topic.desc}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {isSelected && (
                                                            <span style={{ color: '#0066ff', display: 'flex', alignItems: 'center', flexShrink: 0, marginLeft: '8px', fontSize: '18px' }}>
                                                                <MaterialIcon name="check" />
                                                            </span>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Row 4: Message */}
                        <div>
                            <label
                                htmlFor="message"
                                style={{ display: 'block', fontSize: '0.86rem', fontWeight: 500, color: '#64748b', marginBottom: '8px' }}
                            >
                                Message*
                            </label>
                            <textarea
                                id="message"
                                name="message"
                                rows={4}
                                maxLength={2000}
                                className="contact-underline-textarea"
                                placeholder="Write your message here..."
                                value={form.message}
                                onChange={handleChange}
                                required
                                style={{
                                    width: '100%',
                                    borderRadius: 0,
                                    resize: 'vertical',
                                    minHeight: '110px',
                                    lineHeight: 1.6
                                }}
                            />
                        </div>

                        {/* Submit Button */}
                        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    background: '#0066ff',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '9999px',
                                    padding: '13px 48px',
                                    fontSize: '0.96rem',
                                    fontWeight: 600,
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    opacity: loading ? 0.7 : 1,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    boxShadow: '0 4px 16px rgba(0, 102, 255, 0.35)',
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={(e) => {
                                    if (!loading) {
                                        e.currentTarget.style.background = '#0052cc';
                                        e.currentTarget.style.transform = 'translateY(-1px)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!loading) {
                                        e.currentTarget.style.background = '#0066ff';
                                        e.currentTarget.style.transform = 'none';
                                    }
                                }}
                            >
                                <MaterialIcon name="send" />
                                <span>{loading ? 'Sending...' : 'Send Message'}</span>
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Contact;
