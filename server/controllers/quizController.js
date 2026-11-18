const pool = require('../config/db');

// GET /api/quizzes/course/:courseId
const getCourseQuizzes = async (req, res) => {
    try {
        const { courseId } = req.params;
        const [quizzes] = await pool.execute(
            `SELECT q.*, 
                    (SELECT COUNT(*) FROM quiz_questions WHERE quiz_id = q.id) AS total_questions,
                    (SELECT MAX(score) FROM quiz_attempts WHERE quiz_id = q.id AND user_id = ?) AS user_best_score,
                    (SELECT passed FROM quiz_attempts WHERE quiz_id = q.id AND user_id = ? ORDER BY id DESC LIMIT 1) AS user_last_passed
             FROM quizzes q
             WHERE q.course_id = ?
             ORDER BY q.id ASC`,
            [req.user ? req.user.id : 0, req.user ? req.user.id : 0, courseId]
        );
        res.json(quizzes);
    } catch (error) {
        console.error('getCourseQuizzes error:', error);
        res.status(500).json({ message: 'Failed to fetch course quizzes' });
    }
};

// GET /api/quizzes/:id (Protected - Enrolled students & instructors)
const getQuizById = async (req, res) => {
    try {
        const { id } = req.params;
        const [quizRows] = await pool.execute('SELECT * FROM quizzes WHERE id = ?', [id]);
        if (quizRows.length === 0) return res.status(404).json({ message: 'Quiz not found' });

        const quiz = quizRows[0];

        // Fetch questions
        const [questions] = await pool.execute(
            'SELECT id, quiz_id, question_text, question_order, points FROM quiz_questions WHERE quiz_id = ? ORDER BY question_order ASC',
            [id]
        );

        // Fetch options without is_correct (security: prevents inspecting DOM/network to cheat!)
        const questionsWithOptions = await Promise.all(
            questions.map(async (q) => {
                const [options] = await pool.execute(
                    'SELECT id, question_id, option_text FROM quiz_options WHERE question_id = ?',
                    [q.id]
                );
                return { ...q, options };
            })
        );

        res.json({
            ...quiz,
            questions: questionsWithOptions
        });
    } catch (error) {
        console.error('getQuizById error:', error);
        res.status(500).json({ message: 'Failed to fetch quiz details' });
    }
};

// POST /api/quizzes/:id/submit
const submitQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const { answers = {} } = req.body; // { [questionId]: optionId }

        const [quizRows] = await pool.execute('SELECT * FROM quizzes WHERE id = ?', [id]);
        if (quizRows.length === 0) return res.status(404).json({ message: 'Quiz not found' });
        const quiz = quizRows[0];

        // Fetch questions with correct answers
        const [questions] = await pool.execute(
            'SELECT id, question_text, explanation, points FROM quiz_questions WHERE quiz_id = ?',
            [id]
        );

        if (questions.length === 0) {
            return res.status(400).json({ message: 'This quiz has no questions yet' });
        }

        let totalPoints = 0;
        let earnedPoints = 0;
        const questionResults = [];

        for (const q of questions) {
            totalPoints += q.points;
            const [correctOptionRows] = await pool.execute(
                'SELECT id, option_text FROM quiz_options WHERE question_id = ? AND is_correct = 1',
                [q.id]
            );
            const correctOptionId = correctOptionRows[0]?.id;
            const userSelectedOptionId = answers[q.id];
            const isCorrect = userSelectedOptionId && Number(userSelectedOptionId) === Number(correctOptionId);

            if (isCorrect) {
                earnedPoints += q.points;
            }

            questionResults.push({
                questionId: q.id,
                questionText: q.question_text,
                selectedOptionId: userSelectedOptionId || null,
                correctOptionId: correctOptionId || null,
                isCorrect: !!isCorrect,
                explanation: q.explanation || null
            });
        }

        const percentage = Math.round((earnedPoints / (totalPoints || 1)) * 100);
        const passed = percentage >= (quiz.passing_score_percentage || 75);

        // Record attempt in database
        const [attemptResult] = await pool.execute(
            `INSERT INTO quiz_attempts (user_id, quiz_id, score, total_points, percentage, passed)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [userId, id, earnedPoints, totalPoints, percentage, passed ? 1 : 0]
        );

        res.json({
            attemptId: attemptResult.insertId,
            score: earnedPoints,
            totalPoints,
            percentage,
            passed,
            passingPercentage: quiz.passing_score_percentage,
            results: questionResults
        });
    } catch (error) {
        console.error('submitQuiz error:', error);
        res.status(500).json({ message: 'Failed to submit quiz' });
    }
};

// GET /api/quizzes/:id/my-attempts
const getMyAttempts = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.execute(
            'SELECT * FROM quiz_attempts WHERE quiz_id = ? AND user_id = ? ORDER BY submitted_at DESC',
            [id, req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error('getMyAttempts error:', error);
        res.status(500).json({ message: 'Failed to fetch attempts' });
    }
};

// POST /api/quizzes (Admin & Instructor)
const createQuiz = async (req, res) => {
    try {
        const { course_id, lesson_id, title, description, passing_score_percentage = 75, time_limit_minutes = 15, questions = [] } = req.body;

        if (!course_id || !title) {
            return res.status(400).json({ message: 'Course ID and title are required' });
        }

        const [result] = await pool.execute(
            `INSERT INTO quizzes (course_id, lesson_id, title, description, passing_score_percentage, time_limit_minutes)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [course_id, lesson_id || null, title, description || null, passing_score_percentage, time_limit_minutes]
        );

        const quizId = result.insertId;

        // Insert questions and options
        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            const [qResult] = await pool.execute(
                `INSERT INTO quiz_questions (quiz_id, question_text, explanation, question_order, points)
                 VALUES (?, ?, ?, ?, ?)`,
                [quizId, q.question_text, q.explanation || null, i + 1, q.points || 10]
            );
            const questionId = qResult.insertId;

            if (q.options && q.options.length) {
                for (const opt of q.options) {
                    await pool.execute(
                        'INSERT INTO quiz_options (question_id, option_text, is_correct) VALUES (?, ?, ?)',
                        [questionId, opt.option_text, opt.is_correct ? 1 : 0]
                    );
                }
            }
        }

        res.status(201).json({ message: 'Quiz created successfully', quizId });
    } catch (error) {
        console.error('createQuiz error:', error);
        res.status(500).json({ message: 'Failed to create quiz' });
    }
};

module.exports = {
    getCourseQuizzes,
    getQuizById,
    submitQuiz,
    getMyAttempts,
    createQuiz
};
