const pool = require('../config/db');

// GET /api/qa/lesson/:lessonId
const getLessonQuestions = async (req, res) => {
    try {
        const { lessonId } = req.params;

        const [questions] = await pool.execute(
            `SELECT q.*, u.name AS user_name, u.profile_image AS user_avatar, u.role AS user_role,
                    (SELECT COUNT(*) FROM lesson_answers WHERE question_id = q.id) AS answer_count
             FROM lesson_questions q
             JOIN users u ON q.user_id = u.id
             WHERE q.lesson_id = ?
             ORDER BY q.upvotes DESC, q.created_at DESC`,
            [lessonId]
        );

        // Fetch answers for each question
        const questionsWithAnswers = await Promise.all(
            questions.map(async (q) => {
                const [answers] = await pool.execute(
                    `SELECT a.*, u.name AS user_name, u.profile_image AS user_avatar, u.role AS user_role
                     FROM lesson_answers a
                     JOIN users u ON a.user_id = u.id
                     WHERE a.question_id = ?
                     ORDER BY a.is_instructor_answer DESC, a.created_at ASC`,
                    [q.id]
                );
                return { ...q, answers };
            })
        );

        res.json(questionsWithAnswers);
    } catch (error) {
        console.error('getLessonQuestions error:', error);
        res.status(500).json({ message: 'Failed to fetch discussion questions' });
    }
};

// POST /api/qa/lesson/:lessonId/questions
const askQuestion = async (req, res) => {
    try {
        const { lessonId } = req.params;
        const userId = req.user.id;
        const { course_id, title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: 'Title and question details are required' });
        }

        const [result] = await pool.execute(
            `INSERT INTO lesson_questions (course_id, lesson_id, user_id, title, content)
             VALUES (?, ?, ?, ?, ?)`,
            [course_id, lessonId, userId, title.trim(), content.trim()]
        );

        res.status(201).json({
            message: 'Question posted to lesson forum',
            questionId: result.insertId
        });
    } catch (error) {
        console.error('askQuestion error:', error);
        res.status(500).json({ message: 'Failed to post question' });
    }
};

// POST /api/qa/questions/:questionId/answers
const answerQuestion = async (req, res) => {
    try {
        const { questionId } = req.params;
        const userId = req.user.id;
        const { answer_text } = req.body;

        if (!answer_text || !answer_text.trim()) {
            return res.status(400).json({ message: 'Answer text is required' });
        }

        const isInstructor = req.user.role === 'admin' || req.user.role === 'instructor';

        const [result] = await pool.execute(
            `INSERT INTO lesson_answers (question_id, user_id, answer_text, is_instructor_answer)
             VALUES (?, ?, ?, ?)`,
            [questionId, userId, answer_text.trim(), isInstructor ? 1 : 0]
        );

        res.status(201).json({
            message: 'Answer posted successfully',
            answerId: result.insertId
        });
    } catch (error) {
        console.error('answerQuestion error:', error);
        res.status(500).json({ message: 'Failed to post answer' });
    }
};

// POST /api/qa/questions/:questionId/upvote
const upvoteQuestion = async (req, res) => {
    try {
        const { questionId } = req.params;
        await pool.execute(
            'UPDATE lesson_questions SET upvotes = upvotes + 1 WHERE id = ?',
            [questionId]
        );
        res.json({ message: 'Question upvoted' });
    } catch (error) {
        console.error('upvoteQuestion error:', error);
        res.status(500).json({ message: 'Failed to upvote' });
    }
};

// PUT /api/qa/questions/:questionId/resolve
const toggleResolveQuestion = async (req, res) => {
    try {
        const { questionId } = req.params;
        await pool.execute(
            'UPDATE lesson_questions SET is_resolved = NOT is_resolved WHERE id = ?',
            [questionId]
        );
        res.json({ message: 'Question status updated' });
    } catch (error) {
        console.error('toggleResolveQuestion error:', error);
        res.status(500).json({ message: 'Failed to update status' });
    }
};

module.exports = {
    getLessonQuestions,
    askQuestion,
    answerQuestion,
    upvoteQuestion,
    toggleResolveQuestion
};
