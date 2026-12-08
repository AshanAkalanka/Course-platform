import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import Alert from '../components/Alert';
import MaterialIcon from '../components/MaterialIcon';
import AdminPageHeader from '../components/AdminPageHeader';
import AdminFormModal from '../components/AdminFormModal';
import { getAssetUrl } from '../utils/media';

const initialInstructorForm = {
    name: '',
    email: '',
    password: '',
    headline: '',
    bio: ''
};

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [roleFilter, setRoleFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isInstructorModalOpen, setIsInstructorModalOpen] = useState(false);
    const [instructorForm, setInstructorForm] = useState(initialInstructorForm);
    const [modalSubmitting, setModalSubmitting] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [editForm, setEditForm] = useState({ name: '', email: '', headline: '', bio: '', role: 'instructor', profile_image: null });
    const [editAvatarPreview, setEditAvatarPreview] = useState('');
    const [message, setMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(true);

    const loadUsers = async () => {
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data);
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadUsers();
    }, []);

    const changeRole = async (id, role) => {
        try {
            await api.put(`/admin/users/${id}/role`, { role });
            setMessage('User role updated successfully');
            await loadUsers();
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        }
    };

    const deleteUser = async (id) => {
        const confirmDelete = window.confirm('Are you sure you want to delete this user?');
        if (!confirmDelete) return;

        try {
            await api.delete(`/admin/users/${id}`);
            setMessage('User deleted successfully');
            await loadUsers();
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        }
    };

    const handleCreateInstructor = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setModalSubmitting(true);

        try {
            await api.post('/admin/instructors', instructorForm);
            setMessage(`Instructor "${instructorForm.name}" created and verified successfully`);
            setIsInstructorModalOpen(false);
            setInstructorForm(initialInstructorForm);
            await loadUsers();
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setModalSubmitting(false);
        }
    };

    const handleOpenEditModal = (user) => {
        setEditingUser(user);
        setEditForm({
            name: user.name || '',
            email: user.email || '',
            headline: user.headline || '',
            bio: user.bio || '',
            role: user.role || 'instructor',
            profile_image: null
        });
        setEditAvatarPreview(getUserAvatar(user));
        setErrorMessage('');
        setIsEditModalOpen(true);
    };

    const handleSaveEditUser = async (e) => {
        e.preventDefault();
        if (!editingUser) return;
        setErrorMessage('');
        setModalSubmitting(true);

        try {
            const formData = new FormData();
            formData.append('name', editForm.name);
            formData.append('email', editForm.email);
            formData.append('headline', editForm.headline || '');
            formData.append('bio', editForm.bio || '');
            formData.append('role', editForm.role);
            if (editForm.profile_image) {
                formData.append('profile_image', editForm.profile_image);
            }

            await api.put(`/admin/users/${editingUser.id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setMessage(`Account for "${editForm.name}" updated successfully!`);
            setIsEditModalOpen(false);
            setEditingUser(null);
            await loadUsers();
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setModalSubmitting(false);
        }
    };

    const adminCount = users.filter((user) => user.role === 'admin').length;
    const instructorCount = users.filter((user) => user.role === 'instructor').length;
    const studentCount = users.filter((user) => user.role === 'student').length;

    const { adminSearch } = useOutletContext() || {};

    const filteredUsers = users.filter((user) => {
        const matchesRole = roleFilter === 'all' || user.role === roleFilter;
        const q = (adminSearch || searchQuery || '').trim().toLowerCase();
        const matchesSearch = !q ||
            user.name.toLowerCase().includes(q) ||
            user.email.toLowerCase().includes(q) ||
            (user.headline && user.headline.toLowerCase().includes(q));
        return matchesRole && matchesSearch;
    });

    const getUserAvatar = (user) => {
        if (user.profile_image) return getAssetUrl(user.profile_image);
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=2563eb&color=fff&size=80`;
    };

    return (
        <div className="page admin-workspace-page admin-users-page">
            <AdminPageHeader
                icon="group"
                eyebrow="People and access"
                title="User & Instructor Directory"
                description="Manage students, verify instructors, assign academic roles, and keep account permissions up-to-date."
                tone="amber"
            />

            <div className="admin-page-metrics fade-up" aria-label="User account summary">
                <article>
                    <span className="blue"><MaterialIcon name="groups" /></span>
                    <div><strong>{users.length}</strong><small>Total accounts</small></div>
                </article>
                <article>
                    <span className="purple"><MaterialIcon name="school" /></span>
                    <div><strong>{instructorCount}</strong><small>Instructors</small></div>
                </article>
                <article>
                    <span className="green"><MaterialIcon name="person" /></span>
                    <div><strong>{studentCount}</strong><small>Students</small></div>
                </article>
                <article>
                    <span className="amber"><MaterialIcon name="admin_panel_settings" /></span>
                    <div><strong>{adminCount}</strong><small>Administrators</small></div>
                </article>
            </div>

            <div className="admin-page-primary-action fade-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <strong>Instructor & Faculty Management</strong>
                    <span>Add expert faculty members and assign them to curriculum courses.</span>
                </div>
                <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                        setErrorMessage('');
                        setInstructorForm(initialInstructorForm);
                        setIsInstructorModalOpen(true);
                    }}
                >
                    <MaterialIcon name="person_add" /> Add Instructor
                </button>
            </div>

            <Alert type="success" message={message} />
            <Alert type="error" message={errorMessage} />

            <div className="admin-table-wrapper admin-data-panel fade-up">
                <div className="admin-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
                    <div>
                        <span><MaterialIcon name="manage_accounts" /></span>
                        <div>
                            <h3>Platform Directory</h3>
                            <p>Filter by role or search by name, email, or faculty title.</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', background: '#f1f5f9', padding: '3px', borderRadius: '8px', gap: '4px' }}>
                            {[
                                { key: 'all', label: `All (${users.length})` },
                                { key: 'instructor', label: `Instructors (${instructorCount})` },
                                { key: 'student', label: `Students (${studentCount})` },
                                { key: 'admin', label: `Admins (${adminCount})` }
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setRoleFilter(tab.key)}
                                    style={{
                                        border: 'none',
                                        background: roleFilter === tab.key ? '#ffffff' : 'transparent',
                                        color: roleFilter === tab.key ? '#0f172a' : '#64748b',
                                        fontWeight: roleFilter === tab.key ? 700 : 500,
                                        padding: '6px 12px',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        fontSize: '0.8rem',
                                        boxShadow: roleFilter === tab.key ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                        <input
                            type="text"
                            placeholder="Search accounts..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                padding: '7px 12px',
                                border: '1px solid #cbd5e1',
                                borderRadius: '8px',
                                fontSize: '0.82rem',
                                outline: 'none'
                            }}
                        />
                    </div>
                </div>

                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Headline / Bio</th>
                            <th>Joined</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map((user) => (
                            <tr key={user.id}>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <img
                                            src={getUserAvatar(user)}
                                            alt={user.name}
                                            style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover' }}
                                        />
                                        <div>
                                            <strong style={{ display: 'block', fontSize: '0.88rem', color: '#0f172a' }}>{user.name}</strong>
                                            <small style={{ color: '#94a3b8' }}>ID: #{user.id}</small>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span style={{ fontSize: '0.84rem', color: '#334155' }}>{user.email}</span>
                                </td>
                                <td>
                                    <select
                                        value={user.role}
                                        onChange={(e) => changeRole(user.id, e.target.value)}
                                        style={{
                                            padding: '4px 8px',
                                            borderRadius: '6px',
                                            border: '1px solid #cbd5e1',
                                            fontWeight: 600,
                                            fontSize: '0.8rem',
                                            background: user.role === 'admin' ? '#eff6ff' : user.role === 'instructor' ? '#faf5ff' : '#f8fafc',
                                            color: user.role === 'admin' ? '#1d4ed8' : user.role === 'instructor' ? '#7e22ce' : '#334155'
                                        }}
                                    >
                                        <option value="student">Student</option>
                                        <option value="instructor">Instructor</option>
                                        <option value="admin">Administrator</option>
                                    </select>
                                </td>
                                <td>
                                    {user.headline ? (
                                        <div style={{ maxWidth: '240px' }}>
                                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0f172a', display: 'block' }}>{user.headline}</span>
                                            {user.bio && (
                                                <small style={{ color: '#64748b', fontSize: '0.74rem', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                    {user.bio}
                                                </small>
                                            )}
                                        </div>
                                    ) : (
                                        <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>—</span>
                                    )}
                                </td>
                                <td>
                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                        <button
                                            className="btn-small edit-btn"
                                            onClick={() => handleOpenEditModal(user)}
                                            title="Edit instructor or user info"
                                        >
                                            <MaterialIcon name="edit" /> Edit
                                        </button>
                                        <button
                                            className="btn-small delete-btn"
                                            onClick={() => deleteUser(user.id)}
                                            title="Delete user"
                                        >
                                            <MaterialIcon name="delete" /> Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {loading && <div className="loading-panel" style={{ marginTop: '20px' }}>Loading accounts...</div>}
                {!loading && filteredUsers.length === 0 && (
                    <div className="empty-state" style={{ marginTop: '20px', padding: '30px', textAlign: 'center', color: '#64748b' }}>
                        No accounts match the current filter or search criteria.
                    </div>
                )}
            </div>

            {/* Modal for Adding New Instructor */}
            <AdminFormModal
                open={isInstructorModalOpen}
                onClose={() => {
                    setIsInstructorModalOpen(false);
                    setInstructorForm(initialInstructorForm);
                    setErrorMessage('');
                }}
                icon="person_add"
                eyebrow="Faculty & Instructors"
                title="Add New Instructor"
            >
                <form className="admin-course-modal-form" onSubmit={handleCreateInstructor}>
                    {errorMessage && <div className="admin-modal-field-wide"><Alert type="error" message={errorMessage} /></div>}

                    <label className="admin-modal-field admin-modal-field-wide">
                        <span>Instructor Full Name *</span>
                        <input
                            type="text"
                            placeholder="e.g. Instructor 1"
                            value={instructorForm.name}
                            onChange={(e) => setInstructorForm({ ...instructorForm, name: e.target.value })}
                            required
                            autoFocus
                        />
                    </label>

                    <label className="admin-modal-field">
                        <span>Email Address *</span>
                        <input
                            type="email"
                            placeholder="instructor@eduflow.org"
                            value={instructorForm.email}
                            onChange={(e) => setInstructorForm({ ...instructorForm, email: e.target.value })}
                            required
                        />
                    </label>

                    <label className="admin-modal-field">
                        <span>Initial Password *</span>
                        <input
                            type="password"
                            placeholder="Minimum 6 characters"
                            value={instructorForm.password}
                            onChange={(e) => setInstructorForm({ ...instructorForm, password: e.target.value })}
                            required
                        />
                    </label>

                    <label className="admin-modal-field admin-modal-field-wide">
                        <span>Professional Headline / Title</span>
                        <input
                            type="text"
                            placeholder="e.g. Principal Cloud Architect & Distributed Systems Engineer"
                            value={instructorForm.headline}
                            onChange={(e) => setInstructorForm({ ...instructorForm, headline: e.target.value })}
                        />
                    </label>

                    <label className="admin-modal-field admin-modal-field-wide">
                        <span>Instructor Biography / Background</span>
                        <textarea
                            placeholder="Briefly describe the instructor's background, teaching experience, and subject matter expertise..."
                            rows="4"
                            value={instructorForm.bio}
                            onChange={(e) => setInstructorForm({ ...instructorForm, bio: e.target.value })}
                        />
                    </label>

                    <div className="admin-modal-actions admin-modal-field-wide">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => {
                                setIsInstructorModalOpen(false);
                                setInstructorForm(initialInstructorForm);
                            }}
                            disabled={modalSubmitting}
                        >
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={modalSubmitting}>
                            <MaterialIcon name="person_add" />
                            {modalSubmitting ? 'Adding Instructor...' : 'Create Instructor'}
                        </button>
                    </div>
                </form>
            </AdminFormModal>

            {/* Modal for Editing Instructor / User Info */}
            <AdminFormModal
                open={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setEditingUser(null);
                    setErrorMessage('');
                }}
                icon="manage_accounts"
                eyebrow={editingUser ? `Editing Account #${editingUser.id}` : 'Edit Profile'}
                title={editingUser?.role === 'instructor' ? 'Edit Instructor Information' : 'Edit User Information'}
            >
                <form className="admin-course-modal-form" onSubmit={handleSaveEditUser}>
                    {errorMessage && <div className="admin-modal-field-wide"><Alert type="error" message={errorMessage} /></div>}

                    <label className="admin-modal-field admin-modal-field-wide">
                        <span>Full Name *</span>
                        <input
                            type="text"
                            placeholder="Enter full name"
                            value={editForm.name}
                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                            required
                        />
                    </label>

                    <label className="admin-modal-field">
                        <span>Email Address *</span>
                        <input
                            type="email"
                            placeholder="user@eduflow.org"
                            value={editForm.email}
                            onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                            required
                        />
                    </label>

                    <label className="admin-modal-field">
                        <span>System Role *</span>
                        <select
                            value={editForm.role}
                            onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                        >
                            <option value="student">Student / Learner</option>
                            <option value="instructor">Instructor / Faculty</option>
                            <option value="admin">Platform Administrator</option>
                        </select>
                    </label>

                    <label className="admin-modal-field admin-modal-field-wide">
                        <span>Professional Headline / Title</span>
                        <input
                            type="text"
                            placeholder="e.g. Lead Machine Learning Scientist & Educator"
                            value={editForm.headline}
                            onChange={(e) => setEditForm({ ...editForm, headline: e.target.value })}
                        />
                    </label>

                    <label className="admin-modal-field admin-modal-field-wide">
                        <span>Biography & Credentials</span>
                        <textarea
                            placeholder="Instructor biography, publications, industry background..."
                            rows="4"
                            value={editForm.bio}
                            onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                        />
                    </label>

                    <label className="admin-modal-field admin-modal-field-wide">
                        <span>Update Profile Avatar (Optional)</span>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                    setEditForm({ ...editForm, profile_image: file });
                                    setEditAvatarPreview(URL.createObjectURL(file));
                                }
                            }}
                        />
                    </label>

                    {editAvatarPreview && (
                        <div className="admin-modal-preview admin-modal-field-wide" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <img
                                src={editAvatarPreview}
                                alt="Avatar preview"
                                style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                            />
                            <span style={{ fontSize: '0.82rem', color: '#64748b' }}>Current Avatar Preview</span>
                        </div>
                    )}

                    <div className="admin-modal-actions admin-modal-field-wide">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => {
                                setIsEditModalOpen(false);
                                setEditingUser(null);
                            }}
                            disabled={modalSubmitting}
                        >
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={modalSubmitting}>
                            <MaterialIcon name="save" />
                            {modalSubmitting ? 'Saving Changes...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </AdminFormModal>
        </div>
    );
};

export default AdminUsers;
