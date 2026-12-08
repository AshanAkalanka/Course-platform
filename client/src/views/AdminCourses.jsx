import { useEffect, useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import Alert from '../components/Alert';
import { getAssetUrl } from '../utils/media';
import MaterialIcon from '../components/MaterialIcon';
import { isDefaultCategory } from '../data/categoryCatalog';
import AdminPageHeader from '../components/AdminPageHeader';
import AdminFormModal from '../components/AdminFormModal';
import { useAuth } from '../context/useAuth';

const initialForm = {
    title: '',
    description: '',
    category: '',
    level: '',
    instructor_id: '',
    instructor: '',
    duration: '',
    certificate_badge: '',
    thumbnail: null
};

const COURSE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];

const AdminCourses = () => {
    const { user } = useAuth();
    const isInstructor = user?.role === 'instructor';

    const [courses, setCourses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [instructors, setInstructors] = useState([]);
    const [newCategory, setNewCategory] = useState('');
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [thumbnailPreview, setThumbnailPreview] = useState('');
    const [existingThumbnail, setExistingThumbnail] = useState('');
    const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

    const { adminSearch } = useOutletContext() || {};

    // Scope courses: If logged in as an instructor, show ONLY courses authored by or assigned to them!
    const visibleCourses = useMemo(() => {
        if (!courses) return [];
        let list = courses;
        if (isInstructor) {
            list = list.filter(c =>
                Number(c.instructor_id) === Number(user?.id) ||
                Number(c.created_by) === Number(user?.id) ||
                (c.instructor && user?.name && c.instructor.trim().toLowerCase() === user.name.trim().toLowerCase())
            );
        }
        if (adminSearch && adminSearch.trim()) {
            const q = adminSearch.toLowerCase().trim();
            list = list.filter(c =>
                c.title?.toLowerCase().includes(q) ||
                c.category?.toLowerCase().includes(q) ||
                c.instructor?.toLowerCase().includes(q)
            );
        }
        return list;
    }, [courses, isInstructor, user, adminSearch]);

    const loadData = async () => {
        try {
            const [coursesRes, categoriesRes, instructorsRes] = await Promise.all([
                api.get('/courses'),
                api.get('/admin/categories'),
                api.get('/admin/instructors').catch(() => ({ data: [] }))
            ]);
            setCourses(coursesRes.data);
            setCategories(categoriesRes.data);
            setInstructors(instructorsRes.data);
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        }
    };

    useEffect(() => {
        void loadData();
    }, []);

    useEffect(() => {
        if (!form.thumbnail) {
            setThumbnailPreview('');
            return undefined;
        }

        const objectUrl = URL.createObjectURL(form.thumbnail);
        setThumbnailPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [form.thumbnail]);

    useEffect(() => {
        if (!isCourseModalOpen) return undefined;

        const previousOverflow = document.body.style.overflow;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape' && !loading) {
                setIsCourseModalOpen(false);
                setForm(initialForm);
                setEditingId(null);
                setExistingThumbnail('');
            }
        };

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isCourseModalOpen, loading]);

    const handleChange = (e) => {
        const { name, value, files } = e.target;

        if (name === 'thumbnail') {
            setForm({ ...form, thumbnail: files[0] });
        } else {
            setForm({ ...form, [name]: value });
        }
    };

    const handleInstructorSelect = (e) => {
        const selectedId = e.target.value;
        if (!selectedId) {
            setForm({ ...form, instructor_id: '', instructor: '' });
            return;
        }
        const found = instructors.find((inst) => String(inst.id) === String(selectedId));
        setForm({
            ...form,
            instructor_id: selectedId,
            instructor: found ? found.name : form.instructor
        });
    };

    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);
        setExistingThumbnail('');
    };

    const openCreateModal = () => {
        resetForm();
        if (isInstructor) {
            setForm(prev => ({
                ...prev,
                instructor: user?.name || '',
                instructor_id: user?.id ? String(user.id) : ''
            }));
        }
        setMessage('');
        setErrorMessage('');
        setIsCourseModalOpen(true);
    };

    const closeCourseModal = () => {
        if (loading) return;
        resetForm();
        setIsCourseModalOpen(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setErrorMessage('');
        setLoading(true);

        try {
            const data = new FormData();
            data.append('title', form.title);
            data.append('description', form.description);
            data.append('category', form.category);
            data.append('level', form.level);
            data.append('instructor', isInstructor ? (user?.name || '') : (form.instructor || ''));
            data.append('instructor_id', isInstructor ? (user?.id ? String(user.id) : '') : (form.instructor_id || ''));
            data.append('duration', form.duration || '');
            data.append('certificate_badge', form.certificate_badge || '');
            if (form.thumbnail) {
                data.append('thumbnail', form.thumbnail);
            }

            if (editingId) {
                await api.put(`/courses/${editingId}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                setMessage('Course updated successfully');
            } else {
                await api.post('/courses', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                setMessage('Course created successfully');
            }

            resetForm();
            setIsCourseModalOpen(false);
            await loadData();
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (course) => {
        const matchingCategory = categories.find(
            (category) => category.toLowerCase() === course.category?.trim().toLowerCase()
        );
        const matchingLevel = COURSE_LEVELS.find(
            (level) => level.toLowerCase() === course.level?.trim().toLowerCase()
        );
        setForm({
            title: course.title,
            description: course.description,
            category: matchingCategory || course.category || '',
            level: matchingLevel || course.level || '',
            instructor_id: course.instructor_id ? String(course.instructor_id) : '',
            instructor: course.instructor || '',
            duration: course.duration || '',
            certificate_badge: course.certificate_badge || '',
            thumbnail: null
        });
        setEditingId(course.id);
        setExistingThumbnail(getImageUrl(course.thumbnail));
        setMessage('');
        setErrorMessage('');
        setIsCourseModalOpen(true);
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm('Are you sure you want to delete this course?');
        if (!confirmDelete) return;

        try {
            await api.delete(`/courses/${id}`);
            setMessage('Course deleted successfully');
            await loadData();
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        }
    };

    const handleCreateCategory = async (e) => {
        e.preventDefault();

        try {
            await api.post('/admin/categories', { name: newCategory });
            const res = await api.get('/admin/categories');
            setCategories(res.data);
            setForm((current) => ({ ...current, category: newCategory.trim() }));
            setNewCategory('');
            setMessage('Category created successfully');
            setErrorMessage('');
            setIsCategoryModalOpen(false);
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        }
    };

    const handleDeleteCategory = async (categoryName) => {
        try {
            await api.delete(`/admin/categories/${encodeURIComponent(categoryName)}`);
            const res = await api.get('/admin/categories');
            setCategories(res.data);
            if (form.category === categoryName) {
                setForm((current) => ({ ...current, category: '' }));
            }
            setMessage('Category deleted successfully');
            setErrorMessage('');
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        }
    };

    const getImageUrl = (path) => {
        if (!path) return 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80';
        return getAssetUrl(path);
    };

    const levelCount = new Set(courses.map((course) => course.level).filter(Boolean)).size;
    const levelOptions = form.level && !COURSE_LEVELS.includes(form.level)
        ? [form.level, ...COURSE_LEVELS]
        : COURSE_LEVELS;
    const defaultCategories = categories.filter((category) => isDefaultCategory(category));
    const customCategories = categories.filter((category) => !isDefaultCategory(category));

    return (
        <div className="page admin-workspace-page admin-courses-page">
            <AdminPageHeader
                icon="auto_stories"
                eyebrow={isInstructor ? "Instructor portal" : "Learning content"}
                title={isInstructor ? "My Authored Courses" : "Course catalog"}
                description={isInstructor ? "Manage your syllabus, curriculum, and publication settings." : "Create categories, publish courses, assign expert instructors, and manage curriculum metadata."}
                tone="blue"
            />

            <div className="admin-page-metrics fade-up" aria-label="Course catalog summary">
                <article><span className="blue"><MaterialIcon name="auto_stories" /></span><div><strong>{visibleCourses.length}</strong><small>{isInstructor ? 'My Courses' : 'Courses'}</small></div></article>
                <article><span className="purple"><MaterialIcon name="category" /></span><div><strong>{categories.length}</strong><small>Categories</small></div></article>
                <article><span className="amber"><MaterialIcon name="school" /></span><div><strong>{instructors.length}</strong><small>Instructors</small></div></article>
                <article><span className="green"><MaterialIcon name="signal_cellular_alt" /></span><div><strong>{levelCount}</strong><small>Levels</small></div></article>
            </div>

            <div className="admin-page-primary-action fade-up">
                <div>
                    <strong>Manage Course Offerings & Faculty</strong>
                    <span>Publish courses with assigned instructors, detailed syllabi, and verifiable certificates.</span>
                </div>
                <button type="button" className="btn-primary" onClick={openCreateModal}>
                    <MaterialIcon name="add_circle" /> Create course
                </button>
            </div>

            <Alert type="success" message={message} />
            <Alert type="error" message={errorMessage} />

            <section className="admin-form category-manager admin-category-panel fade-up">
                <div className="category-manager-header">
                    <div>
                        <h3>Course categories</h3>
                        <p className="category-manager-copy">Review available categories or add a custom category.</p>
                    </div>
                    <button type="button" className="btn-primary" onClick={() => { setErrorMessage(''); setIsCategoryModalOpen(true); }}>
                        <MaterialIcon name="add" /> Add category
                    </button>
                </div>

                <div className="category-collection">
                    <section className="category-collection-group">
                        <div className="category-collection-heading">
                            <div><strong>Default categories</strong><small>Built into the EduFlow catalog</small></div>
                            <span>{defaultCategories.length}</span>
                        </div>
                        <div className="category-compact-grid">
                            {defaultCategories.map((category) => (
                                <div key={category} className="category-compact-card default">
                                    <span className="category-compact-icon"><MaterialIcon name="verified" /></span>
                                    <div><strong>{category}</strong><small>Default</small></div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="category-collection-group custom">
                        <div className="category-collection-heading">
                            <div><strong>Custom categories</strong><small>Created by administrators</small></div>
                            <span>{customCategories.length}</span>
                        </div>
                        {customCategories.length ? (
                            <div className="category-compact-grid">
                                {customCategories.map((category) => (
                                    <div key={category} className="category-compact-card custom">
                                        <span className="category-compact-icon"><MaterialIcon name="category" /></span>
                                        <div><strong>{category}</strong><small>Custom</small></div>
                                        <button type="button" onClick={() => handleDeleteCategory(category)} aria-label={`Remove ${category}`} title={`Remove ${category}`}>
                                            <MaterialIcon name="delete" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="category-custom-empty"><MaterialIcon name="add_circle" /><span>No custom categories yet.</span></div>
                        )}
                    </section>
                </div>
            </section>

            <div className="admin-table-wrapper admin-data-panel fade-up">
                <div className="admin-section-title">
                    <div><span><MaterialIcon name="view_list" /></span><div><h3>Course library</h3><p>Review and update every published course and assigned faculty.</p></div></div>
                    <strong>{visibleCourses.length} total</strong>
                </div>
                <table className="admin-table">
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Thumbnail</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Level</th>
                        <th>Assigned Instructor</th>
                        <th>Duration</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {visibleCourses.length === 0 ? (
                        <tr>
                            <td colSpan="8" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                    <MaterialIcon name="menu_book" style={{ fontSize: '36px', color: '#94a3b8' }} />
                                    <strong style={{ fontSize: '1rem', color: '#334155' }}>No courses found</strong>
                                    <span style={{ fontSize: '0.85rem' }}>
                                        {isInstructor 
                                            ? "You have not published or been assigned any courses yet."
                                            : "No courses currently available in the catalog."}
                                    </span>
                                </div>
                            </td>
                        </tr>
                    ) : (
                        visibleCourses.map((course) => (
                            <tr key={course.id}>
                                <td>{course.id}</td>
                                <td>
                                    <img
                                        src={getImageUrl(course.thumbnail)}
                                        alt={course.title}
                                        className="table-thumb"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80';
                                        }}
                                    />
                                </td>
                                <td>
                                    <strong style={{ display: 'block', fontSize: '0.88rem', color: '#0f172a' }}>{course.title}</strong>
                                    {course.certificate_badge && (
                                        <span style={{ fontSize: '0.72rem', background: '#fef3c7', color: '#b45309', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                                            {course.certificate_badge}
                                        </span>
                                    )}
                                </td>
                                <td>{course.category}</td>
                                <td>
                                    <span style={{ fontSize: '0.78rem', background: '#f1f5f9', color: '#334155', padding: '3px 7px', borderRadius: '4px', fontWeight: 600 }}>
                                        {course.level || 'All Levels'}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <span style={{ color: '#2563eb', fontSize: '0.9rem' }}><MaterialIcon name="school" /></span>
                                        <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#1e293b' }}>
                                            {course.instructor || 'Unassigned'}
                                        </span>
                                    </div>
                                </td>
                                <td>
                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{course.duration || '6 weeks'}</span>
                                </td>
                                <td className="table-actions">
                                    <button className="btn-small edit-btn" onClick={() => handleEdit(course)}>
                                        <MaterialIcon name="edit" /> Edit
                                    </button>
                                    <button className="btn-small delete-btn" onClick={() => handleDelete(course.id)}>
                                        <MaterialIcon name="delete" /> Delete
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>

            {isCourseModalOpen && (
                <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && closeCourseModal()}>
                    <section className="admin-course-modal" role="dialog" aria-modal="true" aria-labelledby="course-modal-title">
                        <div className="admin-modal-header">
                            <div>
                                <span className="admin-modal-icon"><MaterialIcon name={editingId ? 'edit_note' : 'add_circle'} /></span>
                                <div><p>{editingId ? 'Update catalog entry' : 'New catalog entry'}</p><h2 id="course-modal-title">{editingId ? 'Edit course' : 'Create course'}</h2></div>
                            </div>
                            <button type="button" className="admin-modal-close" onClick={closeCourseModal} disabled={loading} aria-label="Close course form"><MaterialIcon name="close" /></button>
                        </div>

                        <form className="admin-course-modal-form" onSubmit={handleSubmit}>
                            {errorMessage && <div className="admin-modal-field-wide"><Alert type="error" message={errorMessage} /></div>}

                            <label className="admin-modal-field admin-modal-field-wide">
                                <span>Course title *</span>
                                <input type="text" name="title" placeholder="Enter a clear course title" value={form.title} onChange={handleChange} required autoFocus />
                            </label>

                            <label className="admin-modal-field admin-modal-field-wide">
                                <span>Description *</span>
                                <textarea name="description" placeholder="Explain what students will learn in this curriculum" value={form.description} onChange={handleChange} rows="4" required />
                            </label>

                            <label className="admin-modal-field">
                                <span>Category *</span>
                                <select name="category" value={form.category} onChange={handleChange} required>
                                    <option value="">Select category</option>
                                    {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                                </select>
                            </label>

                            <label className="admin-modal-field">
                                <span>Learning level *</span>
                                <select name="level" value={form.level} onChange={handleChange} required>
                                    <option value="">Select learning level</option>
                                    {levelOptions.map((level) => <option key={level} value={level}>{level}</option>)}
                                </select>
                            </label>

                            <label className="admin-modal-field">
                                <span>Assign Instructor</span>
                                <select name="instructor_id" value={form.instructor_id} onChange={handleInstructorSelect}>
                                    <option value="">Select verified instructor (optional)</option>
                                    {instructors.map((inst) => (
                                        <option key={inst.id} value={inst.id}>
                                            {inst.name} {inst.headline ? `— ${inst.headline}` : ''}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="admin-modal-field">
                                <span>Custom Instructor Name</span>
                                <input
                                    type="text"
                                    name="instructor"
                                    placeholder="e.g. Instructor 1"
                                    value={form.instructor}
                                    onChange={handleChange}
                                />
                            </label>

                            <label className="admin-modal-field">
                                <span>Estimated Duration</span>
                                <input
                                    type="text"
                                    name="duration"
                                    placeholder="e.g. 8 weeks (40 hours)"
                                    value={form.duration}
                                    onChange={handleChange}
                                />
                            </label>

                            <label className="admin-modal-field">
                                <span>Badge / Ribbon</span>
                                <input
                                    type="text"
                                    name="certificate_badge"
                                    placeholder="e.g. Bestseller, Trending now, Top AI program"
                                    value={form.certificate_badge}
                                    onChange={handleChange}
                                />
                            </label>

                            <label className="admin-modal-field admin-modal-field-wide">
                                <span>Course thumbnail</span>
                                <input type="file" name="thumbnail" accept="image/*" onChange={handleChange} />
                            </label>

                            {(thumbnailPreview || existingThumbnail) && (
                                <div className="admin-modal-preview admin-modal-field-wide">
                                    <img src={thumbnailPreview || existingThumbnail} alt="Course thumbnail preview" />
                                    <span>{thumbnailPreview ? 'New thumbnail preview' : 'Current thumbnail'}</span>
                                </div>
                            )}

                            <div className="admin-modal-actions admin-modal-field-wide">
                                <button type="button" className="btn-secondary" onClick={closeCourseModal} disabled={loading}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={loading}>
                                    <MaterialIcon name={editingId ? 'save' : 'add_circle'} />
                                    {loading ? 'Saving...' : editingId ? 'Update course' : 'Create course'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            <AdminFormModal
                open={isCategoryModalOpen}
                onClose={() => { setIsCategoryModalOpen(false); setNewCategory(''); setErrorMessage(''); }}
                icon="category"
                eyebrow="Catalog organization"
                title="Create category"
            >
                <form className="admin-course-modal-form admin-simple-modal-form" onSubmit={handleCreateCategory}>
                    {errorMessage && <div className="admin-modal-field-wide"><Alert type="error" message={errorMessage} /></div>}
                    <label className="admin-modal-field admin-modal-field-wide">
                        <span>Category name</span>
                        <input type="text" placeholder="Enter a unique category name" value={newCategory} onChange={(event) => setNewCategory(event.target.value)} required autoFocus />
                    </label>
                    <div className="admin-modal-actions admin-modal-field-wide">
                        <button type="button" className="btn-secondary" onClick={() => { setIsCategoryModalOpen(false); setNewCategory(''); }}>Cancel</button>
                        <button type="submit" className="btn-primary"><MaterialIcon name="add" /> Create category</button>
                    </div>
                </form>
            </AdminFormModal>
        </div>
    );
};

export default AdminCourses;
