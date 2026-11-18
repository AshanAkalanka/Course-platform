import React, { useState, useEffect } from 'react';
import api, { getErrorMessage } from '../../api/axios';
import MaterialIcon from '../MaterialIcon';
import Alert from '../Alert';
import { FiCheckCircle, FiXCircle, FiAward, FiClock, FiRotateCcw, FiHelpCircle } from 'react-icons/fi';

const LessonQuiz = ({ courseId, lessonId }) => {
    const [quizzes, setQuizzes] = useState([]);
    const [activeQuiz, setActiveQuiz] = useState(null);
    const [quizData, setQuizData] = useState(null);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const loadQuizzes = async () => {
            try {
                setLoading(true);
                const res = await api.get(`/quizzes/course/${courseId}`);
                setQuizzes(res.data);
                if (res.data.length > 0) {
                    // Pick quiz matching current lesson, or first available quiz
                    const matched = res.data.find(q => Number(q.lesson_id) === Number(lessonId)) || res.data[0];
                    setActiveQuiz(matched);
                }
            } catch (error) {
                setErrorMessage(getErrorMessage(error));
            } finally {
                setLoading(false);
            }
        };

        if (courseId) {
            void loadQuizzes();
        }
    }, [courseId, lessonId]);

    useEffect(() => {
        const fetchQuizDetails = async () => {
            if (!activeQuiz) return;
            try {
                setLoading(true);
                setResult(null);
                setAnswers({});
                const res = await api.get(`/quizzes/${activeQuiz.id}`);
                setQuizData(res.data);
            } catch (error) {
                setErrorMessage(getErrorMessage(error));
            } finally {
                setLoading(false);
            }
        };

        void fetchQuizDetails();
    }, [activeQuiz]);

    const handleSelectOption = (questionId, optionId) => {
        if (result) return; // Prevent changing after submission
        setAnswers(prev => ({ ...prev, [questionId]: optionId }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!activeQuiz || !quizData) return;

        const answeredCount = Object.keys(answers).length;
        const totalCount = quizData.questions?.length || 0;

        if (answeredCount < totalCount) {
            const confirmSubmit = window.confirm(`You answered ${answeredCount} of ${totalCount} questions. Submit anyway?`);
            if (!confirmSubmit) return;
        }

        try {
            setSubmitting(true);
            setErrorMessage('');
            const res = await api.post(`/quizzes/${activeQuiz.id}/submit`, { answers });
            setResult(res.data);
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setSubmitting(false);
        }
    };

    const handleRetake = () => {
        setResult(null);
        setAnswers({});
    };

    if (loading && !quizData) {
        return (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: '#64748b' }}>
                <div style={{ display: 'inline-block', width: '32px', height: '32px', border: '3px solid #e2e8f0', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                <p style={{ marginTop: '12px' }}>Loading assessment questions...</p>
            </div>
        );
    }

    if (!activeQuiz || !quizData || !quizData.questions?.length) {
        return (
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '36px 24px', textAlign: 'center' }}>
                <span style={{ color: '#2563eb', fontSize: '36px', display: 'block', marginBottom: '12px' }}>
                    <MaterialIcon name="quiz" />
                </span>
                <h3 style={{ margin: '0 0 8px', color: '#0f172a' }}>Assessment in Progress</h3>
                <p style={{ color: '#64748b', maxWidth: '440px', margin: '0 auto 16px', fontSize: '0.9rem' }}>
                    The instructor is currently preparing curriculum quiz assessments for this course. Check back soon!
                </p>
            </div>
        );
    }

    return (
        <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '28px 24px', boxShadow: '0 4px 16px rgba(0,0,0,0.02)' }}>
            <Alert type="error" message={errorMessage} />

            {/* Quiz Header Banner */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', borderBottom: '1px solid #f1f5f9', paddingBottom: '20px', marginBottom: '24px' }}>
                <div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, background: '#eff6ff', color: '#2563eb', padding: '3px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>
                        Knowledge Assessment
                    </span>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0f172a', margin: '8px 0 4px' }}>
                        {quizData.title}
                    </h3>
                    {quizData.description && (
                        <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>{quizData.description}</p>
                    )}
                </div>

                <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', color: '#475569' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <FiAward color="#2563eb" /> Passing Grade: <strong>{quizData.passing_score_percentage}%</strong>
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <FiClock color="#d97706" /> {quizData.time_limit_minutes || 15} mins
                    </span>
                </div>
            </div>

            {/* Quiz Result Scorecard */}
            {result && (
                <div className="fade-up" style={{
                    background: result.passed ? '#f0fdf4' : '#fef2f2',
                    border: `1px solid ${result.passed ? '#bbf7d0' : '#fecaca'}`,
                    borderRadius: '12px',
                    padding: '24px',
                    marginBottom: '28px',
                    textAlign: 'center'
                }}>
                    <span style={{ fontSize: '40px', color: result.passed ? '#16a34a' : '#dc2626', display: 'block', marginBottom: '8px' }}>
                        {result.passed ? <FiCheckCircle style={{ margin: '0 auto' }} /> : <FiXCircle style={{ margin: '0 auto' }} />}
                    </span>
                    <h3 style={{ fontSize: '1.4rem', color: result.passed ? '#166534' : '#991b1b', margin: '0 0 6px' }}>
                        {result.passed ? 'Assessment Passed! 🎉' : 'Needs Practice. Try Again!'}
                    </h3>
                    <p style={{ fontSize: '0.92rem', color: result.passed ? '#15803d' : '#b91c1c', margin: '0 0 16px' }}>
                        You scored <strong>{result.score}</strong> / {result.totalPoints} points (<strong>{result.percentage}%</strong>).
                        Required threshold: {result.passingPercentage}%.
                    </p>
                    <button
                        type="button"
                        onClick={handleRetake}
                        className="btn-secondary"
                        style={{ padding: '8px 18px', fontSize: '0.86rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                        <FiRotateCcw size={14} /> Retake Quiz
                    </button>
                </div>
            )}

            {/* Questions Form */}
            <form onSubmit={handleSubmit}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {quizData.questions.map((q, idx) => {
                        const questionResult = result?.results?.find(r => r.questionId === q.id);
                        return (
                            <div
                                key={q.id}
                                style={{
                                    padding: '20px',
                                    borderRadius: '10px',
                                    border: '1px solid #e2e8f0',
                                    background: '#ffffff',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                    <strong style={{ fontSize: '0.98rem', color: '#0f172a' }}>
                                        Question {idx + 1}. {q.question_text}
                                    </strong>
                                    <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
                                        {q.points || 10} pts
                                    </span>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {q.options?.map((opt) => {
                                        const isSelected = answers[q.id] === opt.id;
                                        const isCorrect = questionResult && opt.id === questionResult.correctOptionId;
                                        const isWrongSelection = questionResult && isSelected && !questionResult.isCorrect;

                                        let bgColor = isSelected ? '#eff6ff' : '#f8fafc';
                                        let borderColor = isSelected ? '#2563eb' : '#e2e8f0';

                                        if (result) {
                                            if (isCorrect) {
                                                bgColor = '#dcfce7';
                                                borderColor = '#16a34a';
                                            } else if (isWrongSelection) {
                                                bgColor = '#fee2e2';
                                                borderColor = '#ef4444';
                                            }
                                        }

                                        return (
                                            <label
                                                key={opt.id}
                                                onClick={() => handleSelectOption(q.id, opt.id)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '12px',
                                                    padding: '12px 16px',
                                                    borderRadius: '8px',
                                                    border: `1.5px solid ${borderColor}`,
                                                    background: bgColor,
                                                    cursor: result ? 'default' : 'pointer',
                                                    userSelect: 'none',
                                                    transition: 'all 0.15s ease'
                                                }}
                                            >
                                                <input
                                                    type="radio"
                                                    name={`question_${q.id}`}
                                                    checked={isSelected}
                                                    onChange={() => {}}
                                                    disabled={!!result}
                                                    style={{ accentColor: '#2563eb' }}
                                                />
                                                <span style={{ fontSize: '0.9rem', color: '#1e293b' }}>
                                                    {opt.option_text}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>

                                {/* Explanation Banner after submission */}
                                {questionResult?.explanation && (
                                    <div style={{ marginTop: '12px', padding: '10px 14px', background: '#f8fafc', borderRadius: '6px', borderLeft: '3px solid #2563eb', fontSize: '0.82rem', color: '#475569' }}>
                                        <strong style={{ color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                                            <FiHelpCircle size={13} /> Explanation:
                                        </strong>
                                        {questionResult.explanation}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {!result && (
                    <div style={{ marginTop: '24px', textAlign: 'right' }}>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="btn-primary"
                            style={{ padding: '10px 28px', fontSize: '0.92rem' }}
                        >
                            {submitting ? 'Grading Assessment...' : 'Submit Answers'}
                        </button>
                    </div>
                )}
            </form>
        </div>
    );
};

export default LessonQuiz;
