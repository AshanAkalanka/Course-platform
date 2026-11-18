import React, { useState, useEffect } from 'react';
import api, { getErrorMessage } from '../../api/axios';
import Alert from '../Alert';
import { getAssetUrl } from '../../utils/media';
import {
    FiMessageSquare,
    FiThumbsUp,
    FiCheckCircle,
    FiCornerDownRight,
    FiPlus,
    FiCheck,
    FiSend
} from 'react-icons/fi';

const LessonQA = ({ courseId, lessonId, user }) => {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [askOpen, setAskOpen] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newContent, setNewContent] = useState('');
    const [submittingQuestion, setSubmittingQuestion] = useState(false);
    const [replyingTo, setReplyingTo] = useState(null); // questionId
    const [replyText, setReplyText] = useState('');
    const [submittingReply, setSubmittingReply] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const loadQuestions = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/qa/lesson/${lessonId}`);
            setQuestions(res.data);
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (lessonId) {
            void loadQuestions();
        }
    }, [lessonId]);

    const handleAskQuestion = async (e) => {
        e.preventDefault();
        if (!newTitle.trim() || !newContent.trim()) return;

        try {
            setSubmittingQuestion(true);
            setErrorMessage('');
            await api.post(`/qa/lesson/${lessonId}/questions`, {
                course_id: courseId,
                title: newTitle,
                content: newContent
            });
            setNewTitle('');
            setNewContent('');
            setAskOpen(false);
            setSuccessMessage('Question posted! Instructors and peers will respond shortly.');
            setTimeout(() => setSuccessMessage(''), 4000);
            void loadQuestions();
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setSubmittingQuestion(false);
        }
    };

    const handleAnswerQuestion = async (questionId) => {
        if (!replyText.trim()) return;

        try {
            setSubmittingReply(true);
            await api.post(`/qa/questions/${questionId}/answers`, {
                answer_text: replyText
            });
            setReplyText('');
            setReplyingTo(null);
            void loadQuestions();
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setSubmittingReply(false);
        }
    };

    const handleUpvote = async (questionId) => {
        try {
            await api.post(`/qa/questions/${questionId}/upvote`);
            setQuestions(prev => prev.map(q => q.id === questionId ? { ...q, upvotes: q.upvotes + 1 } : q));
        } catch (_) {}
    };

    const handleToggleResolve = async (questionId) => {
        try {
            await api.put(`/qa/questions/${questionId}/resolve`);
            setQuestions(prev => prev.map(q => q.id === questionId ? { ...q, is_resolved: !q.is_resolved } : q));
        } catch (_) {}
    };

    return (
        <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '28px 24px', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>
                        Lesson Discussion & Q&A
                    </h3>
                    <p style={{ fontSize: '0.86rem', color: '#64748b', margin: 0 }}>
                        Ask questions about this lesson or collaborate with classmates.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setAskOpen(!askOpen)}
                    style={{ fontSize: '0.86rem', padding: '8px 18px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                    <FiPlus size={15} /> Ask a Question
                </button>
            </div>

            <Alert type="error" message={errorMessage} />
            <Alert type="success" message={successMessage} />

            {/* Ask Question Collapsible Card */}
            {askOpen && (
                <form onSubmit={handleAskQuestion} className="fade-up" style={{
                    background: '#f8fafc',
                    padding: '20px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    marginBottom: '24px'
                }}>
                    <h4 style={{ margin: '0 0 12px', color: '#0f172a', fontSize: '0.96rem' }}>Post your question</h4>
                    <input
                        type="text"
                        placeholder="e.g. How does the promise rejection work in lesson step 3?"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        required
                        style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            marginBottom: '10px',
                            fontSize: '0.88rem'
                        }}
                    />
                    <textarea
                        placeholder="Provide details or paste any code error you received..."
                        value={newContent}
                        onChange={(e) => setNewContent(e.target.value)}
                        rows={3}
                        required
                        style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            marginBottom: '12px',
                            fontSize: '0.88rem',
                            resize: 'vertical'
                        }}
                    />
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                        <button type="button" className="btn-secondary" onClick={() => setAskOpen(false)} style={{ padding: '6px 16px', fontSize: '0.84rem' }}>
                            Cancel
                        </button>
                        <button type="submit" disabled={submittingQuestion} className="btn-primary" style={{ padding: '6px 18px', fontSize: '0.84rem' }}>
                            {submittingQuestion ? 'Posting...' : 'Publish Question'}
                        </button>
                    </div>
                </form>
            )}

            {/* Questions Stream */}
            {loading ? (
                <div style={{ padding: '32px 0', textAlign: 'center', color: '#94a3b8' }}>
                    Loading discussion threads...
                </div>
            ) : questions.length === 0 ? (
                <div style={{ padding: '36px 0', textAlign: 'center', color: '#94a3b8' }}>
                    <FiMessageSquare size={32} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.6 }} />
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>No questions for this lesson yet. Be the first to start a conversation!</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    {questions.map((q) => {
                        const avatarUrl = q.user_avatar ? getAssetUrl(q.user_avatar) : `https://ui-avatars.com/api/?name=${encodeURIComponent(q.user_name || 'Student')}&background=2563eb&color=fff&size=64`;
                        return (
                            <div
                                key={q.id}
                                style={{
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '10px',
                                    padding: '18px 20px',
                                    background: '#ffffff'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '8px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <img
                                            src={avatarUrl}
                                            alt={q.user_name}
                                            style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                                        />
                                        <div>
                                            <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>{q.user_name}</strong>
                                            <span style={{ fontSize: '0.74rem', color: '#94a3b8', marginLeft: '8px' }}>
                                                {new Date(q.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {q.is_resolved ? (
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#dcfce7', color: '#166534', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '999px' }}>
                                                <FiCheckCircle size={12} /> Resolved
                                            </span>
                                        ) : null}
                                        {(user?.role === 'admin' || user?.role === 'instructor' || user?.id === q.user_id) && (
                                            <button
                                                type="button"
                                                onClick={() => handleToggleResolve(q.id)}
                                                style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '2px 6px', fontSize: '0.72rem', color: '#64748b', cursor: 'pointer' }}
                                            >
                                                {q.is_resolved ? 'Reopen' : 'Mark Resolved'}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', margin: '4px 0 6px' }}>{q.title}</h4>
                                <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55, margin: '0 0 14px' }}>{q.content}</p>

                                {/* Action Buttons (Upvote, Reply) */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.8rem', borderTop: '1px solid #f8fafc', paddingTop: '10px' }}>
                                    <button
                                        type="button"
                                        onClick={() => handleUpvote(q.id)}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#2563eb', fontWeight: 600 }}
                                    >
                                        <FiThumbsUp size={13} /> Helpful ({q.upvotes || 0})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setReplyingTo(replyingTo === q.id ? null : q.id)}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#64748b' }}
                                    >
                                        <FiCornerDownRight size={13} /> {q.answers?.length || 0} Replies
                                    </button>
                                </div>

                                {/* Answers Section */}
                                {q.answers?.length > 0 && (
                                    <div style={{ marginTop: '14px', paddingLeft: '16px', borderLeft: '2px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        {q.answers.map((ans) => (
                                            <div key={ans.id} style={{ background: ans.is_instructor_answer ? '#f0fdf4' : '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: `1px solid ${ans.is_instructor_answer ? '#bbf7d0' : '#e2e8f0'}` }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                                    <strong style={{ fontSize: '0.84rem', color: '#0f172a' }}>{ans.user_name}</strong>
                                                    {ans.is_instructor_answer && (
                                                        <span style={{ fontSize: '0.68rem', background: '#dcfce7', color: '#166534', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
                                                            Instructor Verified
                                                        </span>
                                                    )}
                                                    <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{new Date(ans.created_at).toLocaleDateString()}</span>
                                                </div>
                                                <p style={{ margin: 0, fontSize: '0.84rem', color: '#334155', lineHeight: 1.5 }}>{ans.answer_text}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Inline Reply Box */}
                                {replyingTo === q.id && (
                                    <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                                        <input
                                            type="text"
                                            placeholder="Write an answer or insight..."
                                            value={replyText}
                                            onChange={(e) => setReplyText(e.target.value)}
                                            style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                                        />
                                        <button
                                            type="button"
                                            disabled={submittingReply}
                                            onClick={() => handleAnswerQuestion(q.id)}
                                            className="btn-primary"
                                            style={{ padding: '8px 16px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                        >
                                            <FiSend size={12} /> Send
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default LessonQA;
