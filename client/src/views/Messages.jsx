import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    FiSend,
    FiSearch,
    FiPlus,
    FiUsers,
    FiUser,
    FiMessageSquare,
    FiCheck,
    FiChevronLeft,
    FiX,
    FiInfo,
    FiSmile,
    FiPaperclip,
    FiShield
} from 'react-icons/fi';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';
import { getSocket } from '../utils/socket';
import { getAssetUrl } from '../utils/media';

const POPULAR_EMOJIS = [
    '😀','😃','😄','😁','😆','😅','😂','🤣',
    '😊','😇','🙂','😉','😍','🥰','😘','😋',
    '😎','🤓','🤔','🫡','👍','👎','👏','🙌',
    '🤝','🙏','💪','❤️','💙','🔥','✨','🎉',
    '🚀','💡','📚','🎓','💻','⚡','✅','⭐'
];

/**
 * Robust User Avatar Component
 * - For Admin: Strictly renders a React Icon person icon (<FiUser />) inside a dark pill/circle
 * - For others: Renders image with seamless initials fallback if image fails
 */
const UserAvatar = ({ user: targetUser, role, name, size = 40, iconSize = 18 }) => {
    const isAdmin = role === 'admin' || targetUser?.role === 'admin';
    const [imgFailed, setImgFailed] = useState(false);

    if (isAdmin) {
        return (
            <div
                style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    borderRadius: '50%',
                    backgroundColor: '#0f172a',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 2px 6px rgba(15,23,42,0.25)'
                }}
                title={`${name || 'Admin'} (Admin)`}
            >
                <FiUser size={iconSize} />
            </div>
        );
    }

    const rawImg = targetUser?.profile_image;
    const initialName = name || targetUser?.name || 'User';
    const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(initialName)}&background=2563eb&color=ffffff&bold=true`;

    if (!rawImg || imgFailed) {
        return (
            <img
                src={fallbackUrl}
                alt={initialName}
                style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    flexShrink: 0,
                    border: '1px solid #e2e8f0'
                }}
            />
        );
    }

    return (
        <img
            src={getAssetUrl(rawImg)}
            alt={initialName}
            onError={() => setImgFailed(true)}
            style={{
                width: `${size}px`,
                height: `${size}px`,
                borderRadius: '50%',
                objectFit: 'cover',
                flexShrink: 0,
                border: '1px solid #e2e8f0'
            }}
        />
    );
};

const Messages = () => {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const [conversations, setConversations] = useState([]);
    const [selectedConv, setSelectedConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'direct' | 'group'
    const [loading, setLoading] = useState(true);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [typingUsers, setTypingUsers] = useState({});

    // Mobile state: whether viewing active chat on small screen
    const [mobileChatActive, setMobileChatActive] = useState(false);

    // Modal state for starting new chat or group
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTab, setModalTab] = useState('direct'); // 'direct' | 'group' | 'discover'
    const [contacts, setContacts] = useState([]);
    const [discoverableGroups, setDiscoverableGroups] = useState([]);
    const [newGroupTitle, setNewGroupTitle] = useState('');
    const [newGroupDesc, setNewGroupDesc] = useState('');
    const [selectedContactIds, setSelectedContactIds] = useState([]);
    const [memberSearch, setMemberSearch] = useState('');
    const [memberRoleFilter, setMemberRoleFilter] = useState('all');
    const [createGroupError, setCreateGroupError] = useState('');

    // Photo Attach State
    const [attachedImage, setAttachedImage] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const fileInputRef = useRef(null);

    // Emoji Picker State
    const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
    const emojiPickerRef = useRef(null);

    // Group info modal
    const [showGroupInfo, setShowGroupInfo] = useState(false);

    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const token = localStorage.getItem('token');

    // Parse conversationId from query string if present
    const queryParams = new URLSearchParams(location.search);
    const initialConvId = queryParams.get('conversationId');

    // 1. Initial Load of Conversations
    useEffect(() => {
        fetchConversations(initialConvId);
    }, [initialConvId]);

    // Close emoji picker on click outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target)) {
                setEmojiPickerOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // 2. Setup Socket.IO connection
    useEffect(() => {
        if (!token) return;
        const socket = getSocket(token);
        if (!socket) return;

        // Listen for new messages
        socket.on('new_message', (newMsg) => {
            if (selectedConv && String(newMsg.conversation_id) === String(selectedConv.id)) {
                setMessages((prev) => {
                    if (prev.some((m) => m.id === newMsg.id)) return prev;
                    return [...prev, newMsg];
                });
            }

            // Update conversation snippet in list
            setConversations((prev) =>
                prev.map((c) => {
                    if (String(c.id) === String(newMsg.conversation_id)) {
                        return {
                            ...c,
                            last_message: newMsg.message_text,
                            last_message_at: newMsg.created_at,
                            unread_count:
                                selectedConv?.id === c.id || newMsg.sender_id === user?.id
                                    ? 0
                                    : Number(c.unread_count || 0) + 1
                        };
                    }
                    return c;
                })
            );
        });

        // Listen for conversation updates / new chat created
        socket.on('conversation_updated', () => {
            fetchConversations();
        });

        // Listen for typing indicators
        socket.on('user_typing', ({ conversationId, userId: typingId, userName, isTyping }) => {
            if (selectedConv && String(conversationId) === String(selectedConv.id) && typingId !== user?.id) {
                setTypingUsers((prev) => ({
                    ...prev,
                    [typingId]: isTyping ? userName : null
                }));
            }
        });

        return () => {
            socket.off('new_message');
            socket.off('conversation_updated');
            socket.off('user_typing');
        };
    }, [token, selectedConv, user]);

    // 3. Join/Leave Socket room when selected conversation changes
    useEffect(() => {
        if (!token || !selectedConv) return;
        const socket = getSocket(token);
        if (!socket) return;

        socket.emit('join_conversation', selectedConv.id);

        return () => {
            socket.emit('leave_conversation', selectedConv.id);
        };
    }, [token, selectedConv]);

    // Scroll to bottom on new message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchConversations = async (selectId = null) => {
        try {
            const res = await api.get('/messages/conversations');
            const data = Array.isArray(res.data) ? res.data : [];
            setConversations(data);

            if (selectId) {
                const target = data.find((c) => String(c.id) === String(selectId));
                if (target) {
                    handleSelectConversation(target);
                } else if (data.length > 0 && !selectedConv) {
                    handleSelectConversation(data[0]);
                }
            } else if (!selectedConv && data.length > 0) {
                handleSelectConversation(data[0]);
            }
        } catch (err) {
            console.error('Failed to fetch conversations:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectConversation = async (conv) => {
        setSelectedConv(conv);
        setMobileChatActive(true);
        setMessagesLoading(true);
        setAttachedImage(null);
        setEmojiPickerOpen(false);

        // Mark as read in local state
        setConversations((prev) =>
            prev.map((c) => (c.id === conv.id ? { ...c, unread_count: 0 } : c))
        );

        try {
            const res = await api.get(`/messages/conversations/${conv.id}/messages`);
            setMessages(res.data);
        } catch (err) {
            console.error('Failed to fetch messages for conversation:', err);
        } finally {
            setMessagesLoading(false);
        }
    };

    // Photo file selection & upload
    const handleFileSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please select an image file (PNG, JPG, WEBP).');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('Image size exceeds 5MB limit.');
            return;
        }

        setUploadingImage(true);
        try {
            const formData = new FormData();
            formData.append('image', file);
            const res = await api.post('/messages/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setAttachedImage(res.data.url);
        } catch (err) {
            console.error('Photo upload failed:', err);
            alert(err.response?.data?.message || 'Failed to upload photo.');
        } finally {
            setUploadingImage(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    // Emoji select
    const handleEmojiClick = (emoji) => {
        setInputText((prev) => prev + emoji);
        setEmojiPickerOpen(false);
    };

    const handleSendMessage = async (e) => {
        e?.preventDefault();
        const text = inputText.trim();
        if ((!text && !attachedImage) || !selectedConv) return;

        const currentImage = attachedImage;
        setInputText('');
        setAttachedImage(null);
        setEmojiPickerOpen(false);

        // Stop typing indicator
        const socket = getSocket(token);
        if (socket) {
            socket.emit('typing', { conversationId: selectedConv.id, isTyping: false });
        }

        try {
            const res = await api.post(`/messages/conversations/${selectedConv.id}/messages`, {
                text: text || 'Photo',
                attachmentUrl: currentImage || null
            });
            const newMsg = res.data;

            setMessages((prev) => {
                if (prev.some((m) => m.id === newMsg.id)) return prev;
                return [...prev, newMsg];
            });

            // Update conversation in list
            setConversations((prev) =>
                prev.map((c) =>
                    c.id === selectedConv.id
                        ? { ...c, last_message: text || 'Photo', last_message_at: new Date().toISOString() }
                        : c
                )
            );
        } catch (err) {
            console.error('Failed to send message:', err);
        }
    };

    const handleInputChange = (e) => {
        setInputText(e.target.value);

        const socket = getSocket(token);
        if (socket && selectedConv) {
            socket.emit('typing', { conversationId: selectedConv.id, isTyping: true });

            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(() => {
                socket.emit('typing', { conversationId: selectedConv.id, isTyping: false });
            }, 2500);
        }
    };

    // Contacts & Modal Handlers
    const openNewChatModal = async () => {
        setModalOpen(true);
        setCreateGroupError('');
        try {
            const [contactsRes, groupsRes] = await Promise.all([
                api.get('/messages/contacts'),
                api.get('/messages/discover-groups')
            ]);
            setContacts(contactsRes.data);
            setDiscoverableGroups(groupsRes.data);
        } catch (err) {
            console.error('Failed to fetch modal data:', err);
        }
    };

    const handleStartDirectChat = async (recipientId) => {
        try {
            const res = await api.post('/messages/conversations/direct', { recipientId });
            setModalOpen(false);
            await fetchConversations(res.data.conversationId);
        } catch (err) {
            console.error('Failed to start direct chat:', err);
        }
    };

    const handleCreateGroup = async (e) => {
        e.preventDefault();
        setCreateGroupError('');
        if (!newGroupTitle.trim()) return;

        // If user is student, ensure they only add fellow students
        if (user?.role === 'student') {
            const nonStudents = contacts.filter(
                (c) => selectedContactIds.includes(c.id) && c.role !== 'student'
            );
            if (nonStudents.length > 0) {
                setCreateGroupError('Students can only create group discussions with fellow students.');
                return;
            }
        }

        try {
            const res = await api.post('/messages/conversations/group', {
                title: newGroupTitle.trim(),
                description: newGroupDesc.trim(),
                participantIds: selectedContactIds
            });
            setModalOpen(false);
            setNewGroupTitle('');
            setNewGroupDesc('');
            setSelectedContactIds([]);
            await fetchConversations(res.data.conversationId);
        } catch (err) {
            console.error('Failed to create group:', err);
            setCreateGroupError(err.response?.data?.message || 'Failed to create group discussion');
        }
    };

    const handleJoinGroup = async (groupId) => {
        try {
            await api.post(`/messages/conversations/${groupId}/join`);
            setModalOpen(false);
            await fetchConversations(groupId);
        } catch (err) {
            console.error('Failed to join group:', err);
        }
    };

    // Helpers
    const getConvTitle = (conv) => {
        if (!conv) return '';
        const raw = conv.type === 'direct'
            ? (conv.other_user?.name || 'Academic Support')
            : (conv.title || 'Discussion Group');
        return raw.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]|[\uE000-\uF8FF]/g, '').trim();
    };

    const getRoleBadge = (role) => {
        if (role === 'admin') {
            return (
                <span style={{ fontSize: '0.68rem', backgroundColor: '#fee2e2', color: '#dc2626', padding: '2px 8px', borderRadius: '9999px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                    <FiUser size={10} /> Admin
                </span>
            );
        }
        if (role === 'instructor') {
            return (
                <span style={{ fontSize: '0.68rem', backgroundColor: '#e0e7ff', color: '#2563eb', padding: '2px 8px', borderRadius: '9999px', fontWeight: 700 }}>
                    Instructor
                </span>
            );
        }
        return (
            <span style={{ fontSize: '0.68rem', backgroundColor: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '9999px', fontWeight: 600 }}>
                Student
            </span>
        );
    };

    const formatTimestamp = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        const now = new Date();
        const diffMs = now - d;
        const diffMins = Math.floor(diffMs / 60000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (d.toDateString() === now.toDateString()) {
            return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    // Filter conversations for sidebar
    const filteredConversations = conversations.filter((c) => {
        if (activeFilter === 'direct' && c.type !== 'direct') return false;
        if (activeFilter === 'group' && c.type !== 'group') return false;

        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        const title = getConvTitle(c).toLowerCase();
        const lastMsg = (c.last_message || '').toLowerCase();
        return title.includes(q) || lastMsg.includes(q);
    });

    const activeTypingNames = Object.values(typingUsers).filter(Boolean);

    // Available contacts in Create Group modal
    const availableGroupContacts = contacts.filter((c) => {
        // Students can ONLY add students
        if (user?.role === 'student' && c.role !== 'student') {
            return false;
        }
        if (memberRoleFilter !== 'all' && c.role !== memberRoleFilter) {
            return false;
        }
        if (!memberSearch.trim()) return true;
        const q = memberSearch.toLowerCase();
        return c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
    });

    return (
        /* Outer page background: DEEP SLEEK BLACK, zero white strip at top */
        <div
            className="messages-workspace-page"
            style={{
                backgroundColor: '#0a0c10',
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                padding: '95px 20px 28px 20px',
                boxSizing: 'border-box'
            }}
        >
            <div
                className="container"
                style={{
                    maxWidth: '1280px',
                    margin: '0 auto',
                    width: '100%',
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column'
                }}
            >
                {/* Main 2-Column Messaging Shell */}
                <div
                    style={{
                        backgroundColor: '#ffffff',
                        borderRadius: '16px',
                        border: '1px solid #1e293b',
                        boxShadow: '0 16px 48px rgba(0,0,0,0.65)',
                        display: 'grid',
                        gridTemplateColumns: '360px 1fr',
                        height: 'calc(100vh - 135px)',
                        minHeight: '620px',
                        overflow: 'hidden'
                    }}
                    className="messaging-main-grid"
                >
                    {/* LEFT COLUMN: CONVERSATION LIST (WhatsApp Style with EduFlow Blue) */}
                    <div
                        className={`messages-sidebar ${mobileChatActive ? 'mobile-hidden' : ''}`}
                        style={{
                            borderRight: '1px solid #d1d7db',
                            display: 'flex',
                            flexDirection: 'column',
                            backgroundColor: '#ffffff',
                            height: '100%'
                        }}
                    >
                        {/* Sidebar Header */}
                        <div style={{ padding: '14px 18px', backgroundColor: '#f0f2f5', borderBottom: '1px solid #d1d7db' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#111b21', margin: 0 }}>
                                        Chats
                                    </h2>
                                    <span style={{ backgroundColor: '#eff6ff', color: '#2563eb', padding: '2px 8px', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 700 }}>
                                        {conversations.length}
                                    </span>
                                </div>

                                {/* New Chat Button: EduFlow Blue & Fully Rounded */}
                                <button
                                    type="button"
                                    onClick={openNewChatModal}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        backgroundColor: '#2563eb',
                                        color: '#ffffff',
                                        border: 'none',
                                        padding: '7px 16px',
                                        borderRadius: '9999px',
                                        fontSize: '0.8rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        boxShadow: '0 2px 8px rgba(37,99,235,0.25)'
                                    }}
                                >
                                    <FiPlus size={15} />
                                    <span>New Chat</span>
                                </button>
                            </div>

                            {/* Search bar */}
                            <div style={{ position: 'relative' }}>
                                <FiSearch size={15} color="#54656f" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                                <input
                                    type="text"
                                    placeholder="Search or start new chat"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px 8px 36px',
                                        borderRadius: '9999px',
                                        border: 'none',
                                        fontSize: '0.86rem',
                                        outline: 'none',
                                        backgroundColor: '#ffffff',
                                        color: '#111b21',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
                                    }}
                                />
                            </div>

                            {/* Category Filter Pills: EduFlow Blue Active */}
                            <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                                {[
                                    { key: 'all', label: 'All' },
                                    { key: 'direct', label: 'Direct' },
                                    { key: 'group', label: 'Groups' }
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setActiveFilter(tab.key)}
                                        style={{
                                            padding: '4px 14px',
                                            borderRadius: '9999px',
                                            fontSize: '0.78rem',
                                            fontWeight: activeFilter === tab.key ? 700 : 500,
                                            border: 'none',
                                            backgroundColor: activeFilter === tab.key ? '#2563eb' : '#ffffff',
                                            color: activeFilter === tab.key ? '#ffffff' : '#54656f',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease'
                                        }}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Conversations Scroll List */}
                        <div style={{ flex: 1, overflowY: 'auto' }}>
                            {loading ? (
                                <div style={{ padding: '36px', textAlign: 'center', color: '#8696a0', fontSize: '0.88rem' }}>
                                    Loading conversations...
                                </div>
                            ) : filteredConversations.length === 0 ? (
                                <div style={{ padding: '36px 20px', textAlign: 'center', color: '#54656f' }}>
                                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#f0f2f5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto', color: '#54656f' }}>
                                        <FiMessageSquare size={22} />
                                    </div>
                                    <p style={{ margin: '0 0 12px 0', fontSize: '0.88rem', fontWeight: 600 }}>No conversations yet</p>
                                    <button
                                        type="button"
                                        onClick={openNewChatModal}
                                        style={{ backgroundColor: '#2563eb', color: '#ffffff', border: 'none', padding: '7px 18px', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
                                    >
                                        Start a Chat
                                    </button>
                                </div>
                            ) : (
                                filteredConversations.map((conv) => {
                                    const isSelected = selectedConv?.id === conv.id;
                                    const title = getConvTitle(conv);
                                    const unread = Number(conv.unread_count || 0);

                                    return (
                                        <div
                                            key={conv.id}
                                            onClick={() => handleSelectConversation(conv)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                                padding: '12px 16px',
                                                cursor: 'pointer',
                                                backgroundColor: isSelected ? '#f0f2f5' : '#ffffff',
                                                borderLeft: isSelected ? '4px solid #2563eb' : '4px solid transparent',
                                                borderBottom: '1px solid #e9edef',
                                                transition: 'background-color 0.15s ease'
                                            }}
                                            onMouseEnter={(e) => {
                                                if (!isSelected) e.currentTarget.style.backgroundColor = '#f5f6f6';
                                            }}
                                            onMouseLeave={(e) => {
                                                if (!isSelected) e.currentTarget.style.backgroundColor = '#ffffff';
                                            }}
                                        >
                                            {/* Avatar or Group Icon */}
                                            <div style={{ position: 'relative', flexShrink: 0 }}>
                                                {conv.type === 'direct' ? (
                                                    <UserAvatar
                                                        user={conv.other_user}
                                                        role={conv.other_user?.role}
                                                        name={conv.other_user?.name}
                                                        size={44}
                                                        iconSize={20}
                                                    />
                                                ) : (
                                                    <div
                                                        style={{
                                                            width: '44px',
                                                            height: '44px',
                                                            borderRadius: '50%',
                                                            backgroundColor: '#eff6ff',
                                                            color: '#2563eb',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            fontSize: '1.1rem'
                                                        }}
                                                    >
                                                        <FiUsers size={20} />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Name & Snippet */}
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                                                    <span
                                                        style={{
                                                            fontWeight: unread > 0 ? 800 : 600,
                                                            fontSize: '0.92rem',
                                                            color: '#111b21',
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis'
                                                        }}
                                                    >
                                                        {title}
                                                    </span>
                                                    <span style={{ fontSize: '0.72rem', color: unread > 0 ? '#2563eb' : '#667781', fontWeight: unread > 0 ? 700 : 400, flexShrink: 0 }}>
                                                        {formatTimestamp(conv.last_message_at || conv.updated_at)}
                                                    </span>
                                                </div>

                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <p
                                                        style={{
                                                            margin: 0,
                                                            fontSize: '0.82rem',
                                                            color: unread > 0 ? '#111b21' : '#667781',
                                                            fontWeight: unread > 0 ? 600 : 400,
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis'
                                                        }}
                                                    >
                                                        {conv.last_message || 'No messages yet'}
                                                    </p>

                                                    {unread > 0 && (
                                                        <span
                                                            style={{
                                                                backgroundColor: '#2563eb',
                                                                color: '#ffffff',
                                                                borderRadius: '9999px',
                                                                padding: '1px 8px',
                                                                fontSize: '0.68rem',
                                                                fontWeight: 800,
                                                                marginLeft: '6px',
                                                                flexShrink: 0
                                                            }}
                                                        >
                                                            {unread}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* RIGHT COLUMN: ACTIVE CHAT THREAD (EduFlow Blue Themed) */}
                    <div
                        className={`messages-chat-pane ${!mobileChatActive ? 'mobile-hidden' : ''}`}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            backgroundColor: '#efeae2',
                            height: '100%',
                            position: 'relative'
                        }}
                    >
                        {selectedConv ? (
                            <>
                                {/* Active Chat Top Bar */}
                                <div
                                    style={{
                                        padding: '10px 18px',
                                        borderBottom: '1px solid #d1d7db',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        backgroundColor: '#f0f2f5',
                                        zIndex: 10
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        {/* Mobile Back Button */}
                                        <button
                                            type="button"
                                            className="mobile-back-btn"
                                            onClick={() => setMobileChatActive(false)}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                padding: '4px',
                                                color: '#54656f',
                                                display: 'none'
                                            }}
                                        >
                                            <FiChevronLeft size={22} />
                                        </button>

                                        {/* Active Target Avatar */}
                                        {selectedConv.type === 'direct' ? (
                                            <UserAvatar
                                                user={selectedConv.other_user}
                                                role={selectedConv.other_user?.role}
                                                name={selectedConv.other_user?.name}
                                                size={40}
                                                iconSize={18}
                                            />
                                        ) : (
                                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <FiUsers size={18} />
                                            </div>
                                        )}

                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 700, color: '#111b21' }}>
                                                    {getConvTitle(selectedConv)}
                                                </h3>
                                                {selectedConv.type === 'direct' && getRoleBadge(selectedConv.other_user?.role)}
                                            </div>

                                            <span style={{ fontSize: '0.74rem', color: '#667781' }}>
                                                {selectedConv.type === 'direct'
                                                    ? `${selectedConv.other_user?.email || 'Active in discussion'}`
                                                    : `${selectedConv.participant_count || selectedConv.participants?.length || 2} members in discussion`}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {selectedConv.type === 'group' && (
                                            <button
                                                type="button"
                                                onClick={() => setShowGroupInfo(true)}
                                                style={{
                                                    background: 'none',
                                                    border: '1px solid #cbd5e1',
                                                    padding: '5px 14px',
                                                    borderRadius: '9999px',
                                                    cursor: 'pointer',
                                                    fontSize: '0.8rem',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    color: '#54656f',
                                                    backgroundColor: '#ffffff'
                                                }}
                                            >
                                                <FiInfo size={14} />
                                                <span>Group Info</span>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Messages Stream Area */}
                                <div
                                    style={{
                                        flex: 1,
                                        overflowY: 'auto',
                                        padding: '18px 24px',
                                        backgroundColor: '#efeae2',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '8px'
                                    }}
                                >
                                    {messagesLoading ? (
                                        <div style={{ textAlign: 'center', padding: '30px', color: '#8696a0', fontSize: '0.88rem' }}>
                                            Loading messages...
                                        </div>
                                    ) : messages.length === 0 ? (
                                        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#54656f' }}>
                                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                                                <FiMessageSquare size={22} color="#2563eb" />
                                            </div>
                                            <p style={{ margin: '0 0 6px 0', fontWeight: 600, fontSize: '0.94rem' }}>
                                                Start of discussion
                                            </p>
                                            <p style={{ margin: 0, fontSize: '0.82rem', color: '#8696a0' }}>
                                                Send a message or photo to start collaborating in real-time.
                                            </p>
                                        </div>
                                    ) : (
                                        messages.map((msg) => {
                                            const isMe = msg.sender_id === user?.id;

                                            if (msg.is_system) {
                                                return (
                                                    <div key={msg.id} style={{ textAlign: 'center', margin: '6px 0' }}>
                                                        <span
                                                            style={{
                                                                backgroundColor: '#ffffff',
                                                                color: '#54656f',
                                                                padding: '4px 14px',
                                                                borderRadius: '9999px',
                                                                fontSize: '0.74rem',
                                                                display: 'inline-block',
                                                                boxShadow: '0 1px 0.5px rgba(11,20,26,.13)'
                                                            }}
                                                        >
                                                            {msg.message_text}
                                                        </span>
                                                    </div>
                                                );
                                            }

                                            return (
                                                <div
                                                    key={msg.id}
                                                    style={{
                                                        display: 'flex',
                                                        flexDirection: isMe ? 'row-reverse' : 'row',
                                                        alignItems: 'flex-end',
                                                        gap: '8px'
                                                    }}
                                                >
                                                    {/* Sender Avatar for non-me */}
                                                    {!isMe && (
                                                        <UserAvatar
                                                            user={{ profile_image: msg.sender_avatar }}
                                                            role={msg.sender_role}
                                                            name={msg.sender_name}
                                                            size={30}
                                                            iconSize={14}
                                                        />
                                                    )}

                                                    <div style={{ maxWidth: '68%' }}>
                                                        {/* Outgoing Bubble is BLUE (#2563eb) with White text; Incoming is White */}
                                                        <div
                                                            style={{
                                                                padding: '8px 12px 6px 12px',
                                                                borderRadius: isMe ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                                                                backgroundColor: isMe ? '#2563eb' : '#ffffff',
                                                                color: isMe ? '#ffffff' : '#111b21',
                                                                fontSize: '0.9rem',
                                                                lineHeight: 1.45,
                                                                boxShadow: '0 1px 0.5px rgba(11,20,26,.13)',
                                                                border: 'none',
                                                                wordBreak: 'break-word',
                                                                whiteSpace: 'pre-wrap',
                                                                position: 'relative'
                                                            }}
                                                        >
                                                            {/* Sender Name & Role on Group / Incoming Chats */}
                                                            {!isMe && (
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                                                                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: msg.sender_role === 'admin' ? '#0f172a' : '#2563eb' }}>
                                                                        {msg.sender_name}
                                                                    </span>
                                                                    {getRoleBadge(msg.sender_role)}
                                                                </div>
                                                            )}

                                                            {/* Photo Attachment Render */}
                                                            {msg.attachment_url && (
                                                                <div style={{ marginBottom: msg.message_text && msg.message_text !== 'Photo' ? '6px' : '0' }}>
                                                                    <img
                                                                        src={getAssetUrl(msg.attachment_url)}
                                                                        alt="Attached"
                                                                        onClick={() => window.open(getAssetUrl(msg.attachment_url), '_blank')}
                                                                        style={{
                                                                            maxWidth: '100%',
                                                                            maxHeight: '260px',
                                                                            borderRadius: '8px',
                                                                            objectFit: 'cover',
                                                                            cursor: 'pointer',
                                                                            display: 'block'
                                                                        }}
                                                                    />
                                                                </div>
                                                            )}

                                                            {msg.message_text && msg.message_text !== 'Photo' && (
                                                                <div>{msg.message_text}</div>
                                                            )}

                                                            {/* Timestamp & Double Checkmarks */}
                                                            <div
                                                                style={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'flex-end',
                                                                    gap: '3px',
                                                                    marginTop: '3px',
                                                                    fontSize: '0.66rem',
                                                                    color: isMe ? 'rgba(255,255,255,0.85)' : '#667781',
                                                                    userSelect: 'none'
                                                                }}
                                                            >
                                                                <span>
                                                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                </span>
                                                                {isMe && (
                                                                    <span style={{ display: 'inline-flex', alignItems: 'center', marginLeft: '3px' }}>
                                                                        <FiCheck size={12} color="#ffffff" />
                                                                        <FiCheck size={12} color="#ffffff" style={{ marginLeft: '-7px' }} />
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}

                                    {/* Typing Indicator */}
                                    {activeTypingNames.length > 0 && (
                                        <div style={{ fontSize: '0.76rem', color: '#54656f', fontStyle: 'italic', padding: '4px 0' }}>
                                            {activeTypingNames.join(', ')} is typing...
                                        </div>
                                    )}

                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Attached Image Thumbnail Preview Bar */}
                                {attachedImage && (
                                    <div
                                        style={{
                                            padding: '8px 16px',
                                            backgroundColor: '#f0f2f5',
                                            borderTop: '1px solid #d1d7db',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px'
                                        }}
                                    >
                                        <div style={{ position: 'relative' }}>
                                            <img
                                                src={getAssetUrl(attachedImage)}
                                                alt="Attached preview"
                                                style={{ width: '52px', height: '52px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #cbd5e1' }}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setAttachedImage(null)}
                                                style={{
                                                    position: 'absolute',
                                                    top: '-6px',
                                                    right: '-6px',
                                                    backgroundColor: '#ef4444',
                                                    color: '#ffffff',
                                                    border: 'none',
                                                    borderRadius: '50%',
                                                    width: '18px',
                                                    height: '18px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    cursor: 'pointer',
                                                    padding: 0
                                                }}
                                                title="Remove photo"
                                            >
                                                <FiX size={12} />
                                            </button>
                                        </div>
                                        <span style={{ fontSize: '0.78rem', color: '#475569', fontWeight: 600 }}>
                                            Photo ready to send
                                        </span>
                                    </div>
                                )}

                                {/* Emoji Popover Box */}
                                {emojiPickerOpen && (
                                    <div
                                        ref={emojiPickerRef}
                                        className="popover-spring"
                                        style={{
                                            position: 'absolute',
                                            bottom: '65px',
                                            left: '16px',
                                            backgroundColor: '#ffffff',
                                            borderRadius: '14px',
                                            boxShadow: '0 12px 36px rgba(0,0,0,0.22)',
                                            border: '1px solid #cbd5e1',
                                            padding: '12px',
                                            width: '310px',
                                            zIndex: 100,
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(8, 1fr)',
                                            gap: '4px',
                                            maxHeight: '220px',
                                            overflowY: 'auto'
                                        }}
                                    >
                                        {POPULAR_EMOJIS.map((emoji) => (
                                            <button
                                                key={emoji}
                                                type="button"
                                                onClick={() => handleEmojiClick(emoji)}
                                                style={{
                                                    background: 'none',
                                                    border: 'none',
                                                    fontSize: '1.25rem',
                                                    cursor: 'pointer',
                                                    padding: '5px',
                                                    borderRadius: '6px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    transition: 'background-color 0.1s'
                                                }}
                                                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#eff6ff'; }}
                                                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Hidden Photo Input */}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    accept="image/*"
                                    style={{ display: 'none' }}
                                    onChange={handleFileSelect}
                                />

                                {/* Reply Input Area (WhatsApp Footer Composer with Blue Send Button) */}
                                <form
                                    onSubmit={handleSendMessage}
                                    style={{
                                        padding: '10px 16px',
                                        borderTop: '1px solid #d1d7db',
                                        backgroundColor: '#f0f2f5',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px'
                                    }}
                                >
                                    {/* Emoji Button (Functional Popover) */}
                                    <button
                                        type="button"
                                        onClick={() => setEmojiPickerOpen((o) => !o)}
                                        title="Emoji Picker"
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: emojiPickerOpen ? '#2563eb' : '#54656f',
                                            cursor: 'pointer',
                                            padding: '4px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        <FiSmile size={22} />
                                    </button>

                                    {/* Photo Attachment Button (Functional File Picker) */}
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        title="Attach Photo"
                                        disabled={uploadingImage}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: attachedImage ? '#2563eb' : '#54656f',
                                            cursor: 'pointer',
                                            padding: '4px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                    >
                                        <FiPaperclip size={20} />
                                    </button>

                                    {/* Input Field */}
                                    <input
                                        type="text"
                                        placeholder={uploadingImage ? 'Uploading photo...' : `Message ${getConvTitle(selectedConv)}...`}
                                        value={inputText}
                                        onChange={handleInputChange}
                                        style={{
                                            flex: 1,
                                            padding: '10px 16px',
                                            borderRadius: '9999px',
                                            border: 'none',
                                            fontSize: '0.9rem',
                                            outline: 'none',
                                            backgroundColor: '#ffffff',
                                            color: '#111b21',
                                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                        }}
                                    />

                                    {/* Circular BLUE Send Button */}
                                    <button
                                        type="submit"
                                        disabled={(!inputText.trim() && !attachedImage) || uploadingImage}
                                        style={{
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: '50%',
                                            backgroundColor: (inputText.trim() || attachedImage) ? '#2563eb' : '#cbd5e1',
                                            color: '#ffffff',
                                            border: 'none',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: (inputText.trim() || attachedImage) ? 'pointer' : 'default',
                                            boxShadow: (inputText.trim() || attachedImage) ? '0 2px 8px rgba(37,99,235,0.35)' : 'none',
                                            transition: 'all 0.15s ease',
                                            flexShrink: 0
                                        }}
                                    >
                                        <FiSend size={16} />
                                    </button>
                                </form>
                            </>
                        ) : (
                            /* Empty Right Panel */
                            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '40px', backgroundColor: '#f0f2f5' }}>
                                <div>
                                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#ffffff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                                        <FiMessageSquare size={30} />
                                    </div>
                                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111b21', marginBottom: '8px' }}>
                                        Select a conversation
                                    </h3>
                                    <p style={{ color: '#667781', fontSize: '0.88rem', maxWidth: '360px', margin: '0 auto 20px auto' }}>
                                        Choose a direct chat or study group from the left, or begin a new discussion.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={openNewChatModal}
                                        style={{ backgroundColor: '#2563eb', color: '#ffffff', border: 'none', padding: '9px 22px', borderRadius: '9999px', fontWeight: 600, fontSize: '0.86rem', cursor: 'pointer' }}
                                    >
                                        Start New Discussion
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* MODAL: START CHAT OR CREATE GROUP */}
            {modalOpen && (
                <div
                    className="admin-modal-overlay"
                    style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.5)', backdropFilter: 'none', WebkitBackdropFilter: 'none', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
                    onClick={() => setModalOpen(false)}
                >
                    <div
                        className="modal-box-spring"
                        style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '580px', width: '100%', padding: '24px', boxShadow: '0 20px 45px rgba(0,0,0,0.25)' }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                                Start Chat or Discussion
                            </h3>
                            <button type="button" onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                                <FiX size={20} />
                            </button>
                        </div>

                        {/* Modal Tabs with Flat Straight Blue Indicator Line (No Curve) */}
                        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
                            <button
                                type="button"
                                className="modal-tab-btn"
                                onClick={() => setModalTab('direct')}
                                style={{
                                    padding: '8px 16px',
                                    fontWeight: modalTab === 'direct' ? 700 : 500,
                                    border: 'none',
                                    borderBottom: modalTab === 'direct' ? '2.5px solid #2563eb' : '2.5px solid transparent',
                                    borderRadius: '0 !important',
                                    background: 'none',
                                    color: modalTab === 'direct' ? '#2563eb' : '#64748b',
                                    cursor: 'pointer',
                                    fontSize: '0.88rem',
                                    marginBottom: '-1px'
                                }}
                            >
                                Direct Message
                            </button>
                            <button
                                type="button"
                                className="modal-tab-btn"
                                onClick={() => setModalTab('group')}
                                style={{
                                    padding: '8px 16px',
                                    fontWeight: modalTab === 'group' ? 700 : 500,
                                    border: 'none',
                                    borderBottom: modalTab === 'group' ? '2.5px solid #2563eb' : '2.5px solid transparent',
                                    borderRadius: '0 !important',
                                    background: 'none',
                                    color: modalTab === 'group' ? '#2563eb' : '#64748b',
                                    cursor: 'pointer',
                                    fontSize: '0.88rem',
                                    marginBottom: '-1px'
                                }}
                            >
                                Create Group
                            </button>
                            <button
                                type="button"
                                className="modal-tab-btn"
                                onClick={() => setModalTab('discover')}
                                style={{
                                    padding: '8px 16px',
                                    fontWeight: modalTab === 'discover' ? 700 : 500,
                                    border: 'none',
                                    borderBottom: modalTab === 'discover' ? '2.5px solid #2563eb' : '2.5px solid transparent',
                                    borderRadius: '0 !important',
                                    background: 'none',
                                    color: modalTab === 'discover' ? '#2563eb' : '#64748b',
                                    cursor: 'pointer',
                                    fontSize: '0.88rem',
                                    marginBottom: '-1px'
                                }}
                            >
                                Join Open Groups
                            </button>
                        </div>

                        {/* Modal Tab 1: Direct Message */}
                        {modalTab === 'direct' && (
                            <div style={{ maxHeight: '340px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '0 0 10px 0' }}>
                                    Select an instructor, faculty staff member, or student to begin chatting:
                                </p>
                                {contacts.map((c) => (
                                    <div
                                        key={c.id}
                                        onClick={() => handleStartDirectChat(c.id)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '10px 14px',
                                            borderRadius: '10px',
                                            border: '1px solid #e2e8f0',
                                            cursor: 'pointer',
                                            transition: 'background-color 0.15s ease'
                                        }}
                                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#eff6ff'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <UserAvatar user={c} role={c.role} name={c.name} size={36} iconSize={16} />
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>{c.name}</span>
                                                    {getRoleBadge(c.role)}
                                                </div>
                                                <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{c.email}</span>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            style={{ backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', padding: '5px 14px', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 600 }}
                                        >
                                            Message
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Modal Tab 2: Create Group */}
                        {modalTab === 'group' && (
                            <form onSubmit={handleCreateGroup} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {createGroupError && (
                                    <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '8px 14px', borderRadius: '9999px', fontSize: '0.82rem' }}>
                                        {createGroupError}
                                    </div>
                                )}

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Discussion Title*</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Full-Stack Web Development Study Circle"
                                        value={newGroupTitle}
                                        onChange={(e) => setNewGroupTitle(e.target.value)}
                                        style={{ width: '100%', padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.86rem' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Description (Optional)</label>
                                    <textarea
                                        rows="2"
                                        placeholder="What will members discuss in this group?"
                                        value={newGroupDesc}
                                        onChange={(e) => setNewGroupDesc(e.target.value)}
                                        style={{ width: '100%', padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.86rem', resize: 'vertical' }}
                                    />
                                </div>

                                {/* ADD MEMBERS SECTION (IMPROVED UI - LEFT ALIGNED, NO GAPS) */}
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                        <label style={{ fontSize: '0.8rem', fontWeight: 600, margin: 0 }}>Add Members:</label>
                                        <span style={{ fontSize: '0.74rem', color: '#2563eb', fontWeight: 700 }}>
                                            Selected: {selectedContactIds.length}
                                        </span>
                                    </div>

                                    {/* Student Restriction Banner vs Admin/Instructor Filter Tabs */}
                                    {user?.role === 'student' ? (
                                        <div
                                            style={{
                                                backgroundColor: '#eff6ff',
                                                border: '1px solid #bfdbfe',
                                                borderRadius: '8px',
                                                padding: '7px 12px',
                                                fontSize: '0.76rem',
                                                color: '#1e40af',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                marginBottom: '8px'
                                            }}
                                        >
                                            <FiInfo size={14} style={{ flexShrink: 0 }} />
                                            <span>Student Study Circle: As a student, you can form study circles with fellow students.</span>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                                            {[
                                                { key: 'all', label: 'All' },
                                                { key: 'student', label: 'Students' },
                                                { key: 'instructor', label: 'Instructors' },
                                                { key: 'admin', label: 'Admins' }
                                            ].map((tab) => (
                                                <button
                                                    key={tab.key}
                                                    type="button"
                                                    onClick={() => setMemberRoleFilter(tab.key)}
                                                    style={{
                                                        padding: '3px 12px',
                                                        borderRadius: '9999px',
                                                        fontSize: '0.72rem',
                                                        fontWeight: memberRoleFilter === tab.key ? 700 : 500,
                                                        border: 'none',
                                                        backgroundColor: memberRoleFilter === tab.key ? '#2563eb' : '#f1f5f9',
                                                        color: memberRoleFilter === tab.key ? '#ffffff' : '#64748b',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    {tab.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Search Contacts in Add Members */}
                                    <div style={{ position: 'relative', marginBottom: '6px' }}>
                                        <FiSearch size={13} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                                        <input
                                            type="text"
                                            placeholder="Search members by name or email..."
                                            value={memberSearch}
                                            onChange={(e) => setMemberSearch(e.target.value)}
                                            style={{
                                                width: '100%',
                                                padding: '6px 12px 6px 30px',
                                                borderRadius: '9999px',
                                                border: '1px solid #cbd5e1',
                                                fontSize: '0.78rem',
                                                outline: 'none',
                                                backgroundColor: '#f8fafc'
                                            }}
                                        />
                                    </div>

                                    {/* Member Selection List */}
                                    <div
                                        style={{
                                            maxHeight: '170px',
                                            overflowY: 'auto',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '8px',
                                            padding: '4px',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '4px',
                                            backgroundColor: '#f8fafc'
                                        }}
                                    >
                                        {availableGroupContacts.length === 0 ? (
                                            <div style={{ padding: '16px', textAlign: 'center', color: '#94a3b8', fontSize: '0.8rem' }}>
                                                No matching members found
                                            </div>
                                        ) : (
                                            availableGroupContacts.map((c) => {
                                                const isChecked = selectedContactIds.includes(c.id);
                                                return (
                                                    <div
                                                        key={c.id}
                                                        onClick={() => {
                                                            if (isChecked) {
                                                                setSelectedContactIds((prev) => prev.filter((id) => id !== c.id));
                                                            } else {
                                                                setSelectedContactIds((prev) => [...prev, c.id]);
                                                            }
                                                        }}
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '10px',
                                                            padding: '7px 10px',
                                                            borderRadius: '8px',
                                                            cursor: 'pointer',
                                                            backgroundColor: isChecked ? '#eff6ff' : '#ffffff',
                                                            border: isChecked ? '1px solid #93c5fd' : '1px solid #e2e8f0',
                                                            transition: 'all 0.15s ease',
                                                            userSelect: 'none'
                                                        }}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={isChecked}
                                                            readOnly
                                                            style={{
                                                                width: '16px',
                                                                height: '16px',
                                                                margin: 0,
                                                                flexShrink: 0,
                                                                cursor: 'pointer'
                                                            }}
                                                        />
                                                        <UserAvatar user={c} role={c.role} name={c.name} size={30} iconSize={14} />
                                                        <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0f172a' }}>
                                                                    {c.name}
                                                                </span>
                                                                {getRoleBadge(c.role)}
                                                            </div>
                                                            <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                {c.email}
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>

                                {/* Modal Action Buttons: FULLY ROUNDED PILL BUTTONS */}
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                                    <button
                                        type="button"
                                        onClick={() => setModalOpen(false)}
                                        style={{ padding: '8px 18px', borderRadius: '9999px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', fontSize: '0.84rem', fontWeight: 600 }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        style={{ backgroundColor: '#2563eb', color: '#ffffff', border: 'none', padding: '8px 24px', borderRadius: '9999px', fontWeight: 600, fontSize: '0.84rem', cursor: 'pointer', boxShadow: '0 2px 8px rgba(37,99,235,0.25)' }}
                                    >
                                        Create Group
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* Modal Tab 3: Discover Open Groups */}
                        {modalTab === 'discover' && (
                            <div style={{ maxHeight: '340px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {discoverableGroups.map((g) => (
                                    <div
                                        key={g.id}
                                        style={{
                                            padding: '12px 14px',
                                            borderRadius: '10px',
                                            border: '1px solid #e2e8f0',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center'
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>{g.title}</div>
                                            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>{g.description || 'Open group discussion'}</div>
                                            <span style={{ fontSize: '0.72rem', color: '#2563eb', fontWeight: 600 }}>{g.member_count} members</span>
                                        </div>

                                        {g.is_member ? (
                                            <button
                                                type="button"
                                                onClick={() => { setModalOpen(false); handleSelectConversation(g); }}
                                                style={{ backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', padding: '6px 16px', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
                                            >
                                                Open Chat
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => handleJoinGroup(g.id)}
                                                style={{ backgroundColor: '#0f172a', color: '#ffffff', border: 'none', padding: '6px 16px', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
                                            >
                                                Join Group
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* MODAL: GROUP INFO */}
            {showGroupInfo && selectedConv && selectedConv.type === 'group' && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(3px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', maxWidth: '480px', width: '100%', padding: '24px', boxShadow: '0 20px 45px rgba(0,0,0,0.25)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                                Group Information
                            </h3>
                            <button type="button" onClick={() => setShowGroupInfo(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                                <FiX size={20} />
                            </button>
                        </div>

                        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                            <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px auto', fontSize: '1.4rem' }}>
                                <FiUsers size={26} />
                            </div>
                            <h4 style={{ margin: '0 0 6px 0', fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                                {selectedConv.title}
                            </h4>
                            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748b' }}>
                                {selectedConv.description || 'Open academic community discussion group.'}
                            </p>
                        </div>

                        <h5 style={{ fontSize: '0.84rem', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                            Members ({selectedConv.participants?.length || 0})
                        </h5>

                        <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {selectedConv.participants?.map((p) => (
                                <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderBottom: '1px solid #f1f5f9' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <UserAvatar user={p} role={p.role} name={p.name} size={28} iconSize={13} />
                                        <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0f172a' }}>{p.name}</span>
                                    </div>
                                    {getRoleBadge(p.role)}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Messages;
