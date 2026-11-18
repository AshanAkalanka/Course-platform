const pool = require('../config/db');

// GET /api/notes/:courseId/:lessonId
const getNote = async (req, res) => {
    try {
        const userId = req.user.id;
        const { courseId, lessonId } = req.params;

        const [rows] = await pool.execute(
            'SELECT note, updated_at FROM user_notes WHERE user_id = ? AND course_id = ? AND lesson_id = ?',
            [userId, courseId, lessonId]
        );

        if (rows.length === 0) {
            return res.json({ note: '' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('getNote error:', error);
        res.status(500).json({ message: 'Failed to fetch note' });
    }
};

// PUT /api/notes/:courseId/:lessonId
const saveNote = async (req, res) => {
    try {
        const userId = req.user.id;
        const { courseId, lessonId } = req.params;
        const { note = '' } = req.body;

        await pool.execute(
            `INSERT INTO user_notes (user_id, course_id, lesson_id, note)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE note = VALUES(note), updated_at = NOW()`,
            [userId, courseId, lessonId, note]
        );

        res.json({ message: 'Note saved successfully', note });
    } catch (error) {
        console.error('saveNote error:', error);
        res.status(500).json({ message: 'Failed to save note' });
    }
};

module.exports = { getNote, saveNote };
