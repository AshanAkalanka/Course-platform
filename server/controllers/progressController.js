const pool = require('../config/db');

const markLessonComplete = async (req, res) => {
    try {
        const userId = req.user.id;
        const { course_id, lesson_id } = req.body;

        if (!course_id || !lesson_id) {
            return res.status(400).json({ message: 'Course ID and Lesson ID are required' });
        }

        // Verify student is enrolled and approved (admins and course instructors bypass)
        if (req.user.role !== 'admin') {
            const [enrollment] = await pool.execute(
                "SELECT status FROM enrollments WHERE user_id = ? AND course_id = ?",
                [userId, course_id]
            );
            if (enrollment.length === 0 || enrollment[0].status !== 'approved') {
                return res.status(403).json({ message: 'Enrollment must be approved to mark progress' });
            }
        }

        await pool.execute(
            `INSERT INTO lesson_progress (user_id, course_id, lesson_id, completed, completed_at)
             VALUES (?, ?, ?, 1, NOW())
             ON DUPLICATE KEY UPDATE completed = 1, completed_at = NOW()`,
            [userId, course_id, lesson_id]
        );

        res.json({ message: 'Lesson marked as completed' });
    } catch (error) {
        console.error('markLessonComplete error:', error);
        res.status(500).json({ message: 'Failed to update lesson progress' });
    }
};

const getCourseProgress = async (req, res) => {
    try {
        const userId = req.user.id;
        const courseId = req.params.courseId;

        // Check enrollment if student
        if (req.user.role !== 'admin') {
            const [enrollment] = await pool.execute(
                "SELECT status FROM enrollments WHERE user_id = ? AND course_id = ?",
                [userId, courseId]
            );
            if (enrollment.length === 0 || enrollment[0].status !== 'approved') {
                return res.status(403).json({
                    message: 'Approved enrollment required to access lessons',
                    enrollmentStatus: enrollment[0]?.status || 'none'
                });
            }
        }

        const [lessons] = await pool.execute(
            'SELECT id FROM lessons WHERE course_id = ?',
            [courseId]
        );

        const totalLessons = lessons.length;

        const [progressRows] = await pool.execute(
            `SELECT lesson_id
             FROM lesson_progress
             WHERE user_id = ? AND course_id = ? AND completed = 1`,
            [userId, courseId]
        );

        const completedLessons = progressRows.length;
        const completedLessonIds = progressRows.map((row) => row.lesson_id);
        const percentage = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);

        res.json({
            totalLessons,
            completedLessons,
            completedLessonIds,
            percentage
        });
    } catch (error) {
        console.error('getCourseProgress error:', error);
        res.status(500).json({ message: 'Failed to fetch progress' });
    }
};

// Optimized single SQL query - solves N+1 problem completely
const getMyCoursesProgress = async (req, res) => {
    try {
        const userId = req.user.id;

        const [courses] = await pool.execute(
            `SELECT 
                c.id, c.title, c.thumbnail, c.category, c.level,
                COUNT(DISTINCT l.id) AS totalLessons,
                COUNT(DISTINCT lp.lesson_id) AS completedLessons,
                ROUND(COALESCE(COUNT(DISTINCT lp.lesson_id) * 100.0 / NULLIF(COUNT(DISTINCT l.id), 0), 0)) AS percentage
             FROM enrollments e
             JOIN courses c ON e.course_id = c.id
             LEFT JOIN lessons l ON l.course_id = c.id
             LEFT JOIN lesson_progress lp ON lp.course_id = c.id AND lp.user_id = e.user_id AND lp.completed = 1
             WHERE e.user_id = ? AND e.status = 'approved'
             GROUP BY c.id, c.title, c.thumbnail, c.category, c.level`,
            [userId]
        );

        res.json(courses.map(c => ({
            ...c,
            totalLessons: Number(c.totalLessons),
            completedLessons: Number(c.completedLessons),
            percentage: Number(c.percentage)
        })));
    } catch (error) {
        console.error('getMyCoursesProgress error:', error);
        res.status(500).json({ message: 'Failed to fetch course progress list' });
    }
};

