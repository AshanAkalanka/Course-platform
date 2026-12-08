import { useState, useEffect, useRef } from 'react';
import {
    FiSend,
    FiPlus,
    FiZap,
    FiBookOpen,
    FiShield,
    FiCode,
    FiCpu,
    FiCheck,
    FiCopy,
    FiRotateCcw,
    FiClock,
    FiTrash2,
    FiSearch,
    FiX,
    FiMessageSquare,
    FiChevronRight
} from 'react-icons/fi';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';

// Zero-dependency rich markdown and code renderer for sleek black theme
const RenderFormattedContent = ({ content }) => {
    const [copiedIndex, setCopiedIndex] = useState(null);

    const handleCopy = (codeText, index) => {
        navigator.clipboard.writeText(codeText);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    const parts = content.split(/(```[\s\S]*?```)/g);

    return (
        <div style={{ lineHeight: '1.7', fontSize: '0.94rem', color: '#e4e4e7' }}>
            {parts.map((part, idx) => {
                if (part.startsWith('```') && part.endsWith('```')) {
                    const firstLineEnd = part.indexOf('\n');
                    const language = part.slice(3, firstLineEnd).trim() || 'code';
                    const code = part.slice(firstLineEnd + 1, -3);

                    return (
                        <div
                            key={idx}
                            style={{
                                margin: '14px 0',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                border: '1px solid #27272a',
                                background: '#09090b',
                                boxShadow: '0 4px 16px rgba(0,0,0,0.4)'
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '8px 14px',
                                    background: '#121214',
                                    borderBottom: '1px solid #27272a',
                                    fontSize: '0.76rem',
                                    color: '#a1a1aa'
                                }}
                            >
                                <span style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' }}>
                                    {language}
                                </span>
                                <button
                                    onClick={() => handleCopy(code, idx)}
                                    type="button"
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        background: 'rgba(255,255,255,0.06)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        color: '#d4d4d8',
                                        padding: '4px 10px',
                                        borderRadius: '9999px',
                                        fontSize: '0.72rem',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {copiedIndex === idx ? (
                                        <>
                                            <FiCheck size={12} color="#10b981" />
                                            <span style={{ color: '#10b981' }}>Copied</span>
                                        </>
                                    ) : (
                                        <>
                                            <FiCopy size={12} />
                                            <span>Copy</span>
                                        </>
                                    )}
                                </button>
                            </div>
                            <pre
                                style={{
                                    margin: 0,
                                    padding: '14px 16px',
                                    color: '#f4f4f5',
                                    fontSize: '0.86rem',
                                    overflowX: 'auto',
                                    fontFamily: 'Consolas, Monaco, "Courier New", Courier, monospace',
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word',
                                    lineHeight: 1.6
                                }}
                            >
                                <code>{code}</code>
                            </pre>
                        </div>
                    );
                }

                // Render paragraphs, lists, and inline code
                const paragraphs = part.split('\n\n');
                return (
                    <div key={idx}>
                        {paragraphs.map((p, pIdx) => {
                            if (!p.trim()) return null;

                            if (p.startsWith('### ')) {
                                return (
                                    <h4 key={pIdx} style={{ fontSize: '1.08rem', fontWeight: 700, margin: '14px 0 6px', color: '#ffffff' }}>
                                        {p.replace('### ', '')}
                                    </h4>
                                );
                            }

                            if (p.trim().startsWith('- ') || p.trim().startsWith('* ')) {
                                const items = p.split('\n').filter(i => i.trim());
                                return (
                                    <ul key={pIdx} style={{ paddingLeft: '20px', margin: '8px 0' }}>
                                        {items.map((item, iIdx) => (
                                            <li key={iIdx} style={{ margin: '4px 0', color: '#e4e4e7' }}>
                                                {formatInlineMarkdown(item.replace(/^[-*]\s+/, ''))}
                                            </li>
                                        ))}
                                    </ul>
                                );
                            }

                            return (
                                <p key={pIdx} style={{ margin: '8px 0', color: '#e4e4e7' }}>
                                    {formatInlineMarkdown(p)}
                                </p>
                            );
                        })}
                    </div>
                );
            })}
        </div>
    );
};

// Formats **bold** and `code` spans for dark theme
const formatInlineMarkdown = (text) => {
    const inlineParts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return inlineParts.map((span, sIdx) => {
        if (span.startsWith('`') && span.endsWith('`')) {
            return (
                <code
                    key={sIdx}
                    style={{
                        background: 'rgba(255, 255, 255, 0.1)',
                        color: '#38bdf8',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '0.86em',
                        fontFamily: 'Consolas, Monaco, monospace'
                    }}
                >
                    {span.slice(1, -1)}
                </code>
            );
        }
        if (span.startsWith('**') && span.endsWith('**')) {
            return <strong key={sIdx} style={{ fontWeight: 700, color: '#ffffff' }}>{span.slice(2, -2)}</strong>;
        }
        return span;
    });
};

const SUGGESTED_PROMPTS = [
    {
        id: 1,
        question: 'How does React useEffect cleanup work with WebSockets?',
        icon: <FiCode size={16} />,
        iconColor: '#38bdf8',
        iconBg: 'rgba(56, 189, 248, 0.12)'
    },
    {
        id: 2,
        question: 'What degree modules and lecture materials are in my semester?',
        icon: <FiBookOpen size={16} />,
        iconColor: '#c084fc',
        iconBg: 'rgba(192, 132, 252, 0.12)'
    },
    {
        id: 3,
        question: 'Help me debug a recursive algorithm with time complexity',
        icon: <FiZap size={16} />,
        iconColor: '#fbbf24',
        iconBg: 'rgba(251, 191, 36, 0.12)'
    },
    {
        id: 4,
        question: 'How can I verify my accredited course completion certificate?',
        icon: <FiShield size={16} />,
        iconColor: '#34d399',
        iconBg: 'rgba(52, 211, 153, 0.12)'
    }
];

const generateSessionId = () => `chat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

const formatSessionDate = (isoStr) => {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    if (isToday) {
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const AiTutor = () => {
    const { user } = useAuth();
    const [currentSessionId, setCurrentSessionId] = useState(generateSessionId);
    const [currentTitle, setCurrentTitle] = useState('New Inquiry');
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef(null);

    // Past Conversations Drawer state
    const [pastSessions, setPastSessions] = useState([]);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [historySearch, setHistorySearch] = useState('');
    const [loadingHistory, setLoadingHistory] = useState(false);

    // Auto-scroll when new messages arrive
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    // Close drawer on Escape
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setHistoryOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Load past sessions from API or LocalStorage
    const loadPastSessions = async () => {
        setLoadingHistory(true);
        const localKey = `eduflow_ai_sessions_${user?.id || 'guest'}`;

        try {
            if (user) {
                const res = await api.get('/ai-chat/sessions');
                if (res.data?.sessions) {
                    setPastSessions(res.data.sessions);
                    localStorage.setItem(localKey, JSON.stringify(res.data.sessions));
                    setLoadingHistory(false);
                    return;
                }
            }
        } catch (err) {
            console.warn('[AI Tutor Sessions Load Fallback]', err);
        }

        // LocalStorage fallback
        try {
            const cached = localStorage.getItem(localKey);
            if (cached) {
                setPastSessions(JSON.parse(cached));
            }
        } catch (_) {}
        setLoadingHistory(false);
    };

    useEffect(() => {
        loadPastSessions();
    }, [user]);

    // Save session to LocalStorage and Database
    const persistSession = async (sessId, title, msgs) => {
        if (!msgs || msgs.length === 0) return;

        const localKey = `eduflow_ai_sessions_${user?.id || 'guest'}`;
        const detailKey = `eduflow_ai_msgs_${sessId}`;

        const summaryObj = {
            id: sessId,
            title: title.slice(0, 100),
            updated_at: new Date().toISOString(),
            message_count: msgs.length,
            last_message: msgs[msgs.length - 1]?.content?.slice(0, 100) || ''
        };

        // 1. LocalStorage Cache
        try {
            localStorage.setItem(detailKey, JSON.stringify(msgs));
            setPastSessions(prev => {
                const filtered = prev.filter(s => s.id !== sessId);
                const updatedList = [summaryObj, ...filtered];
                localStorage.setItem(localKey, JSON.stringify(updatedList));
                return updatedList;
            });
        } catch (storageErr) {
            console.warn('[Storage Error]', storageErr);
        }

        // 2. Database Sync if user is authenticated
        if (user) {
            try {
                await api.post('/ai-chat/sessions', {
                    id: sessId,
                    title,
                    messages: msgs
                });
            } catch (apiErr) {
                console.warn('[AI Chat Sync API Warning]', apiErr);
            }
        }
    };

    const handleSendMessage = async (textToSend) => {
        const query = (textToSend || input).trim();
        if (!query || loading) return;

        let sessId = currentSessionId;
        let title = currentTitle;

        // Auto-title fresh inquiry from user's first prompt
        if (messages.length === 0) {
            title = query.length > 55 ? query.substring(0, 52) + '...' : query;
            setCurrentTitle(title);
        }

        const userMsg = {
            sender: 'User',
            content: query,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        const updatedWithUser = [...messages, userMsg];
        setMessages(updatedWithUser);
        setInput('');
        setLoading(true);

        // Instantly save user prompt
        persistSession(sessId, title, updatedWithUser);

        try {
            const history = messages.slice(-6).map(m => ({
                role: m.sender === 'User' ? 'user' : 'assistant',
                content: m.content
            }));

            const res = await fetch('http://localhost:8000/api/agent/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: query,
                    studentId: user?.id,
                    studentName: user?.name,
                    studentEmail: user?.email,
                    history
                })
            });

            if (!res.ok) {
                throw new Error(`Agent service responded with status ${res.status}`);
            }

            const data = await res.json();
            const aiMsg = {
                sender: data.sender || 'EduTutor',
                content: data.reply,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            const updatedWithAi = [...updatedWithUser, aiMsg];
            setMessages(updatedWithAi);
            persistSession(sessId, title, updatedWithAi);
        } catch (err) {
            console.warn('[AI Tutor Request Fallback]', err);
            let fallbackSender = 'EduTutor';
            let fallbackReply = `### EduFlow AI Learning Mentor\n\nI received your query: "${query}"\n\nTo connect the live Gemini LLM multi-agent service, please start the Python microservice:\n\`\`\`bash\ncd agent\nuvicorn app.main:app --port 8000 --reload\n\`\`\`\nYour query will be automatically directed to **EduTutor**, **CampusAdvisor**, or **AdminAutoResponder**.`;

            if (query.toLowerCase().includes('university') || query.toLowerCase().includes('module') || query.toLowerCase().includes('syllabus')) {
                fallbackSender = 'CampusAdvisor';
                fallbackReply = `### University Degree Advisor\n\nYour university degree modules and weekly lecture PDF materials are provisioned directly by Faculty Administration. Please open the **University** tab to review your enrolled modules and downloaded lecture notes.`;
            } else if (query.toLowerCase().includes('admin') || query.toLowerCase().includes('certificate') || query.toLowerCase().includes('enrollment')) {
                fallbackSender = 'AdminAutoResponder';
                fallbackReply = `### Administration Support Desk\n\nYour inquiry regarding certificates and enrollment has been logged. Accredited certificates can be validated instantly at \`/verify\`. [EduFlow Support Auto-Responder]`;
            }

            const fallbackMsg = {
                sender: fallbackSender,
                content: fallbackReply,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            const updatedWithFallback = [...updatedWithUser, fallbackMsg];
            setMessages(updatedWithFallback);
            persistSession(sessId, title, updatedWithFallback);
        } finally {
            setLoading(false);
        }
    };

    // Load past conversation
    const handleSelectSession = async (session) => {
        setCurrentSessionId(session.id);
        setCurrentTitle(session.title);
        setLoading(true);

        let loadedMessages = null;

        // Try API first
        if (user) {
            try {
                const res = await api.get(`/ai-chat/sessions/${session.id}`);
                if (res.data?.messages) {
                    loadedMessages = res.data.messages;
                }
            } catch (err) {
                console.warn('[Load Session API Warning]', err);
            }
        }

        // Try LocalStorage
        if (!loadedMessages) {
            try {
                const local = localStorage.getItem(`eduflow_ai_msgs_${session.id}`);
                if (local) {
                    loadedMessages = JSON.parse(local);
                }
            } catch (_) {}
        }

        setMessages(loadedMessages || []);
        setLoading(false);
        setHistoryOpen(false);
    };

    // Start fresh inquiry
    const handleStartNewChat = () => {
        setCurrentSessionId(generateSessionId());
        setCurrentTitle('New Inquiry');
        setMessages([]);
        setInput('');
        setHistoryOpen(false);
    };

    // Delete saved session
    const handleDeleteSession = async (e, sessionIdToDelete) => {
        e.stopPropagation();
        if (!window.confirm('Delete this saved conversation?')) return;

        const localKey = `eduflow_ai_sessions_${user?.id || 'guest'}`;
        const detailKey = `eduflow_ai_msgs_${sessionIdToDelete}`;

        try {
            localStorage.removeItem(detailKey);
        } catch (_) {}

        setPastSessions(prev => {
            const filtered = prev.filter(s => s.id !== sessionIdToDelete);
            try {
                localStorage.setItem(localKey, JSON.stringify(filtered));
            } catch (_) {}
            return filtered;
        });

        if (currentSessionId === sessionIdToDelete) {
            handleStartNewChat();
        }

        if (user) {
            try {
                await api.delete(`/ai-chat/sessions/${sessionIdToDelete}`);
            } catch (err) {
                console.warn('[Delete Session Warning]', err);
            }
        }
    };

    const getAgentBadge = (sender) => {
        if (sender === 'CampusAdvisor') {
            return {
                label: 'CampusAdvisor',
                color: '#c084fc',
                bg: 'rgba(192, 132, 252, 0.1)',
                border: 'rgba(192, 132, 252, 0.25)'
            };
        }
        if (sender === 'AdminAutoResponder') {
            return {
                label: 'AdminAutoResponder',
                color: '#34d399',
                bg: 'rgba(52, 211, 153, 0.1)',
                border: 'rgba(52, 211, 153, 0.25)'
            };
        }
        return {
            label: 'EduTutor AI',
            color: '#38bdf8',
            bg: 'rgba(56, 189, 248, 0.1)',
            border: 'rgba(56, 189, 248, 0.25)'
        };
    };

    const hasMessages = messages.length > 0;

    const filteredPastSessions = pastSessions.filter(s =>
        (s.title || '').toLowerCase().includes(historySearch.toLowerCase()) ||
        (s.last_message || '').toLowerCase().includes(historySearch.toLowerCase())
    );

    return (
        <div
            style={{
                minHeight: '100vh',
                backgroundColor: '#000000',
                color: '#ffffff',
                padding: '115px 20px 40px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: hasMessages ? 'flex-start' : 'center',
                boxSizing: 'border-box',
                position: 'relative'
            }}
        >
            <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto', flex: 1, display: 'flex', flexDirection: 'column' }}>
                {/* TOP ACTION BAR: Past Chats Drawer Trigger + New Chat */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '20px',
                        paddingBottom: '12px',
                        borderBottom: '1px solid #18181b'
                    }}
                >
                    {/* Past Chats Button */}
                    <button
                        type="button"
                        onClick={() => setHistoryOpen(true)}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            background: '#121214',
                            border: '1px solid #27272a',
                            color: '#e4e4e7',
                            padding: '7px 16px',
                            borderRadius: '9999px',
                            fontSize: '0.84rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#18181b';
                            e.currentTarget.style.borderColor = '#38bdf8';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#121214';
                            e.currentTarget.style.borderColor = '#27272a';
                        }}
                    >
                        <FiClock size={14} color="#38bdf8" />
                        <span>Past Chats</span>
                        {pastSessions.length > 0 && (
                            <span
                                style={{
                                    background: 'rgba(56, 189, 248, 0.16)',
                                    color: '#38bdf8',
                                    fontSize: '0.74rem',
                                    fontWeight: 700,
                                    padding: '1px 8px',
                                    borderRadius: '9999px',
                                    marginLeft: '2px'
                                }}
                            >
                                {pastSessions.length}
                            </span>
                        )}
                    </button>

                    {/* New Conversation Button */}
                    <button
                        type="button"
                        onClick={handleStartNewChat}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            background: '#121214',
                            border: '1px solid #27272a',
                            color: '#a1a1aa',
                            padding: '7px 15px',
                            borderRadius: '9999px',
                            fontSize: '0.82rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#18181b';
                            e.currentTarget.style.color = '#ffffff';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#121214';
                            e.currentTarget.style.color = '#a1a1aa';
                        }}
                    >
                        <FiPlus size={14} />
                        <span>New Chat</span>
                    </button>
                </div>

                {/* START SCREEN HERO (Shown when no messages loaded) */}
                {!hasMessages ? (
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center',
                            margin: 'auto 0',
                            padding: '30px 0 50px'
                        }}
                    >
                        {/* Top Pill Badge */}
                        <div
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '5px 14px',
                                borderRadius: '9999px',
                                backgroundColor: 'rgba(37, 99, 235, 0.12)',
                                border: '1px solid rgba(37, 99, 235, 0.3)',
                                color: '#38bdf8',
                                fontSize: '0.78rem',
                                fontWeight: 600,
                                marginBottom: '18px',
                                letterSpacing: '0.02em'
                            }}
                        >
                            <FiZap size={13} />
                            <span>EduFlow AI</span>
                        </div>

                        {/* Main Heading */}
                        <h1
                            style={{
                                fontSize: '2.5rem',
                                fontWeight: 700,
                                color: '#ffffff',
                                margin: '0 0 12px',
                                letterSpacing: '-0.02em',
                                lineHeight: 1.2
                            }}
                        >
                            How can I help you today?
                        </h1>

                        {/* Subtitle */}
                        <p
                            style={{
                                fontSize: '0.96rem',
                                color: '#9ca3af',
                                margin: '0 0 34px',
                                maxWidth: '620px',
                                lineHeight: 1.6
                            }}
                        >
                            Ask about course concepts, live code debugging, university degree modules,
                            academic syllabus pacing, or administrative guidance. All chats are saved automatically.
                        </p>

                        {/* Suggested Prompts Vertical List */}
                        <div
                            style={{
                                width: '100%',
                                maxWidth: '580px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '10px'
                            }}
                        >
                            {SUGGESTED_PROMPTS.map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => handleSendMessage(p.question)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '14px',
                                        padding: '12px 18px',
                                        borderRadius: '14px',
                                        backgroundColor: '#0c0c0e',
                                        border: '1px solid #1f1f23',
                                        color: '#e5e7eb',
                                        fontSize: '0.92rem',
                                        fontWeight: 500,
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s ease',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = '#18181b';
                                        e.currentTarget.style.borderColor = '#27272a';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = '#0c0c0e';
                                        e.currentTarget.style.borderColor = '#1f1f23';
                                    }}
                                >
                                    <div
                                        style={{
                                            width: '32px',
                                            height: '32px',
                                            borderRadius: '50%',
                                            backgroundColor: p.iconBg,
                                            color: p.iconColor,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0
                                        }}
                                    >
                                        {p.icon}
                                    </div>
                                    <span style={{ lineHeight: 1.4 }}>{p.question}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    /* ACTIVE CHAT FEED (Centered Dark Theme Stream) */
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '22px', paddingBottom: '100px' }}>
                        {/* Session Title Pill */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
                            <span
                                style={{
                                    fontSize: '0.78rem',
                                    color: '#71717a',
                                    background: '#09090b',
                                    border: '1px solid #1f1f23',
                                    padding: '3px 12px',
                                    borderRadius: '9999px',
                                    maxWidth: '85%',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                Session: {currentTitle}
                            </span>
                        </div>

                        {messages.map((m, idx) => {
                            const isUser = m.sender === 'User';
                            const badge = getAgentBadge(m.sender);

                            return (
                                <div
                                    key={idx}
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: isUser ? 'flex-end' : 'flex-start',
                                        width: '100%'
                                    }}
                                >
                                    {!isUser && (
                                        <div
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                marginBottom: '8px',
                                                padding: '3px 10px',
                                                borderRadius: '9999px',
                                                backgroundColor: badge.bg,
                                                color: badge.color,
                                                border: `1px solid ${badge.border}`,
                                                fontSize: '0.74rem',
                                                fontWeight: 600
                                            }}
                                        >
                                            <FiCpu size={12} />
                                            <span>{badge.label}</span>
                                            <span style={{ color: '#71717a' }}>· {m.timestamp}</span>
                                        </div>
                                    )}

                                    <div
                                        style={{
                                            maxWidth: isUser ? '80%' : '100%',
                                            padding: isUser ? '12px 18px' : '4px 0',
                                            borderRadius: isUser ? '20px 20px 4px 20px' : '0',
                                            backgroundColor: isUser ? '#18181b' : 'transparent',
                                            border: isUser ? '1px solid #27272a' : 'none',
                                            color: '#ffffff',
                                            wordBreak: 'break-word',
                                            lineHeight: 1.6
                                        }}
                                    >
                                        {isUser ? (
                                            <p style={{ margin: 0, fontSize: '0.95rem' }}>{m.content}</p>
                                        ) : (
                                            <>
                                                <RenderFormattedContent content={m.content} />
                                                {/* Contextual Follow-up Chips for Assistant */}
                                                {idx === messages.length - 1 && !loading && (
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px' }}>
                                                        {[
                                                            'Explain this with a practical code example',
                                                            'What are common edge cases or gotchas?',
                                                            'Give me a practice quiz question on this'
                                                        ].map((chip) => (
                                                            <button
                                                                key={chip}
                                                                type="button"
                                                                onClick={() => handleSendMessage(chip)}
                                                                style={{
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '6px',
                                                                    padding: '6px 14px',
                                                                    borderRadius: '9999px',
                                                                    backgroundColor: '#18181b',
                                                                    color: '#a1a1aa',
                                                                    border: '1px solid #27272a',
                                                                    fontSize: '0.8rem',
                                                                    fontWeight: 500,
                                                                    cursor: 'pointer',
                                                                    transition: 'all 0.15s ease'
                                                                }}
                                                            >
                                                                <FiZap size={12} color="#38bdf8" />
                                                                <span>{chip}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>

                                    {isUser && (
                                        <span style={{ fontSize: '0.72rem', color: '#71717a', marginTop: '4px' }}>
                                            {m.timestamp}
                                        </span>
                                    )}
                                </div>
                            );
                        })}

                        {loading && (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '6px' }}>
                                <div
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: '3px 10px',
                                        borderRadius: '9999px',
                                        backgroundColor: 'rgba(56, 189, 248, 0.1)',
                                        color: '#38bdf8',
                                        border: '1px solid rgba(56, 189, 248, 0.25)',
                                        fontSize: '0.74rem',
                                        fontWeight: 600
                                    }}
                                >
                                    <FiCpu size={12} className="spin" />
                                    <span>Consulting Multi-Agent Graph...</span>
                                </div>
                                <div style={{ color: '#71717a', fontSize: '0.88rem', padding: '6px 0' }}>
                                    Thinking...
                                </div>
                            </div>
                        )}

                        <div ref={chatEndRef} />
                    </div>
                )}

                {/* BOTTOM FLOATING SLEEK PILL INPUT BAR */}
                <div
                    style={{
                        position: 'sticky',
                        bottom: '24px',
                        left: 0,
                        right: 0,
                        width: '100%',
                        margin: '0 auto',
                        zIndex: 40,
                        background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.85) 40%, #000000 100%)',
                        paddingTop: '16px'
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            backgroundColor: '#121214',
                            border: '1px solid #27272a',
                            borderRadius: '9999px',
                            padding: '7px 8px 7px 16px',
                            boxShadow: '0 12px 36px rgba(0, 0, 0, 0.6)',
                            transition: 'border-color 0.2s ease'
                        }}
                    >
                        <button
                            type="button"
                            onClick={handleStartNewChat}
                            title="Start fresh inquiry"
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: '#71717a',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '4px',
                                borderRadius: '50%',
                                transition: 'color 0.15s ease'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#ffffff'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = '#71717a'; }}
                        >
                            <FiPlus size={18} />
                        </button>

                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSendMessage();
                            }}
                            placeholder="Ask EduFlow AI a question ✨"
                            disabled={loading}
                            style={{
                                flex: 1,
                                border: 'none',
                                outline: 'none',
                                backgroundColor: 'transparent',
                                color: '#ffffff',
                                fontSize: '0.94rem'
                            }}
                        />

                        <button
                            type="button"
                            onClick={() => handleSendMessage()}
                            disabled={loading || !input.trim()}
                            style={{
                                width: '38px',
                                height: '38px',
                                borderRadius: '50%',
                                backgroundColor: input.trim() ? '#2563eb' : '#27272a',
                                color: '#ffffff',
                                border: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: input.trim() ? 'pointer' : 'default',
                                transition: 'all 0.2s ease',
                                flexShrink: 0
                            }}
                            title="Send inquiry"
                        >
                            <FiSend size={15} />
                        </button>
                    </div>
                </div>
            </div>

            {/* PAST CONVERSATIONS SLIDE-OVER DRAWER */}
            {historyOpen && (
                <div
                    onClick={() => setHistoryOpen(false)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.75)',
                        backdropFilter: 'blur(5px)',
                        zIndex: 9999,
                        display: 'flex',
                        justifyContent: 'flex-start',
                        animation: 'overlayFadeIn 0.2s ease'
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: 'min(100%, 390px)',
                            height: '100%',
                            backgroundColor: '#0c0c0e',
                            borderRight: '1px solid #27272a',
                            boxShadow: '16px 0 40px rgba(0,0,0,0.7)',
                            display: 'flex',
                            flexDirection: 'column',
                            padding: '24px 20px',
                            boxSizing: 'border-box',
                            animation: 'modalRiseSpring 0.25s ease'
                        }}
                    >
                        {/* Drawer Header */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div
                                    style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '50%',
                                        backgroundColor: 'rgba(56, 189, 248, 0.12)',
                                        color: '#38bdf8',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <FiClock size={18} />
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>
                                        Past Conversations
                                    </h3>
                                    <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#71717a' }}>
                                        {pastSessions.length} saved {pastSessions.length === 1 ? 'chat' : 'chats'}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setHistoryOpen(false)}
                                aria-label="Close drawer"
                                style={{
                                    background: '#18181b',
                                    border: '1px solid #27272a',
                                    borderRadius: '50%',
                                    width: '32px',
                                    height: '32px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#a1a1aa',
                                    cursor: 'pointer'
                                }}
                            >
                                <FiX size={16} />
                            </button>
                        </div>

                        {/* Search Input */}
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                backgroundColor: '#141417',
                                border: '1px solid #27272a',
                                borderRadius: '9999px',
                                padding: '8px 14px',
                                marginBottom: '16px'
                            }}
                        >
                            <FiSearch size={14} color="#71717a" />
                            <input
                                type="text"
                                value={historySearch}
                                onChange={(e) => setHistorySearch(e.target.value)}
                                placeholder="Search past inquiries..."
                                style={{
                                    flex: 1,
                                    border: 'none',
                                    outline: 'none',
                                    backgroundColor: 'transparent',
                                    color: '#ffffff',
                                    fontSize: '0.86rem'
                                }}
                            />
                            {historySearch && (
                                <button
                                    type="button"
                                    onClick={() => setHistorySearch('')}
                                    style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer', padding: 0 }}
                                >
                                    <FiX size={13} />
                                </button>
                            )}
                        </div>

                        {/* Start New Conversation Button */}
                        <button
                            type="button"
                            onClick={handleStartNewChat}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                width: '100%',
                                padding: '10px 16px',
                                borderRadius: '9999px',
                                backgroundColor: '#2563eb',
                                color: '#ffffff',
                                border: 'none',
                                fontSize: '0.88rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                                marginBottom: '18px',
                                boxShadow: '0 4px 14px rgba(37,99,235,0.35)',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            <FiPlus size={16} />
                            <span>Start Fresh Conversation</span>
                        </button>

                        {/* Conversations List */}
                        <div
                            style={{
                                flex: 1,
                                overflowY: 'auto',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '10px',
                                paddingRight: '4px'
                            }}
                        >
                            {loadingHistory ? (
                                <div style={{ textAlign: 'center', color: '#71717a', padding: '30px 0', fontSize: '0.88rem' }}>
                                    Loading saved chats...
                                </div>
                            ) : filteredPastSessions.length === 0 ? (
                                <div
                                    style={{
                                        textAlign: 'center',
                                        padding: '40px 16px',
                                        color: '#71717a',
                                        backgroundColor: '#121214',
                                        borderRadius: '14px',
                                        border: '1px solid #1f1f23'
                                    }}
                                >
                                    <FiMessageSquare size={32} color="#3f3f46" style={{ marginBottom: '8px' }} />
                                    <p style={{ margin: '0 0 4px', fontSize: '0.92rem', fontWeight: 600, color: '#e4e4e7' }}>
                                        {historySearch ? 'No matching chats found' : 'No saved chats yet'}
                                    </p>
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#71717a' }}>
                                        {historySearch ? 'Try a different search keyword.' : 'Questions you ask EduFlow AI will appear here automatically.'}
                                    </p>
                                </div>
                            ) : (
                                filteredPastSessions.map((sess) => {
                                    const isActive = sess.id === currentSessionId;

                                    return (
                                        <div
                                            key={sess.id}
                                            onClick={() => handleSelectSession(sess)}
                                            style={{
                                                padding: '12px 14px',
                                                borderRadius: '12px',
                                                backgroundColor: isActive ? '#18181b' : '#121214',
                                                border: isActive ? '1px solid #38bdf8' : '1px solid #1f1f23',
                                                cursor: 'pointer',
                                                transition: 'all 0.15s ease',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '6px'
                                            }}
                                            onMouseEnter={(e) => {
                                                if (!isActive) {
                                                    e.currentTarget.style.backgroundColor = '#18181b';
                                                    e.currentTarget.style.borderColor = '#27272a';
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                if (!isActive) {
                                                    e.currentTarget.style.backgroundColor = '#121214';
                                                    e.currentTarget.style.borderColor = '#1f1f23';
                                                }
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                                <h4
                                                    style={{
                                                        margin: 0,
                                                        fontSize: '0.88rem',
                                                        fontWeight: 700,
                                                        color: isActive ? '#38bdf8' : '#ffffff',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                        flex: 1
                                                    }}
                                                >
                                                    {sess.title || 'Inquiry'}
                                                </h4>

                                                {/* Delete Button */}
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleDeleteSession(e, sess.id)}
                                                    title="Delete conversation"
                                                    style={{
                                                        background: 'transparent',
                                                        border: 'none',
                                                        color: '#71717a',
                                                        cursor: 'pointer',
                                                        padding: '2px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        borderRadius: '4px'
                                                    }}
                                                    onMouseEnter={(e) => { e.currentTarget.style.color = '#ef4444'; }}
                                                    onMouseLeave={(e) => { e.currentTarget.style.color = '#71717a'; }}
                                                >
                                                    <FiTrash2 size={13} />
                                                </button>
                                            </div>

                                            {sess.last_message && (
                                                <p
                                                    style={{
                                                        margin: 0,
                                                        fontSize: '0.78rem',
                                                        color: '#71717a',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                        lineHeight: 1.4
                                                    }}
                                                >
                                                    {sess.last_message}
                                                </p>
                                            )}

                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.72rem', color: '#52525b', marginTop: '2px' }}>
                                                <span>{formatSessionDate(sess.updated_at)}</span>
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                    {sess.message_count ? `${sess.message_count} msgs` : ''}
                                                    <FiChevronRight size={11} />
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AiTutor;
