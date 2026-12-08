import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiCheck } from 'react-icons/fi';
import api, { getErrorMessage } from '../api/axios';
import Alert from '../components/Alert';
import MaterialIcon from '../components/MaterialIcon';
import AdminPageHeader from '../components/AdminPageHeader';

const AdminMessages = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [selected, setSelected] = useState(null);

    // Reply state
    const [replyText, setReplyText] = useState('');
    const [replying, setReplying] = useState(false);

    const fetchMessages = async () => {
        try {
            const res = await api.get('/contact');
            setMessages(res.data);
            setSelected((current) => {
                if (current) {
                    const updated = res.data.find(m => m.id === current.id);
                    return updated || res.data[0] || null;
                }
                return res.data[0] || null;
            });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchMessages(); }, []);

    const handleMarkRead = async (id) => {
        try {
            await api.put(`/contact/${id}/read`);
            setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: true } : m));
            if (selected?.id === id) setSelected(prev => ({ ...prev, is_read: true }));
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this message?')) return;
        try {
            await api.delete(`/contact/${id}`);
            setMessages(prev => prev.filter(m => m.id !== id));
            if (selected?.id === id) setSelected(null);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const handleSendReply = async (e) => {
        e.preventDefault();
        if (!selected || !replyText.trim()) return;

        setReplying(true);
        setError('');
        setSuccessMsg('');

        try {
            const res = await api.post(`/contact/${selected.id}/reply`, {
                replyText: replyText.trim()
            });

            setSuccessMsg(res.data.message || 'Reply sent successfully!');
            const convId = res.data.conversationId;

            // Update local state
            setSelected(prev => ({
                ...prev,
                reply_text: replyText.trim(),
                replied_at: new Date(),
                replied_by_name: 'You (Admin)',
                conversation_id: convId,
                is_read: true
            }));

            setMessages(prev =>
                prev.map(m =>
                    m.id === selected.id
                        ? {
                            ...m,
                            reply_text: replyText.trim(),
                            replied_at: new Date(),
                            conversation_id: convId,
                            is_read: true
                        }
                        : m
                )
            );

            setReplyText('');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setReplying(false);
        }
    };

    const unread = messages.filter(m => !m.is_read).length;
    const read = messages.length - unread;

    return (
        <div className="page admin-workspace-page admin-messages-page">
            <AdminPageHeader
                icon="mail"
                eyebrow="Communication"
                title="Contact inbox & Support Replies"
                description="Read messages from visitors, send official replies with real-time chat threads, and keep communication organized."
                badge={unread > 0 ? <span className="msg-unread-badge">{unread} new</span> : null}
                tone="rose"
            />

            <div className="admin-page-metrics fade-up" aria-label="Message inbox summary">
                <article><span className="blue"><MaterialIcon name="inbox" /></span><div><strong>{messages.length}</strong><small>Total messages</small></div></article>
                <article><span className="rose"><MaterialIcon name="mark_email_unread" /></span><div><strong>{unread}</strong><small>Unread</small></div></article>
                <article><span className="green"><MaterialIcon name="mark_email_read" /></span><div><strong>{read}</strong><small>Read</small></div></article>
            </div>

            <Alert type="error" message={error} />
            {successMsg && (
                <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', padding: '12px 18px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.88rem' }}>
                    {successMsg}
                </div>
            )}

            {loading && <div className="loading-panel" />}

            {!loading && messages.length === 0 && (
                <div className="empty-state">No messages yet.</div>
            )}

            {!loading && messages.length > 0 && (
                <div className="messages-layout admin-inbox-layout fade-up">
                    <div className="messages-list">
                        <div className="admin-inbox-heading"><span>Inbox</span><strong>{messages.length}</strong></div>
                        {messages.map(msg => (
                            <button
                                key={msg.id}
                                className={`message-item${selected?.id === msg.id ? ' message-item-active' : ''}${!msg.is_read ? ' message-item-unread' : ''}`}
                                onClick={() => { setSelected(msg); if (!msg.is_read) handleMarkRead(msg.id); }}
                            >
                                <div className="message-item-top">
                                    <span className="message-sender">{msg.name}</span>
                                    <span className="message-date">{new Date(msg.created_at).toLocaleDateString()}</span>
                                </div>
                                <div className="message-subject">{msg.subject}</div>
                                <div className="message-preview">
                                    {msg.reply_text ? (
                                        <span style={{ color: '#16a34a', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                            <FiCheck size={12} /> Replied
                                        </span>
                                    ) : (
                                        msg.email
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>

                    <div className="message-detail glass-card">
                        {selected ? (
                            <>
                                <div className="message-detail-header">
                                    <div>
                                        <h2 className="message-detail-subject">{selected.subject}</h2>
                                        <p className="message-detail-meta">
                                            From <strong>{selected.name}</strong> &lt;{selected.email}&gt; ·{' '}
                                            {new Date(selected.created_at).toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="message-detail-actions">
                                        {!selected.is_read && (
                                            <button className="btn-secondary btn-small" onClick={() => handleMarkRead(selected.id)}>
                                                <MaterialIcon name="mark_email_read" /> Mark Read
                                            </button>
                                        )}
                                        <button className="btn-ghost btn-small" onClick={() => handleDelete(selected.id)}>
                                            <MaterialIcon name="delete" /> Delete
                                        </button>
                                    </div>
                                </div>

                                <div className="message-detail-body" style={{ fontSize: '0.94rem', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                                    {selected.message}
                                </div>

                                {/* Previous Reply Banner (if already replied) */}
                                {selected.reply_text && (
                                    <div
                                        style={{
                                            margin: '24px 0 16px 0',
                                            padding: '16px 20px',
                                            backgroundColor: '#f0fdf4',
                                            borderLeft: '4px solid #16a34a',
                                            borderRadius: '4px 8px 8px 4px'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                            <strong style={{ color: '#166534', fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                <FiCheck size={14} /> Official Reply Sent
                                            </strong>
                                            {selected.replied_at && (
                                                <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
                                                    {new Date(selected.replied_at).toLocaleString()}
                                                </span>
                                            )}
                                        </div>
                                        <p style={{ margin: '0 0 12px 0', fontSize: '0.9rem', color: '#1e293b', whiteSpace: 'pre-wrap' }}>
                                            {selected.reply_text}
                                        </p>

                                        {selected.conversation_id && (
                                            <button
                                                type="button"
                                                onClick={() => navigate(`/messages?conversationId=${selected.conversation_id}`)}
                                                style={{
                                                    backgroundColor: '#16a34a',
                                                    color: '#ffffff',
                                                    border: 'none',
                                                    padding: '6px 14px',
                                                    borderRadius: '6px',
                                                    fontSize: '0.82rem',
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px'
                                                }}
                                            >
                                                <span>Continue Chat in Messages</span>
                                                <span>→</span>
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* Admin Reply Form */}
                                <div
                                    style={{
                                        marginTop: '24px',
                                        padding: '20px',
                                        backgroundColor: '#ffffff',
                                        border: '1px solid #cbd5e1',
                                        borderRadius: '10px'
                                    }}
                                >
                                    <h3 style={{ margin: '0 0 8px 0', fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                                        {selected.reply_text ? 'Send Additional Reply / Message' : `Reply to ${selected.name}`}
                                    </h3>
                                    <p style={{ margin: '0 0 12px 0', fontSize: '0.82rem', color: '#64748b' }}>
                                        Your reply sends an in-app email-style notification to the user and establishes a live chat thread.
                                    </p>

                                    <form onSubmit={handleSendReply}>
                                        <textarea
                                            rows="4"
                                            required
                                            value={replyText}
                                            onChange={(e) => setReplyText(e.target.value)}
                                            placeholder={`Write your reply to ${selected.name}...`}
                                            style={{
                                                width: '100%',
                                                padding: '12px 14px',
                                                borderRadius: '8px',
                                                border: '1px solid #cbd5e1',
                                                fontSize: '0.9rem',
                                                marginBottom: '12px',
                                                outline: 'none',
                                                fontFamily: 'inherit',
                                                resize: 'vertical'
                                            }}
                                        />

                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                            <button
                                                type="submit"
                                                disabled={replying || !replyText.trim()}
                                                style={{
                                                    backgroundColor: '#2563eb',
                                                    color: '#ffffff',
                                                    border: 'none',
                                                    padding: '10px 20px',
                                                    borderRadius: '8px',
                                                    fontWeight: 600,
                                                    fontSize: '0.88rem',
                                                    cursor: replying || !replyText.trim() ? 'default' : 'pointer',
                                                    boxShadow: '0 2px 6px rgba(37,99,235,0.2)'
                                                }}
                                            >
                                                {replying ? 'Sending Reply...' : 'Send Reply & Start Chat'}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </>
                        ) : (
                            <div className="message-detail-empty">
                                <p>Select a message to read it.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminMessages;
