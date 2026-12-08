import { useState, useEffect } from 'react';
import {
    FiLayers,
    FiPlus,
    FiEdit2,
    FiTrash2,
    FiUserPlus,
    FiUserX,
    FiBookOpen,
    FiUsers,
    FiFileText,
    FiUpload,
    FiCheck,
    FiAlertCircle,
    FiChevronDown,
    FiChevronRight,
    FiExternalLink,
    FiX
} from 'react-icons/fi';
import api from '../api/axios';
import { getAssetUrl } from '../utils/media';

// Blue PDF Badge
const PdfBadge = () => (
    <div
        style={{
            width: '28px',
            height: '28px',
            backgroundColor: '#0284c7',
            borderRadius: '5px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            flexShrink: 0
        }}
    >
        <span style={{ fontSize: '7px', fontWeight: 900 }}>PDF</span>
    </div>
);

const AdminUniversityModules = () => {
    const [modules, setModules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('modules'); // 'modules' | 'enrollments'
    const [selectedModule, setSelectedModule] = useState(null);

    // Enrollments state for selected module
    const [enrollmentsData, setEnrollmentsData] = useState({ enrolled: [], availableStudents: [] });
    const [enrollUserId, setEnrollUserId] = useState('');
    const [enrollLoading, setEnrollLoading] = useState(false);

    // Modal state
    const [showModuleModal, setShowModuleModal] = useState(false);
    const [editingModule, setEditingModule] = useState(null);
    const [moduleForm, setModuleForm] = useState({
        code: '',
        name: '',
        semester: 'Year 2, Semester 1',
        faculty: 'Faculty of Computing',
        lecturer: 'Prof. K. L. Wickramasinghe',
        credits: 3,
        description: ''
    });

    // Week modal state
    const [showWeekModal, setShowWeekModal] = useState(false);
    const [editingWeek, setEditingWeek] = useState(null);
    const [weekForm, setWeekForm] = useState({
        week_number: 1,
        week_title: '',
        lecture_title: '',
        lecture_description: ''
    });

    // Material modal state
    const [showMaterialModal, setShowMaterialModal] = useState(false);
    const [targetWeekId, setTargetWeekId] = useState(null);
    const [materialTitle, setMaterialTitle] = useState('');
    const [materialFile, setMaterialFile] = useState(null);

    // Alerts
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchAdminModules();
    }, []);

    const fetchAdminModules = async () => {
        setLoading(true);
        try {
            const res = await api.get('/university/admin/modules');
            const data = Array.isArray(res.data) ? res.data : [];
            setModules(data);
            if (data.length > 0 && !selectedModule) {
                loadModuleDetail(data[0].id);
            }
        } catch (err) {
            console.error('Failed to load modules:', err);
            setMessage({ type: 'danger', text: 'Failed to load university modules' });
        } finally {
            setLoading(false);
        }
    };

    const loadModuleDetail = async (moduleId) => {
        try {
            const res = await api.get(`/university/modules/${moduleId}`);
            setSelectedModule(res.data);
            fetchEnrollments(moduleId);
        } catch (err) {
            console.error('Failed to load module details:', err);
        }
    };

    const fetchEnrollments = async (moduleId) => {
        try {
            const res = await api.get(`/university/admin/modules/${moduleId}/enrollments`);
            setEnrollmentsData(res.data);
            if (res.data.availableStudents && res.data.availableStudents.length > 0) {
                setEnrollUserId(String(res.data.availableStudents[0].id));
            } else {
                setEnrollUserId('');
            }
        } catch (err) {
            console.error('Failed to load enrollments:', err);
        }
    };

    // --- Module CRUD ---
    const handleOpenCreateModule = () => {
        setEditingModule(null);
        setModuleForm({
            code: '',
            name: '',
            semester: 'Year 2, Semester 1',
            faculty: 'Faculty of Computing',
            lecturer: 'Prof. K. L. Wickramasinghe',
            credits: 3,
            description: ''
        });
        setShowModuleModal(true);
    };

    const handleOpenEditModule = (mod) => {
        setEditingModule(mod);
        setModuleForm({
            code: mod.code,
            name: mod.name,
            semester: mod.semester,
            faculty: mod.faculty,
            lecturer: mod.lecturer,
            credits: mod.credits,
            description: mod.description || ''
        });
        setShowModuleModal(true);
    };

    const handleSaveModule = async (e) => {
        e.preventDefault();
        try {
            if (editingModule) {
                await api.put(`/university/admin/modules/${editingModule.id}`, moduleForm);
                setMessage({ type: 'success', text: 'Module updated successfully' });
            } else {
                await api.post('/university/admin/modules', moduleForm);
                setMessage({ type: 'success', text: 'Module created successfully' });
            }
            setShowModuleModal(false);
            fetchAdminModules();
        } catch (err) {
            setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to save module' });
        }
    };

    const handleDeleteModule = async (id, name) => {
        if (!window.confirm(`Are you sure you want to delete university module "${name}"? This removes all associated curriculum and student enrollments.`)) return;
        try {
            await api.delete(`/university/admin/modules/${id}`);
            setMessage({ type: 'success', text: 'Module deleted successfully' });
            fetchAdminModules();
            if (selectedModule?.id === id) {
                setSelectedModule(null);
            }
        } catch (err) {
            setMessage({ type: 'danger', text: 'Failed to delete module' });
        }
    };

    // --- Week CRUD ---
    const handleOpenAddWeek = () => {
        setEditingWeek(null);
        const nextWeekNum = (selectedModule?.weeks?.length || 0) + 1;
        setWeekForm({
            week_number: nextWeekNum,
            week_title: `Topic ${nextWeekNum}`,
            lecture_title: `Lecture 0${nextWeekNum}: `,
            lecture_description: ''
        });
        setShowWeekModal(true);
    };

    const handleOpenEditWeek = (w) => {
        setEditingWeek(w);
        setWeekForm({
            week_number: w.week_number,
            week_title: w.week_title,
            lecture_title: w.lecture_title,
            lecture_description: w.lecture_description || ''
        });
        setShowWeekModal(true);
    };

    const handleSaveWeek = async (e) => {
        e.preventDefault();
        if (!selectedModule) return;
        try {
            if (editingWeek) {
                await api.put(`/university/admin/weeks/${editingWeek.id}`, weekForm);
                setMessage({ type: 'success', text: 'Curriculum week updated' });
            } else {
                await api.post(`/university/admin/modules/${selectedModule.id}/weeks`, weekForm);
                setMessage({ type: 'success', text: 'Curriculum week added' });
            }
            setShowWeekModal(false);
            loadModuleDetail(selectedModule.id);
            fetchAdminModules();
        } catch (err) {
            setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to save week' });
        }
    };

    const handleDeleteWeek = async (weekId) => {
        if (!window.confirm('Are you sure you want to remove this week and its materials?')) return;
        try {
            await api.delete(`/university/admin/weeks/${weekId}`);
            setMessage({ type: 'success', text: 'Week removed' });
            loadModuleDetail(selectedModule.id);
            fetchAdminModules();
        } catch (err) {
            setMessage({ type: 'danger', text: 'Failed to delete week' });
        }
    };

    // --- Materials CRUD ---
    const handleOpenAddMaterial = (weekId) => {
        setTargetWeekId(weekId);
        setMaterialTitle('');
        setMaterialFile(null);
        setShowMaterialModal(true);
    };

    const handleSaveMaterial = async (e) => {
        e.preventDefault();
        if (!targetWeekId || !materialTitle) return;

        try {
            const formData = new FormData();
            formData.append('title', materialTitle);
            formData.append('file_type', 'pdf');
            if (materialFile) {
                formData.append('file', materialFile);
            }

            await api.post(`/university/admin/weeks/${targetWeekId}/materials`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setMessage({ type: 'success', text: 'Material added successfully' });
            setShowMaterialModal(false);
            loadModuleDetail(selectedModule.id);
            fetchAdminModules();
        } catch (err) {
            setMessage({ type: 'danger', text: 'Failed to add material' });
        }
    };

    const handleDeleteMaterial = async (materialId) => {
        if (!window.confirm('Delete this learning material?')) return;
        try {
            await api.delete(`/university/admin/materials/${materialId}`);
            setMessage({ type: 'success', text: 'Material removed' });
            loadModuleDetail(selectedModule.id);
            fetchAdminModules();
        } catch (err) {
            setMessage({ type: 'danger', text: 'Failed to remove material' });
        }
    };

    // --- Student Enrollment Management ---
    const handleEnrollStudent = async (e) => {
        e.preventDefault();
        if (!selectedModule || !enrollUserId) return;

        setEnrollLoading(true);
        try {
            await api.post(`/university/admin/modules/${selectedModule.id}/enroll`, {
                userId: Number(enrollUserId)
            });
            setMessage({ type: 'success', text: 'Student enrolled into module successfully!' });
            fetchEnrollments(selectedModule.id);
            fetchAdminModules();
        } catch (err) {
            setMessage({ type: 'danger', text: err.response?.data?.message || 'Failed to enroll student' });
        } finally {
            setEnrollLoading(false);
        }
    };

    const handleUnenrollStudent = async (userId, studentName) => {
        if (!window.confirm(`Unenroll student "${studentName}" from module "${selectedModule.code}"?`)) return;

        try {
            await api.delete(`/university/admin/modules/${selectedModule.id}/enroll/${userId}`);
            setMessage({ type: 'success', text: `${studentName} unenrolled successfully` });
            fetchEnrollments(selectedModule.id);
            fetchAdminModules();
        } catch (err) {
            setMessage({ type: 'danger', text: 'Failed to unenroll student' });
        }
    };

    return (
        <div className="admin-page-content" style={{ padding: '24px 28px', maxWidth: '1400px', margin: '0 auto' }}>
            {/* Page Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
                <div>
                    <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
                        University Degree Modules & Curriculum
                    </h1>
                    <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>
                        Manage academic degree courses, weekly lecture highlights, PDF materials, and authorized student enrollments.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                        type="button"
                        onClick={handleOpenCreateModule}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            backgroundColor: '#2563eb',
                            color: '#ffffff',
                            border: 'none',
                            padding: '10px 18px',
                            borderRadius: '8px',
                            fontWeight: 600,
                            fontSize: '0.88rem',
                            cursor: 'pointer'
                        }}
                    >
                        <FiPlus size={16} />
                        <span>Create University Module</span>
                    </button>
                </div>
            </div>

            {/* Notification alert */}
            {message.text && (
                <div
                    style={{
                        padding: '12px 18px',
                        borderRadius: '8px',
                        marginBottom: '20px',
                        fontSize: '0.88rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
                        border: message.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca',
                        color: message.type === 'success' ? '#166534' : '#991b1b'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {message.type === 'success' ? <FiCheck size={16} /> : <FiAlertCircle size={16} />}
                        <span>{message.text}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setMessage({ type: '', text: '' })}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
                    >
                        <FiX size={16} />
                    </button>
                </div>
            )}

            {/* Top Navigation Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', marginBottom: '24px', gap: '8px' }}>
                <button
                    type="button"
                    onClick={() => setActiveTab('modules')}
                    style={{
                        padding: '10px 20px',
                        fontWeight: activeTab === 'modules' ? 700 : 500,
                        color: activeTab === 'modules' ? '#2563eb' : '#64748b',
                        borderBottom: activeTab === 'modules' ? '2px solid #2563eb' : '2px solid transparent',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.94rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <FiLayers size={16} />
                    <span>Modules & Week-by-Week Curriculum</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('enrollments')}
                    style={{
                        padding: '10px 20px',
                        fontWeight: activeTab === 'enrollments' ? 700 : 500,
                        color: activeTab === 'enrollments' ? '#2563eb' : '#64748b',
                        borderBottom: activeTab === 'enrollments' ? '2px solid #2563eb' : '2px solid transparent',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.94rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <FiUsers size={16} />
                    <span>Faculty Student Enrollments</span>
                </button>
            </div>

            {/* TAB 1: MODULES & CURRICULUM */}
            {activeTab === 'modules' && (
                <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px' }}>
                    {/* Left: Module List */}
                    <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', height: 'fit-content' }}>
                        <h3 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f172a', margin: '0 0 12px 0' }}>
                            University Degree Modules ({modules.length})
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {modules.map((mod) => {
                                const isSelected = selectedModule?.id === mod.id;
                                return (
                                    <div
                                        key={mod.id}
                                        onClick={() => loadModuleDetail(mod.id)}
                                        style={{
                                            padding: '12px 14px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            border: isSelected ? '1px solid #2563eb' : '1px solid #f1f5f9',
                                            backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                                            transition: 'all 0.15s ease'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                            <span style={{ fontWeight: 800, fontSize: '0.82rem', color: isSelected ? '#1e40af' : '#2563eb' }}>
                                                {mod.code}
                                            </span>
                                            <span style={{ fontSize: '0.72rem', color: '#64748b', backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>
                                                {mod.enrolled_students_count || 0} students
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0f172a', marginBottom: '4px' }}>
                                            {mod.name}
                                        </div>
                                        <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                                            {mod.total_weeks || 0} weeks • {mod.total_materials || 0} materials
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right: Selected Module Details & Week Curriculum */}
                    <div>
                        {selectedModule ? (
                            <div>
                                {/* Module Info Header Card */}
                                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '20px 24px', marginBottom: '24px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                                                <span style={{ backgroundColor: '#2563eb', color: '#ffffff', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 800 }}>
                                                    {selectedModule.code}
                                                </span>
                                                <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                                                    {selectedModule.semester} • {selectedModule.faculty}
                                                </span>
                                            </div>
                                            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0' }}>
                                                {selectedModule.name}
                                            </h2>
                                            <p style={{ fontSize: '0.86rem', color: '#475569', margin: '0 0 10px 0' }}>
                                                Lecturer: <strong>{selectedModule.lecturer}</strong> • Credits: <strong>{selectedModule.credits}</strong>
                                            </p>
                                        </div>

                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button
                                                type="button"
                                                onClick={() => handleOpenEditModule(selectedModule)}
                                                style={{
                                                    padding: '6px 12px',
                                                    borderRadius: '6px',
                                                    border: '1px solid #cbd5e1',
                                                    background: '#ffffff',
                                                    fontSize: '0.8rem',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px'
                                                }}
                                            >
                                                <FiEdit2 size={13} />
                                                <span>Edit</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteModule(selectedModule.id, selectedModule.name)}
                                                style={{
                                                    padding: '6px 12px',
                                                    borderRadius: '6px',
                                                    border: '1px solid #fecaca',
                                                    background: '#fef2f2',
                                                    color: '#dc2626',
                                                    fontSize: '0.8rem',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px'
                                                }}
                                            >
                                                <FiTrash2 size={13} />
                                                <span>Delete</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Curriculum Header with Add Week Button */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                                        Curriculum Weeks & Materials ({selectedModule.weeks?.length || 0})
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={handleOpenAddWeek}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            backgroundColor: '#0f172a',
                                            color: '#ffffff',
                                            border: 'none',
                                            padding: '8px 14px',
                                            borderRadius: '6px',
                                            fontWeight: 600,
                                            fontSize: '0.82rem',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <FiPlus size={14} />
                                        <span>Add Week</span>
                                    </button>
                                </div>

                                {/* Weeks List */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                    {(!selectedModule.weeks || selectedModule.weeks.length === 0) ? (
                                        <div style={{ backgroundColor: '#ffffff', border: '1px dashed #cbd5e1', borderRadius: '10px', padding: '36px', textAlign: 'center', color: '#64748b' }}>
                                            No weeks defined for this module yet. Click "Add Week" to get started.
                                        </div>
                                    ) : (
                                        selectedModule.weeks.map((week) => (
                                            <div
                                                key={week.id}
                                                style={{
                                                    backgroundColor: '#ffffff',
                                                    border: '1px solid #e2e8f0',
                                                    borderRadius: '10px',
                                                    padding: '20px',
                                                    boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                                                }}
                                            >
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                                                    <span style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>
                                                        WEEK {week.week_number} - {week.week_title}
                                                    </span>

                                                    <div style={{ display: 'flex', gap: '6px' }}>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleOpenAddMaterial(week.id)}
                                                            style={{
                                                                padding: '4px 10px',
                                                                borderRadius: '6px',
                                                                border: '1px solid #bfdbfe',
                                                                backgroundColor: '#eff6ff',
                                                                color: '#1d4ed8',
                                                                fontSize: '0.76rem',
                                                                fontWeight: 600,
                                                                cursor: 'pointer',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '4px'
                                                            }}
                                                        >
                                                            <FiPlus size={12} />
                                                            <span>Add PDF Material</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleOpenEditWeek(week)}
                                                            style={{
                                                                padding: '4px 8px',
                                                                borderRadius: '6px',
                                                                border: '1px solid #cbd5e1',
                                                                background: '#ffffff',
                                                                fontSize: '0.76rem',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            <FiEdit2 size={12} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteWeek(week.id)}
                                                            style={{
                                                                padding: '4px 8px',
                                                                borderRadius: '6px',
                                                                border: '1px solid #fecaca',
                                                                background: '#fef2f2',
                                                                color: '#dc2626',
                                                                fontSize: '0.76rem',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            <FiTrash2 size={12} />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Purple Lecture box preview */}
                                                <div
                                                    style={{
                                                        backgroundColor: '#fae8ff',
                                                        borderLeft: '4px solid #86198f',
                                                        borderRadius: '3px 6px 6px 3px',
                                                        padding: '16px 20px',
                                                        marginBottom: '16px'
                                                    }}
                                                >
                                                    <div style={{ fontWeight: 800, color: '#3b0764', fontSize: '1.05rem', marginBottom: '6px' }}>
                                                        {week.lecture_title}
                                                    </div>
                                                    <div style={{ fontSize: '0.86rem', color: '#475569', lineHeight: 1.5 }}>
                                                        {week.lecture_description}
                                                    </div>
                                                </div>

                                                {/* Materials list */}
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                                    {(!week.materials || week.materials.length === 0) ? (
                                                        <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontStyle: 'italic' }}>
                                                            No materials attached.
                                                        </span>
                                                    ) : (
                                                        week.materials.map((mat) => (
                                                            <div
                                                                key={mat.id}
                                                                style={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'space-between',
                                                                    padding: '6px 10px',
                                                                    backgroundColor: '#f8fafc',
                                                                    borderRadius: '6px',
                                                                    border: '1px solid #e2e8f0'
                                                                }}
                                                            >
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                                    <PdfBadge />
                                                                    <span style={{ fontSize: '0.86rem', fontWeight: 600, color: '#334155' }}>
                                                                        {mat.title}
                                                                    </span>
                                                                </div>

                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                    <a
                                                                        href={getAssetUrl(mat.file_url)}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        style={{ color: '#0284c7', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                                                                    >
                                                                        <FiExternalLink size={12} />
                                                                        <span>View</span>
                                                                    </a>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleDeleteMaterial(mat.id)}
                                                                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}
                                                                    >
                                                                        <FiTrash2 size={13} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div style={{ backgroundColor: '#ffffff', padding: '40px', borderRadius: '10px', textAlign: 'center', color: '#64748b' }}>
                                Select a module to manage its syllabus.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB 2: ENROLLMENTS MANAGEMENT */}
            {activeTab === 'enrollments' && (
                <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px' }}>
                    {/* Left: Module Selector */}
                    <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px', height: 'fit-content' }}>
                        <h3 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f172a', margin: '0 0 12px 0' }}>
                            Select Module for Enrollment
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {modules.map((mod) => {
                                const isSelected = selectedModule?.id === mod.id;
                                return (
                                    <div
                                        key={mod.id}
                                        onClick={() => loadModuleDetail(mod.id)}
                                        style={{
                                            padding: '12px 14px',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            border: isSelected ? '1px solid #2563eb' : '1px solid #f1f5f9',
                                            backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                                            transition: 'all 0.15s ease'
                                        }}
                                    >
                                        <div style={{ fontWeight: 800, fontSize: '0.82rem', color: isSelected ? '#1e40af' : '#2563eb' }}>
                                            {mod.code}
                                        </div>
                                        <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0f172a' }}>
                                            {mod.name}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right: Enrolled Students List & Enroll Action Form */}
                    <div>
                        {selectedModule && (
                            <div>
                                {/* Module Info Banner */}
                                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '20px 24px', marginBottom: '24px' }}>
                                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
                                        Enrollment Roster for {selectedModule.code} - {selectedModule.name}
                                    </h2>
                                    <p style={{ fontSize: '0.86rem', color: '#64748b', margin: 0 }}>
                                        Students registered here gain exclusive, secure access to this degree module's week-by-week curriculum.
                                    </p>
                                </div>

                                {/* Form: Enroll Student into Module */}
                                <div style={{ backgroundColor: '#ffffff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '20px 24px', marginBottom: '28px', boxShadow: '0 2px 8px rgba(37,99,235,0.06)' }}>
                                    <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#1e3a8a', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiUserPlus size={16} />
                                        <span>Authorize Student Enrollment</span>
                                    </h3>

                                    {enrollmentsData.availableStudents?.length === 0 ? (
                                        <div style={{ fontSize: '0.86rem', color: '#64748b' }}>
                                            All registered students in the system are currently enrolled in this module.
                                        </div>
                                    ) : (
                                        <form onSubmit={handleEnrollStudent} style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                                            <div style={{ flex: 1, minWidth: '240px' }}>
                                                <select
                                                    value={enrollUserId}
                                                    onChange={(e) => setEnrollUserId(e.target.value)}
                                                    required
                                                    style={{
                                                        width: '100%',
                                                        padding: '10px 14px',
                                                        borderRadius: '8px',
                                                        border: '1px solid #cbd5e1',
                                                        fontSize: '0.88rem',
                                                        backgroundColor: '#ffffff'
                                                    }}
                                                >
                                                    <option value="">-- Choose Student to Enroll --</option>
                                                    {enrollmentsData.availableStudents?.map((s) => (
                                                        <option key={s.id} value={s.id}>
                                                            {s.name} ({s.email})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <button
                                                type="submit"
                                                disabled={enrollLoading || !enrollUserId}
                                                style={{
                                                    backgroundColor: '#2563eb',
                                                    color: '#ffffff',
                                                    border: 'none',
                                                    padding: '10px 20px',
                                                    borderRadius: '8px',
                                                    fontWeight: 600,
                                                    fontSize: '0.88rem',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px'
                                                }}
                                            >
                                                <FiUserPlus size={15} />
                                                <span>{enrollLoading ? 'Enrolling...' : 'Enroll Student'}</span>
                                            </button>
                                        </form>
                                    )}
                                </div>

                                {/* Enrolled Students Table */}
                                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                                    <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                                        <h3 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 700, color: '#0f172a' }}>
                                            Currently Enrolled Students ({enrollmentsData.enrolled?.length || 0})
                                        </h3>
                                    </div>

                                    {(!enrollmentsData.enrolled || enrollmentsData.enrolled.length === 0) ? (
                                        <div style={{ padding: '36px', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
                                            No students have been enrolled in this module yet. Select a student above to authorize enrollment.
                                        </div>
                                    ) : (
                                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                                            <thead>
                                                <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                                                    <th style={{ padding: '12px 20px' }}>Student</th>
                                                    <th style={{ padding: '12px 20px' }}>Email</th>
                                                    <th style={{ padding: '12px 20px' }}>Enrolled By</th>
                                                    <th style={{ padding: '12px 20px' }}>Date</th>
                                                    <th style={{ padding: '12px 20px', textAlign: 'right' }}>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {enrollmentsData.enrolled.map((row) => (
                                                    <tr key={row.enrollment_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                        <td style={{ padding: '12px 20px', fontWeight: 600, color: '#0f172a' }}>
                                                            {row.name}
                                                        </td>
                                                        <td style={{ padding: '12px 20px', color: '#64748b' }}>
                                                            {row.email}
                                                        </td>
                                                        <td style={{ padding: '12px 20px', color: '#64748b' }}>
                                                            {row.enrolled_by_name || 'Faculty Admin'}
                                                        </td>
                                                        <td style={{ padding: '12px 20px', color: '#64748b', fontSize: '0.82rem' }}>
                                                            {new Date(row.enrolled_at).toLocaleDateString()}
                                                        </td>
                                                        <td style={{ padding: '12px 20px', textAlign: 'right' }}>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUnenrollStudent(row.user_id, row.name)}
                                                                style={{
                                                                    backgroundColor: '#fef2f2',
                                                                    border: '1px solid #fecaca',
                                                                    color: '#dc2626',
                                                                    borderRadius: '6px',
                                                                    padding: '4px 10px',
                                                                    fontSize: '0.78rem',
                                                                    fontWeight: 600,
                                                                    cursor: 'pointer',
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '4px'
                                                                }}
                                                            >
                                                                <FiUserX size={12} />
                                                                <span>Unenroll</span>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* MODAL: CREATE / EDIT MODULE */}
            {showModuleModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', maxWidth: '600px', width: '100%', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
                                {editingModule ? 'Edit University Module' : 'Create New University Module'}
                            </h3>
                            <button type="button" onClick={() => setShowModuleModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <FiX size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveModule} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Module Code*</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. IT2010"
                                        value={moduleForm.code}
                                        onChange={(e) => setModuleForm({ ...moduleForm, code: e.target.value })}
                                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Module Name*</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Introduction to Management Concepts & Practices"
                                        value={moduleForm.name}
                                        onChange={(e) => setModuleForm({ ...moduleForm, name: e.target.value })}
                                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Semester</label>
                                    <input
                                        type="text"
                                        placeholder="Year 2, Semester 1"
                                        value={moduleForm.semester}
                                        onChange={(e) => setModuleForm({ ...moduleForm, semester: e.target.value })}
                                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Faculty</label>
                                    <input
                                        type="text"
                                        placeholder="Faculty of Computing"
                                        value={moduleForm.faculty}
                                        onChange={(e) => setModuleForm({ ...moduleForm, faculty: e.target.value })}
                                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Lecturer Name</label>
                                    <input
                                        type="text"
                                        placeholder="Prof. K. L. Wickramasinghe"
                                        value={moduleForm.lecturer}
                                        onChange={(e) => setModuleForm({ ...moduleForm, lecturer: e.target.value })}
                                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Credits</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={moduleForm.credits}
                                        onChange={(e) => setModuleForm({ ...moduleForm, credits: e.target.value })}
                                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Description</label>
                                <textarea
                                    rows="3"
                                    placeholder="Academic syllabus overview..."
                                    value={moduleForm.description}
                                    onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })}
                                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', resize: 'vertical' }}
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowModuleModal(false)}
                                    style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{ padding: '8px 20px', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}
                                >
                                    Save Module
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: ADD / EDIT WEEK */}
            {showWeekModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', maxWidth: '600px', width: '100%', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
                                {editingWeek ? `Edit Curriculum Week ${weekForm.week_number}` : 'Add Curriculum Week'}
                            </h3>
                            <button type="button" onClick={() => setShowWeekModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <FiX size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveWeek} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '12px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Week #*</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={weekForm.week_number}
                                        onChange={(e) => setWeekForm({ ...weekForm, week_number: e.target.value })}
                                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Week Title* (e.g. Introduction to HRM)</label>
                                    <input
                                        type="text"
                                        required
                                        value={weekForm.week_title}
                                        onChange={(e) => setWeekForm({ ...weekForm, week_title: e.target.value })}
                                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Lecture Card Title* (e.g. Lecture 04: Introduction to HRM)</label>
                                <input
                                    type="text"
                                    required
                                    value={weekForm.lecture_title}
                                    onChange={(e) => setWeekForm({ ...weekForm, lecture_title: e.target.value })}
                                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Lecture Overview / Description</label>
                                <textarea
                                    rows="4"
                                    value={weekForm.lecture_description}
                                    onChange={(e) => setWeekForm({ ...weekForm, lecture_description: e.target.value })}
                                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', resize: 'vertical' }}
                                    placeholder="This lecture introduces core concepts..."
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowWeekModal(false)}
                                    style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{ padding: '8px 20px', borderRadius: '6px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}
                                >
                                    Save Week
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: ADD MATERIAL */}
            {showMaterialModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', maxWidth: '520px', width: '100%', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
                                Add PDF Material to Week
                            </h3>
                            <button type="button" onClick={() => setShowMaterialModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <FiX size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveMaterial} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Material Title* (e.g. Lecture 04 or Tutorial 04)</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Lecture 04"
                                    value={materialTitle}
                                    onChange={(e) => setMaterialTitle(e.target.value)}
                                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>Upload PDF Document (Optional)</label>
                                <input
                                    type="file"
                                    accept=".pdf,.doc,.docx"
                                    onChange={(e) => setMaterialFile(e.target.files[0])}
                                    style={{ width: '100%', padding: '8px', border: '1px dashed #cbd5e1', borderRadius: '6px' }}
                                />
                                <span style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '4px', display: 'block' }}>
                                    If left empty, a standardized official academic syllabus template will be linked automatically.
                                </span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowMaterialModal(false)}
                                    style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{ padding: '8px 20px', borderRadius: '6px', border: 'none', background: '#0284c7', color: '#ffffff', fontWeight: 600, cursor: 'pointer' }}
                                >
                                    Attach Material
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminUniversityModules;
