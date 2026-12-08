import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/axios';
import Alert from '../components/Alert';
import { getVideoSource } from '../utils/video';
import MaterialIcon from '../components/MaterialIcon';
import CertificateModal from '../components/CertificateModal';
import { WatchLessonSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/useAuth';
import LessonQuiz from '../components/quiz/LessonQuiz';
import LessonQA from '../components/qa/LessonQA';
import {
    FiBookOpen,
    FiFileText,
    FiEdit3,
    FiFolder,
    FiHelpCircle,
    FiCheckCircle,
    FiPlayCircle,
    FiAward,
    FiList,
    FiMaximize2,
    FiMinimize2,
    FiClock
} from 'react-icons/fi';

const WatchLesson = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [course, setCourse] = useState(null);
    const [selectedLesson, setSelectedLesson] = useState(null);
    const [progress, setProgress] = useState({
        completedLessonIds: [],
        percentage: 0
    });
    const [loading, setLoading] = useState(true);
    const [notEnrolled, setNotEnrolled] = useState(false);
    const [message, setMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'notes' | 'materials'
    const [lessonNote, setLessonNote] = useState('');
    const [notesSavedNotice, setNotesSavedNotice] = useState(false);
    const [cinemaMode, setCinemaMode] = useState(false);
    const [materials, setMaterials] = useState([]);
    const [certificate, setCertificate] = useState(null);
    const [isCertModalOpen, setIsCertModalOpen] = useState(false);
    const [certLoading, setCertLoading] = useState(false);

    const videoSource = selectedLesson ? getVideoSource(selectedLesson.video_url) : { type: 'invalid', src: null };

    useEffect(() => {
        const loadCourse = async () => {
            try {
                const res = await api.get(`/courses/${id}`);
                setCourse(res.data);
            } catch (error) {
                setErrorMessage(getErrorMessage(error));
            }
        };

        const loadProgress = async () => {
            try {
                const res = await api.get(`/progress/course/${id}`);
                setProgress(res.data);
                setNotEnrolled(false);
            } catch (error) {
                if (error.response?.status === 403) {
                    setNotEnrolled(true);
                } else {
                    setErrorMessage(getErrorMessage(error));
                }
            } finally {
                setLoading(false);
            }
        };

        const loadMaterials = async () => {
            try {
                const res = await api.get(`/materials/${id}`);
                setMaterials(res.data || []);
            } catch {
                setMaterials([]);
            }
        };

        void loadCourse();
        void loadProgress();
        void loadMaterials();
    }, [id]);

    // Load saved note from server, fallback to localStorage
    useEffect(() => {
        if (!selectedLesson) return;
        const localNote = localStorage.getItem(`eduflow_note_${id}_${selectedLesson.id}`) || '';
        setLessonNote(localNote);
        setNotesSavedNotice(false);

        api.get(`/notes/${id}/${selectedLesson.id}`)
            .then((res) => {
                if (res.data?.note !== undefined) {
                    const activeNote = res.data.note || localNote;
                    setLessonNote(activeNote);
                    if (activeNote) {
                        localStorage.setItem(`eduflow_note_${id}_${selectedLesson.id}`, activeNote);
                    }
                }
            })
            .catch(() => {});
    }, [id, selectedLesson]);

    const handleSaveNote = async () => {
        if (!selectedLesson) return;
        localStorage.setItem(`eduflow_note_${id}_${selectedLesson.id}`, lessonNote);
        try {
            await api.put(`/notes/${id}/${selectedLesson.id}`, { note: lessonNote });
        } catch (_) {}
        setNotesSavedNotice(true);
        setTimeout(() => setNotesSavedNotice(false), 3000);
    };

    const handleFetchCertificate = async () => {
        try {
            setCertLoading(true);
            const res = await api.get(`/progress/certificate/${id}`);
            setCertificate(res.data);
            setIsCertModalOpen(true);
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setCertLoading(false);
        }
    };

    useEffect(() => {
        if (!course?.lessons?.length) {
            return;
        }

        const currentStillExists = course.lessons.some((lesson) => lesson.id === selectedLesson?.id);
        if (currentStillExists) {
            return;
        }

        const firstIncompleteLesson = course.lessons.find(
            (lesson) => !progress.completedLessonIds.includes(lesson.id)
        );

        setSelectedLesson(firstIncompleteLesson || course.lessons[0]);
    }, [course, progress.completedLessonIds, selectedLesson]);

    const selectedLessonIndex = course?.lessons?.findIndex((lesson) => lesson.id === selectedLesson?.id) ?? -1;
    const previousLesson = selectedLessonIndex > 0 ? course?.lessons[selectedLessonIndex - 1] : null;
    const nextLesson = selectedLessonIndex >= 0 && selectedLessonIndex < (course?.lessons?.length ?? 0) - 1
        ? course?.lessons[selectedLessonIndex + 1]
        : null;
    const completedCount = progress.completedLessonIds.length;
    const totalLessons = course?.lessons?.length || 0;
    const selectedLessonCompleted = selectedLesson ? progress.completedLessonIds.includes(selectedLesson.id) : false;

    const markComplete = async (lessonId) => {
        if (progress.completedLessonIds.includes(lessonId)) {
            setMessage('This lesson is already completed.');
            return;
        }

        try {
            await api.post('/progress/complete', {
                course_id: id,
                lesson_id: lessonId
            });
            setMessage(nextLesson ? 'Lesson completed. Your next lesson is ready.' : 'Lesson completed. You reached the end of this course.');
            const res = await api.get(`/progress/course/${id}`);
            setProgress(res.data);
            if (nextLesson) setSelectedLesson(nextLesson);
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        }
    };

    if (loading && !course) return <WatchLessonSkeleton />;

    if (notEnrolled) {
        return (
            <main className="page">
                <div className="empty-state fade-up" style={{ maxWidth: '580px', margin: '48px auto', textAlign: 'center', padding: '40px 24px', background: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                    <div style={{ color: '#d97706', marginBottom: '16px' }}>
                        <MaterialIcon name="lock" filled style={{ fontSize: '48px' }} />
                    </div>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Course Access Restricted</h2>
                    <p style={{ color: '#64748b', marginBottom: '24px', lineHeight: 1.6 }}>
                        You must have an approved enrollment to watch lessons and mark progress in <strong>{course?.title || 'this course'}</strong>.
                    </p>
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                        <Link to={`/courses/${id}`} className="btn-primary">
                            <MaterialIcon name="school" /> Check Status / Enroll
                        </Link>
                        <Link to="/courses" className="btn-secondary">
                            Browse Catalog
                        </Link>
                    </div>
                </div>
            </main>
        );
    }

    if (!course) return <div className="page"><div className="empty-state">Unable to load lessons.</div></div>;

    const getFileUrl = (path) => `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}${path}`;

    return (
        <main className="page lesson-watch-page">
            <div className="page-header">
                <p className="eyebrow">Watch lessons</p>
                <h2>{course.title}</h2>
                <p className="page-subtitle">Choose a lesson, watch the content, and mark progress as you complete each step.</p>
                <Link to="/my-learning" className="page-header-link"><MaterialIcon name="arrow_back" /> My learning</Link>
            </div>

            <Alert type="success" message={message} />
            <Alert type="error" message={errorMessage} />

            {progress.percentage >= 100 && (
                <section className="fade-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: '#ffffff', padding: '16px 24px', borderRadius: '12px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '28px', display: 'flex' }}><MaterialIcon name="military_tech" filled /></span>
                        <div>
                            <strong style={{ fontSize: '1.05rem', display: 'block' }}>Course Completed! 100% Achieved</strong>
                            <span style={{ fontSize: '0.85rem', opacity: 0.9 }}>Congratulations! You have completed all lessons in this course.</span>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleFetchCertificate}
                        disabled={certLoading}
                        style={{ background: '#ffffff', color: '#047857', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                        <MaterialIcon name="workspace_premium" filled />
                        {certLoading ? 'Generating...' : 'View Certificate'}
                    </button>
                </section>
            )}

            <section className="lesson-progress-panel fade-up" aria-label="Course progress">
                <div>
                    <span className="lesson-progress-icon"><MaterialIcon name="monitoring" /></span>
                    <div><p>Course progress</p><strong>{completedCount} of {totalLessons} lessons completed</strong></div>
                </div>
                <div className="lesson-progress-meter"><span style={{ width: `${progress.percentage}%` }} /></div>
                <b>{progress.percentage}%</b>
            </section>

            <div className={`watch-page-layout ${cinemaMode ? 'cinema-active' : ''}`} style={cinemaMode ? { display: 'block', maxWidth: '100%' } : {}}>
                {!cinemaMode && (
                    <div className="lesson-sidebar fade-up">
                        <div className="lesson-sidebar-heading"><div><p className="eyebrow">Course content</p><h3>Lessons</h3></div><span>{totalLessons}</span></div>
                        {course.lessons?.map((lesson) => {
                            const completed = progress.completedLessonIds.includes(lesson.id);

                            return (
                                <button
                                    type="button"
                                    key={lesson.id}
                                    className={`lesson-item ${selectedLesson?.id === lesson.id ? 'active-lesson' : ''}`}
                                    onClick={() => {
                                        setSelectedLesson(lesson);
                                        setMessage('');
                                    }}
                                    style={{
                                        borderRadius: '8px',
                                        border: selectedLesson?.id === lesson.id ? '1px solid #cbd5e1' : '1px solid #e7ebf3',
                                        background: selectedLesson?.id === lesson.id ? '#f1f5f9' : '#ffffff',
                                        boxShadow: 'none',
                                        outline: 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <span className={`lesson-number ${completed ? 'complete' : ''}`}>{completed ? <MaterialIcon name="check" /> : lesson.lesson_order}</span>
                                    <span className="lesson-item-copy"><strong>{lesson.title}</strong><small>{completed ? 'Completed' : selectedLesson?.id === lesson.id ? 'Now playing' : 'Not completed'}</small></span>
                                    <MaterialIcon name="chevron_right" />
                                </button>
                            );
                        })}
                    </div>
                )}

                <div className="lesson-player fade-up">
                    {selectedLesson ? (
                        <>
                            {videoSource.type === 'embed' && videoSource.src ? (
                                <iframe
                                    width="100%"
                                    height={cinemaMode ? '580' : '420'}
                                    src={videoSource.src}
                                    title={selectedLesson.title}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    allowFullScreen
                                ></iframe>
                            ) : null}

                            {videoSource.type === 'video' && videoSource.src ? (
                                <video className="lesson-video" controls preload="metadata" style={cinemaMode ? { maxHeight: '600px' } : {}}>
                                    <source src={videoSource.src} />
                                    Your browser does not support the video tag.
                                </video>
                            ) : null}

                            {videoSource.type === 'link' && videoSource.src ? (
                                <div className="empty-state">
                                    <p style={{ marginBottom: '12px' }}>
                                        This video host does not support direct inline playback here.
                                    </p>
                                    <a className="btn-primary" href={videoSource.src} target="_blank" rel="noreferrer">
                                        <MaterialIcon name="open_in_new" /> Open Video
                                    </a>
                                </div>
                            ) : (
                                videoSource.type === 'invalid' && (
                                    <div className="empty-state">
                                        This lesson does not have a valid video URL yet.
                                    </div>
                                )
                            )}

                            <div className="lesson-player-heading" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                                <div><p className="eyebrow">Lesson {selectedLesson.lesson_order}</p><h3>{selectedLesson.title}</h3></div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <button
                                        type="button"
                                        onClick={() => setCinemaMode(c => !c)}
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '7px 16px',
                                            borderRadius: '9999px',
                                            backgroundColor: cinemaMode ? '#0f172a' : '#f1f5f9',
                                            color: cinemaMode ? '#ffffff' : '#334155',
                                            border: '1px solid #cbd5e1',
                                            fontSize: '0.82rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease'
                                        }}
                                        title={cinemaMode ? 'Exit Cinema Mode' : 'Expand to Cinema Mode'}
                                    >
                                        {cinemaMode ? <FiMinimize2 size={13} /> : <FiMaximize2 size={13} />}
                                        <span>{cinemaMode ? 'Normal View' : 'Cinema Mode'}</span>
                                    </button>
                                    {selectedLessonCompleted && <span><MaterialIcon name="check_circle" filled /> Completed</span>}
                                </div>
                            </div>
                            
                            <div className="lesson-player-actions">
                                <button
                                    className="btn-ghost"
                                    onClick={() => previousLesson && setSelectedLesson(previousLesson)}
                                    disabled={!previousLesson}
                                >
                                    <MaterialIcon name="arrow_back" /> Previous Lesson
                                </button>
                                <button
                                    className="btn-primary"
                                    onClick={() => markComplete(selectedLesson.id)}
                                    disabled={selectedLessonCompleted}
                                >
                                    <MaterialIcon name="check_circle" /> {selectedLessonCompleted ? 'Lesson completed' : 'Mark as complete'}
                                </button>
                                <button
                                    className="btn-ghost"
                                    onClick={() => nextLesson && setSelectedLesson(nextLesson)}
                                    disabled={!nextLesson}
                                >
                                    Next Lesson <MaterialIcon name="arrow_forward" />
                                </button>
                            </div>

                            {/* Lesson Workspace Tabs: Notes & Materials */}
                            <div style={{ marginTop: '32px', borderTop: '1px solid #e2e8f0', paddingTop: '24px' }}>
                                {/* Segmented Tab Pill Controller */}
                                <div style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    backgroundColor: '#f1f5f9',
                                    padding: '6px',
                                    borderRadius: '14px',
                                    border: '1px solid #e2e8f0',
                                    flexWrap: 'wrap',
                                    marginBottom: '22px'
                                }}>
                                    <button
                                        type="button"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '10px 18px',
                                            borderRadius: '10px',
                                            fontSize: '0.88rem',
                                            fontWeight: activeTab === 'overview' ? 700 : 500,
                                            color: activeTab === 'overview' ? '#ffffff' : '#475569',
                                            backgroundColor: activeTab === 'overview' ? '#2563eb' : 'transparent',
                                            boxShadow: activeTab === 'overview' ? '0 4px 14px rgba(37,99,235,0.28)' : 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease'
                                        }}
                                        onClick={() => setActiveTab('overview')}
                                    >
                                        <FiFileText size={16} />
                                        <span>Overview & Content</span>
                                    </button>
                                    <button
                                        type="button"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '10px 18px',
                                            borderRadius: '10px',
                                            fontSize: '0.88rem',
                                            fontWeight: activeTab === 'quiz' ? 700 : 500,
                                            color: activeTab === 'quiz' ? '#ffffff' : '#475569',
                                            backgroundColor: activeTab === 'quiz' ? '#2563eb' : 'transparent',
                                            boxShadow: activeTab === 'quiz' ? '0 4px 14px rgba(37,99,235,0.28)' : 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease'
                                        }}
                                        onClick={() => setActiveTab('quiz')}
                                    >
                                        <FiCheckCircle size={16} />
                                        <span>Assessment & Quiz</span>
                                    </button>
                                    <button
                                        type="button"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '10px 18px',
                                            borderRadius: '10px',
                                            fontSize: '0.88rem',
                                            fontWeight: activeTab === 'qa' ? 700 : 500,
                                            color: activeTab === 'qa' ? '#ffffff' : '#475569',
                                            backgroundColor: activeTab === 'qa' ? '#2563eb' : 'transparent',
                                            boxShadow: activeTab === 'qa' ? '0 4px 14px rgba(37,99,235,0.28)' : 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease'
                                        }}
                                        onClick={() => setActiveTab('qa')}
                                    >
                                        <FiHelpCircle size={16} />
                                        <span>Q&A Discussion</span>
                                    </button>
                                    <button
                                        type="button"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '10px 18px',
                                            borderRadius: '10px',
                                            fontSize: '0.88rem',
                                            fontWeight: activeTab === 'notes' ? 700 : 500,
                                            color: activeTab === 'notes' ? '#ffffff' : '#475569',
                                            backgroundColor: activeTab === 'notes' ? '#2563eb' : 'transparent',
                                            boxShadow: activeTab === 'notes' ? '0 4px 14px rgba(37,99,235,0.28)' : 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease'
                                        }}
                                        onClick={() => setActiveTab('notes')}
                                    >
                                        <FiEdit3 size={16} />
                                        <span>My Personal Notes</span>
                                    </button>
                                    <button
                                        type="button"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '10px 18px',
                                            borderRadius: '10px',
                                            fontSize: '0.88rem',
                                            fontWeight: activeTab === 'materials' ? 700 : 500,
                                            color: activeTab === 'materials' ? '#ffffff' : '#475569',
                                            backgroundColor: activeTab === 'materials' ? '#2563eb' : 'transparent',
                                            boxShadow: activeTab === 'materials' ? '0 4px 14px rgba(37,99,235,0.28)' : 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease'
                                        }}
                                        onClick={() => setActiveTab('materials')}
                                    >
                                        <FiFolder size={16} />
                                        <span>Resources & Materials</span>
                                        <span style={{
                                            fontSize: '0.74rem',
                                            padding: '2px 8px',
                                            borderRadius: '9999px',
                                            backgroundColor: activeTab === 'materials' ? 'rgba(255,255,255,0.28)' : '#cbd5e1',
                                            color: activeTab === 'materials' ? '#ffffff' : '#1e293b',
                                            fontWeight: 700
                                        }}>
                                            {materials.length}
                                        </span>
                                    </button>
                                </div>

                                {activeTab === 'overview' && (
                                    <div className="lesson-overview-container fade-up" style={{
                                        background: '#ffffff',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '16px',
                                        padding: '26px 30px',
                                        boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)'
                                    }}>
                                        {/* Lesson Eyebrow Header */}
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <span style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '5px',
                                                    backgroundColor: '#eff6ff',
                                                    color: '#2563eb',
                                                    fontSize: '0.78rem',
                                                    fontWeight: 700,
                                                    padding: '4px 10px',
                                                    borderRadius: '6px',
                                                    border: '1px solid #bfdbfe'
                                                }}>
                                                    <FiPlayCircle size={13} />
                                                    <span>Lesson {selectedLesson.lesson_order || 1}</span>
                                                </span>
                                                <span style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '5px',
                                                    backgroundColor: selectedLessonCompleted ? '#ecfdf5' : '#f8fafc',
                                                    color: selectedLessonCompleted ? '#059669' : '#64748b',
                                                    fontSize: '0.78rem',
                                                    fontWeight: 600,
                                                    padding: '4px 10px',
                                                    borderRadius: '6px',
                                                    border: `1px solid ${selectedLessonCompleted ? '#a7f3d0' : '#e2e8f0'}`
                                                }}>
                                                    <FiCheckCircle size={13} />
                                                    <span>{selectedLessonCompleted ? 'Completed' : 'In Progress'}</span>
                                                </span>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '0.82rem' }}>
                                                <FiAward size={14} color="#7c3aed" />
                                                <span>Counts towards Certificate of Completion</span>
                                            </div>
                                        </div>

                                        {/* Title */}
                                        <h2 style={{
                                            fontSize: '1.4rem',
                                            fontWeight: 800,
                                            color: '#0f172a',
                                            margin: '0 0 16px',
                                            fontFamily: 'var(--font-heading)',
                                            lineHeight: 1.3
                                        }}>
                                            {selectedLesson.title}
                                        </h2>

                                        {/* Lesson Notes / Description Body */}
                                        <div style={{
                                            background: '#f8fafc',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '12px',
                                            padding: '20px 24px',
                                            marginBottom: '22px'
                                        }}>
                                            <h4 style={{
                                                fontSize: '0.86rem',
                                                fontWeight: 700,
                                                color: '#334155',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.05em',
                                                margin: '0 0 10px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px'
                                            }}>
                                                <FiBookOpen size={16} color="#2563eb" />
                                                <span>Lesson Notes & Curriculum Brief</span>
                                            </h4>
                                            {selectedLesson.content ? (
                                                <p style={{
                                                    lineHeight: 1.75,
                                                    color: '#334155',
                                                    fontSize: '0.96rem',
                                                    whiteSpace: 'pre-wrap',
                                                    margin: 0
                                                }}>
                                                    {selectedLesson.content}
                                                </p>
                                            ) : (
                                                <p style={{ color: '#94a3b8', fontStyle: 'italic', margin: 0 }}>
                                                    No additional instructor notes published for this session. Please follow along with the video lecture.
                                                </p>
                                            )}
                                        </div>

                                        {/* Structured Learning Highlights Box */}
                                        <div style={{
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '12px',
                                            padding: '20px 24px',
                                            backgroundColor: '#ffffff'
                                        }}>
                                            <h4 style={{
                                                fontSize: '0.92rem',
                                                fontWeight: 700,
                                                color: '#0f172a',
                                                margin: '0 0 14px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px'
                                            }}>
                                                <FiList size={16} color="#2563eb" />
                                                <span>What you will master in this lesson:</span>
                                            </h4>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
                                                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, flexShrink: 0, marginTop: '2px' }}>1</div>
                                                    <div style={{ fontSize: '0.86rem', color: '#475569', lineHeight: 1.5 }}>
                                                        <strong style={{ color: '#1e293b' }}>Core Principles & Architecture:</strong> Understand the foundational concepts and mental models taught in this module.
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, flexShrink: 0, marginTop: '2px' }}>2</div>
                                                    <div style={{ fontSize: '0.86rem', color: '#475569', lineHeight: 1.5 }}>
                                                        <strong style={{ color: '#1e293b' }}>Hands-on Implementation:</strong> Follow the step-by-step code demonstrations and best practices highlighted in the lecture stream.
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, flexShrink: 0, marginTop: '2px' }}>3</div>
                                                    <div style={{ fontSize: '0.86rem', color: '#475569', lineHeight: 1.5 }}>
                                                        <strong style={{ color: '#1e293b' }}>Assessment Validation:</strong> Take the interactive quiz and submit discussion questions to test your real-world proficiency.
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Quick Action Footer */}
                                            <div style={{
                                                display: 'flex',
                                                gap: '12px',
                                                marginTop: '20px',
                                                paddingTop: '16px',
                                                borderTop: '1px solid #f1f5f9',
                                                flexWrap: 'wrap'
                                            }}>
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveTab('quiz')}
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        background: '#eff6ff',
                                                        color: '#2563eb',
                                                        border: '1px solid #bfdbfe',
                                                        padding: '8px 16px',
                                                        borderRadius: '8px',
                                                        fontSize: '0.84rem',
                                                        fontWeight: 700,
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <FiCheckCircle size={14} /> Start Lesson Quiz
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveTab('qa')}
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        background: '#f8fafc',
                                                        color: '#334155',
                                                        border: '1px solid #e2e8f0',
                                                        padding: '8px 16px',
                                                        borderRadius: '8px',
                                                        fontSize: '0.84rem',
                                                        fontWeight: 600,
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <FiHelpCircle size={14} /> Ask a Question in Q&A
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'quiz' && (
                                    <div className="lesson-quiz-tab fade-up">
                                        <LessonQuiz
                                            courseId={id}
                                            lessonId={selectedLesson.id}
                                            onQuizPassed={() => {
                                                if (!selectedLessonCompleted) {
                                                    markComplete(selectedLesson.id);
                                                }
                                            }}
                                        />
                                    </div>
                                )}

                                {activeTab === 'qa' && (
                                    <div className="lesson-qa-tab fade-up">
                                        <LessonQA
                                            courseId={id}
                                            lessonId={selectedLesson.id}
                                            user={user}
                                        />
                                    </div>
                                )}

                                {activeTab === 'notes' && (
                                    <div className="lesson-notes-tab">
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                            <label htmlFor="student-lesson-note" style={{ fontSize: '0.88rem', fontWeight: 600, color: '#475569' }}>
                                                Notes for Lesson {selectedLesson.lesson_order}: {selectedLesson.title}
                                            </label>
                                            {notesSavedNotice && (
                                                <span style={{ fontSize: '0.82rem', color: '#16a34a', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                    <MaterialIcon name="check" /> Note saved locally
                                                </span>
                                            )}
                                        </div>
                                        <textarea
                                            id="student-lesson-note"
                                            rows="5"
                                            placeholder="Write your study notes, reminders, or code snippets here..."
                                            value={lessonNote}
                                            onChange={(e) => setLessonNote(e.target.value)}
                                            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontFamily: 'inherit', fontSize: '0.92rem', resize: 'vertical' }}
                                        />
                                        <div style={{ marginTop: '10px', display: 'flex', gap: '8px', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const timeTag = `\n[${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]: `;
                                                    setLessonNote(prev => (prev ? prev + timeTag : timeTag.trimStart()));
                                                }}
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '7px 16px',
                                                    borderRadius: '9999px',
                                                    backgroundColor: '#eff6ff',
                                                    color: '#2563eb',
                                                    border: '1px solid #bfdbfe',
                                                    fontSize: '0.82rem',
                                                    fontWeight: 600,
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <FiClock size={13} />
                                                <span>Insert Timestamp</span>
                                            </button>

                                            <button type="button" className="btn-primary" onClick={handleSaveNote} style={{ padding: '8px 20px', fontSize: '0.88rem', borderRadius: '9999px' }}>
                                                <MaterialIcon name="save" /> Save Note
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'materials' && (
                                    <div className="lesson-materials-tab">
                                        {materials.length === 0 ? (
                                            <div className="empty-state" style={{ padding: '24px' }}>
                                                <p>No downloadable materials have been uploaded for this course yet.</p>
                                            </div>
                                        ) : (
                                            <div style={{ display: 'grid', gap: '10px' }}>
                                                {materials.map((mat) => (
                                                    <div key={mat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                            <span style={{ color: mat.type === 'pdf' ? '#ef4444' : mat.type === 'video' ? '#8b5cf6' : '#2563eb' }}>
                                                                <MaterialIcon name={mat.type === 'pdf' ? 'picture_as_pdf' : mat.type === 'notice' ? 'campaign' : 'description'} />
                                                            </span>
                                                            <div>
                                                                <strong style={{ fontSize: '0.95rem', color: '#1e293b' }}>{mat.title}</strong>
                                                                {mat.content && <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '2px 0 0' }}>{mat.content}</p>}
                                                            </div>
                                                        </div>
                                                        {mat.file_path && (
                                                            <a
                                                                href={getFileUrl(mat.file_path)}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="btn-secondary"
                                                                style={{ padding: '6px 14px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                                            >
                                                                <MaterialIcon name="download" /> Download
                                                            </a>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <p>No lesson selected</p>
                    )}
                </div>
            </div>

            <CertificateModal
                open={isCertModalOpen}
                onClose={() => setIsCertModalOpen(false)}
                certificate={certificate}
            />
        </main>
    );
};

export default WatchLesson;