const getCourseCertificate = async (req, res) => {
    try {
        const userId = req.user.id;
        const courseId = req.params.courseId;

        const [userRows] = await pool.execute('SELECT id, name, email FROM users WHERE id = ?', [userId]);
        const [courseRows] = await pool.execute('SELECT id, title, category FROM courses WHERE id = ?', [courseId]);

        if (userRows.length === 0 || courseRows.length === 0) {
            return res.status(404).json({ message: 'User or Course not found' });
        }

        const [lessons] = await pool.execute('SELECT id FROM lessons WHERE course_id = ?', [courseId]);
        const [progressRows] = await pool.execute(
            'SELECT lesson_id, completed_at FROM lesson_progress WHERE user_id = ? AND course_id = ? AND completed = 1',
            [userId, courseId]
        );

        if (lessons.length === 0 || progressRows.length < lessons.length) {
            return res.status(400).json({ message: 'Course must be 100% completed to receive a certificate' });
        }

        // Get latest completion date
        const latestDate = progressRows.reduce((latest, row) => {
            const rowDate = new Date(row.completed_at || Date.now());
            return rowDate > latest ? rowDate : latest;
        }, new Date(0));

        const certificateId = `EDF-${String(courseId).padStart(3, '0')}-${String(userId).padStart(4, '0')}-${new Date(latestDate).getFullYear()}`;

        res.json({
            certificateId,
            studentName: userRows[0].name,
            studentEmail: userRows[0].email,
            courseTitle: courseRows[0].title,
            courseCategory: courseRows[0].category,
            completionDate: latestDate,
            totalLessons: lessons.length
        });
    } catch (error) {
        console.error('getCourseCertificate error:', error);
        res.status(500).json({ message: 'Failed to generate certificate' });
    }
};

// Public certificate verification endpoint (No auth required)
const verifyCertificate = async (req, res) => {
    try {
        const { certificateId } = req.params;
        // Expected format: EDF-XXX-YYYY-ZZZZ
        const parts = certificateId.split('-');
        if (parts.length < 4 || parts[0] !== 'EDF') {
            return res.status(400).json({ valid: false, message: 'Invalid certificate identifier format' });
        }

        const courseId = parseInt(parts[1], 10);
        const userId = parseInt(parts[2], 10);

        if (isNaN(courseId) || isNaN(userId)) {
            return res.status(400).json({ valid: false, message: 'Invalid certificate parameters' });
        }

        const [userRows] = await pool.execute('SELECT id, name FROM users WHERE id = ?', [userId]);
        const [courseRows] = await pool.execute('SELECT id, title, category FROM courses WHERE id = ?', [courseId]);

        if (userRows.length === 0 || courseRows.length === 0) {
            return res.status(404).json({ valid: false, message: 'Certificate record not found' });
        }

        const [lessons] = await pool.execute('SELECT id FROM lessons WHERE course_id = ?', [courseId]);
        const [progressRows] = await pool.execute(
            'SELECT completed_at FROM lesson_progress WHERE user_id = ? AND course_id = ? AND completed = 1',
            [userId, courseId]
        );

        if (lessons.length === 0 || progressRows.length < lessons.length) {
            return res.status(400).json({ valid: false, message: 'Course completion requirements not satisfied' });
        }

        const latestDate = progressRows.reduce((latest, row) => {
            const rowDate = new Date(row.completed_at || Date.now());
            return rowDate > latest ? rowDate : latest;
        }, new Date(0));

        res.json({
            valid: true,
            certificateId,
            studentName: userRows[0].name,
            courseTitle: courseRows[0].title,
            courseCategory: courseRows[0].category,
            issuedDate: latestDate,
            verificationUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify/${certificateId}`
        });
    } catch (error) {
        console.error('verifyCertificate error:', error);
        res.status(500).json({ valid: false, message: 'Certificate verification failed' });
    }
};

module.exports = {
    markLessonComplete,
    getCourseProgress,
    getMyCoursesProgress,
    getCourseCertificate,
    verifyCertificate
};
