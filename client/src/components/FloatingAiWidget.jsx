import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FiCpu, FiX, FiArrowRight } from 'react-icons/fi';

const FloatingAiWidget = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [tooltipVisible, setTooltipVisible] = useState(false);

    // Don't show on admin views or messages or when already on the AI Tutor page
    if (
        location.pathname.startsWith('/admin') ||
        location.pathname === '/messages' ||
        location.pathname === '/ai-tutor'
    ) {
        return null;
    }

    return (
        <div
            style={{
                position: 'fixed',
                bottom: '24px',
                right: '24px',
                zIndex: 9998,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '8px'
            }}
        >
            {/* Tooltip / Prompt Bubble */}
            {tooltipVisible && (
                <div
                    style={{
                        background: '#0f172a',
                        color: '#ffffff',
                        padding: '10px 14px',
                        borderRadius: '14px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                        fontSize: '0.8rem',
                        maxWidth: '220px',
                        lineHeight: '1.4',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        animation: 'fadeIn 0.2s ease-in-out'
                    }}
                >
                    <span>Need help with course concepts or university modules? Ask AI Tutor!</span>
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setTooltipVisible(false);
                        }}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#94a3b8',
                            cursor: 'pointer',
                            padding: '2px',
                            display: 'flex',
                            alignItems: 'center'
                        }}
                    >
                        <FiX size={13} />
                    </button>
                </div>
            )}

            {/* Floating Action Button */}
            <button
                type="button"
                onClick={() => navigate('/ai-tutor')}
                onMouseEnter={() => setTooltipVisible(true)}
                title="Open EduFlow AI Tutor"
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 20px',
                    borderRadius: '9999px',
                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                    color: '#ffffff',
                    border: 'none',
                    boxShadow: '0 8px 25px rgba(37,99,235,0.4)',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    transition: 'all 0.2s ease',
                    letterSpacing: '0.01em'
                }}
            >
                <div
                    style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <FiCpu size={15} />
                </div>
                <span>AI Tutor</span>
                <FiArrowRight size={14} style={{ opacity: 0.8 }} />
            </button>
        </div>
    );
};

export default FloatingAiWidget;