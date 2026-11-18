const pool = require('../config/db');

const addLesson = async (req, res) => {
    try {
        const { course_id, title, video_url, content, lesson_order } = req.body;

        if (!course_id || !title) {
            return res.status(400).json({ message: 'Course ID and lesson title are required' });
        }

        // Check ownership if instructor
        if (req.user.role === 'instructor') {
            const [course] = await pool.execute('SELECT instructor_id FROM courses WHERE id = ?', [course_id]);
            if (course.length === 0 || course[0].instructor_id !== req.user.id) {
                return res.status(403).json({ message: 'Access denied: You can only add lessons to your own courses' });
            }
        }

        const [result] = await pool.execute(
            `INSERT INTO lessons (course_id, title, video_url, content, lesson_order)
             VALUES (?, ?, ?, ?, ?)`,
            [course_id, title, video_url || null, content || null, lesson_order || 1]
        );

        res.status(201).json({
            message: 'Lesson added successfully',
            lessonId: result.insertId
        });
    } catch (error) {
        console.error('addLesson error:', error);
        res.status(500).json({ message: 'Failed to add lesson' });
    }
};

const updateLesson = async (req, res) => {
    try {
        const { title, video_url, content, lesson_order } = req.body;
        const lessonId = req.params.id;

        const [lessonRows] = await pool.execute('SELECT course_id FROM lessons WHERE id = ?', [lessonId]);
        if (lessonRows.length === 0) {
            return res.status(404).json({ message: 'Lesson not found' });
        }

        // Check ownership if instructor
        if (req.user.role === 'instructor') {
            const [course] = await pool.execute('SELECT instructor_id FROM courses WHERE id = ?', [lessonRows[0].course_id]);
            if (course.length === 0 || course[0].instructor_id !== req.user.id) {
                return res.status(403).json({ message: 'Access denied: You can only edit lessons for your own courses' });
            }
        }

        await pool.execute(
            `UPDATE lessons
             SET title = ?, video_url = ?, content = ?, lesson_order = ?
             WHERE id = ?`,
            [title, video_url, content, lesson_order, lessonId]
        );

        res.json({ message: 'Lesson updated successfully' });
    } catch (error) {
        console.error('updateLesson error:', error);
        res.status(500).json({ message: 'Failed to update lesson' });
    }
};

const deleteLesson = async (req, res) => {
    try {
        const lessonId = req.params.id;

        const [lessonRows] = await pool.execute('SELECT course_id FROM lessons WHERE id = ?', [lessonId]);
        if (lessonRows.length === 0) {
            return res.status(404).json({ message: 'Lesson not found' });
        }

        // Check ownership if instructor
        if (req.user.role === 'instructor') {
            const [course] = await pool.execute('SELECT instructor_id FROM courses WHERE id = ?', [lessonRows[0].course_id]);
            if (course.length === 0 || course[0].instructor_id !== req.user.id) {
                return res.status(403).json({ message: 'Access denied: You can only delete lessons from your own courses' });
            }
        }

        await pool.execute('DELETE FROM lessons WHERE id = ?', [lessonId]);
        res.json({ message: 'Lesson deleted successfully' });
    } catch (error) {
        console.error('deleteLesson error:', error);
        res.status(500).json({ message: 'Failed to delete lesson' });
    }
};

module.exports = { addLesson, updateLesson, deleteLesson };
