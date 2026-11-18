import { useState } from 'react';
import api, { getErrorMessage } from '../api/axios';
import Alert from '../components/Alert';
import MaterialIcon from '../components/MaterialIcon';
import AdminPageHeader from '../components/AdminPageHeader';
import AdminFormModal from '../components/AdminFormModal';

const AdminNotifications = () => {
    const [form, setForm] = useState({ title: '', message: '', isUrgent: false });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setError('');

        try {
            await api.post('/notifications/admin', form);
            setMessage('Notification successfully broadcasted to all users.');
            setForm({ title: '', message: '', isUrgent: false });
            setIsNotificationModalOpen(false);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page admin-workspace-page admin-notifications-page">
            <AdminPageHeader
                icon="notifications"
                eyebrow="Communication"
                title="Notification studio"
                description="Compose a clear platform update, preview it, and broadcast it to every registered user."
                tone="indigo"
            />

            <Alert type="success" message={message} />
            <Alert type="error" message={error} />

            <div className="admin-page-primary-action fade-up delay-1">
                <div><strong>Broadcast a platform update</strong><span>Compose and preview the message before sending it to every registered user.</span></div>
                <button type="button" className="btn-primary" onClick={() => { setForm({ title: '', message: '', isUrgent: false }); setError(''); setIsNotificationModalOpen(true); }}><MaterialIcon name="edit_notifications" /> Compose notification</button>
            </div>

            <div className="admin-communication-guide fade-up">
                <article><span><MaterialIcon name="visibility" /></span><div><strong>Preview before sending</strong><p>Check how the title, message, and urgency treatment will appear to users.</p></div></article>
                <article><span><MaterialIcon name="campaign" /></span><div><strong>Broadcast to everyone</strong><p>Notifications from this page are delivered to all registered accounts.</p></div></article>
            </div>

            <AdminFormModal
                open={isNotificationModalOpen}
                onClose={() => { if (!loading) { setIsNotificationModalOpen(false); setForm({ title: '', message: '', isUrgent: false }); setError(''); } }}
                icon="edit_notifications"
                eyebrow="Broadcast message"
                title="Compose notification"
                wide
                disableClose={loading}
            >
                <div className="admin-notification-layout admin-notification-modal-layout" style={{ padding: '24px', display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(280px, 0.85fr)', gap: '28px', alignItems: 'start' }}>
                    <div className="admin-notification-composer-clean" style={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: 0 }}>
                        {error && <Alert type="error" message={error} />}
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', border: 'none', background: 'transparent', padding: 0, boxShadow: 'none' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                                    Notification Title
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    placeholder="Enter notification title..."
                                    value={form.title}
                                    onChange={handleChange}
                                    required
                                    className="notif-input notif-input-refined"
                                    style={{
                                        width: '100%',
                                        borderRadius: '10px',
                                        border: '1px solid #e2e8f0',
                                        background: '#ffffff',
                                        padding: '12px 16px',
                                        fontSize: '0.92rem',
                                        color: '#0f172a',
                                        outline: 'none',
                                        boxShadow: 'none',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                                    Notification Message
                                </label>
                                <textarea
                                    name="message"
                                    placeholder="Write your announcement or platform message here..."
                                    value={form.message}
                                    onChange={handleChange}
                                    required
                                    rows="4"
                                    className="notif-input notif-input-refined"
                                    style={{
                                        width: '100%',
                                        borderRadius: '10px',
                                        border: '1px solid #e2e8f0',
                                        background: '#ffffff',
                                        padding: '12px 16px',
                                        fontSize: '0.92rem',
                                        color: '#0f172a',
                                        outline: 'none',
                                        boxShadow: 'none',
                                        resize: 'vertical',
                                        fontFamily: 'inherit',
                                        boxSizing: 'border-box',
                                        lineHeight: 1.5
                                    }}
                                ></textarea>
                            </div>

                            <label className="checkbox-label admin-urgent-toggle" style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px 14px',
                                border: '1px solid #e2e8f0',
                                borderRadius: '10px',
                                background: '#f8fafc',
                                cursor: 'pointer'
                            }}>
                                <input
                                    type="checkbox"
                                    name="isUrgent"
                                    checked={form.isUrgent}
                                    onChange={handleChange}
                                    style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }}
                                />
                                <span>
                                    <strong style={{ display: 'block', fontSize: '0.88rem', color: '#0f172a' }}>Mark as urgent</strong>
                                    <small style={{ fontSize: '0.78rem', color: '#64748b' }}>Displays a high-priority alert badge to users.</small>
                                </span>
                            </label>

                            <div className="admin-form-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={() => { setIsNotificationModalOpen(false); setForm({ title: '', message: '', isUrgent: false }); }}
                                    disabled={loading}
                                    style={{ borderRadius: '8px', padding: '9px 18px', fontSize: '0.88rem' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={loading}
                                    style={{ borderRadius: '8px', padding: '9px 20px', fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                                >
                                    <MaterialIcon name="campaign" /> {loading ? 'Sending...' : 'Send Notification'}
                                </button>
                            </div>
                        </form>
                    </div>

                <aside className={`admin-notification-preview${form.isUrgent ? ' urgent' : ''}`}>
                    <div className="admin-preview-heading"><span>Live preview</span><small>Recipient view</small></div>
                    <div className="admin-preview-card">
                        <span className="admin-preview-icon"><MaterialIcon name={form.isUrgent ? 'warning' : 'notifications'} /></span>
                        <div>
                            <small>{form.isUrgent ? 'Urgent announcement' : 'EduFlow update'}</small>
                            <h3>{form.title || 'Notification title'}</h3>
                            <p>{form.message || 'Your notification message will appear here as you type.'}</p>
                            <time>Just now</time>
                        </div>
                    </div>
                    <p className="admin-preview-note"><MaterialIcon name="info" /> This message will be sent to all registered users.</p>
                </aside>
                </div>
            </AdminFormModal>
        </div>
    );
};

export default AdminNotifications;
