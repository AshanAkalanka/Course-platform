const pool = require('../config/db');
const { mergeWithDefaultCategories } = require('../config/defaultCategories');
const fs = require('fs');
const path = require('path');

const getCourses = async (req, res) => {
    try {
        const { search = '', category = '', level = '' } = req.query;

        let query = `
            SELECT c.*,
                   COALESCE(u.name, c.instructor) AS instructor,
                   u.headline AS instructor_headline,
                   u.bio AS instructor_bio,
                   u.profile_image AS instructor_profile_image,
                   (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) AS lesson_count,
                   (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id AND status = 'approved') AS student_count,
                   COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews WHERE course_id = c.id), 5.0) AS average_rating,
                   (SELECT COUNT(*) FROM reviews WHERE course_id = c.id) AS review_count
            FROM courses c
            LEFT JOIN users u ON u.id = c.instructor_id
            WHERE 1=1
        `;
        const values = [];

        if (search) {
            query += ' AND (c.title LIKE ? OR c.description LIKE ?)';
            values.push(`%${search}%`, `%${search}%`);
        }

        if (category) {
            query += ' AND c.category = ?';
            values.push(category);
        }

        if (level) {
            query += ' AND c.level = ?';
            values.push(level);
        }

        query += ' ORDER BY c.created_at DESC';

        const [rows] = await pool.execute(query, values);
        res.json(rows);
    } catch (error) {
        console.error('getCourses error:', error);
        res.status(500).json({ message: 'Failed to fetch courses' });
    }
};

const getCourseById = async (req, res) => {
    try {
        const [courseRows] = await pool.execute(`
            SELECT c.*,
                   COALESCE(u.name, c.instructor) AS instructor,
                   u.headline AS instructor_headline,
                   u.bio AS instructor_bio,
                   u.profile_image AS instructor_profile_image,
                   (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id AND status = 'approved') AS student_count,
                   COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews WHERE course_id = c.id), 5.0) AS average_rating,
                   (SELECT COUNT(*) FROM reviews WHERE course_id = c.id) AS review_count
            FROM courses c
            LEFT JOIN users u ON u.id = c.instructor_id
            WHERE c.id = ?
        `, [req.params.id]);

        if (courseRows.length === 0) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const [lessonRows] = await pool.execute(
            'SELECT * FROM lessons WHERE course_id = ? ORDER BY lesson_order ASC',
            [req.params.id]
        );

        res.json({
            ...courseRows[0],
            lessons: lessonRows
        });
    } catch (error) {
        console.error('getCourseById error:', error);
        res.status(500).json({ message: 'Failed to fetch course' });
    }
};

const getCourseCategories = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT name FROM categories
             UNION
             SELECT DISTINCT category AS name FROM courses WHERE category IS NOT NULL AND category <> ''
             ORDER BY name ASC`
        );

        res.json(mergeWithDefaultCategories(rows.map((row) => row.name)));
    } catch (error) {
        console.error('getCourseCategories error:', error);
        res.status(500).json({ message: 'Failed to fetch categories' });
    }
};

const createCourse = async (req, res) => {
    try {
        const { title, description, category, level, instructor, instructor_id, duration, certificate_badge, price = 0.00, discount_price = null, status = 'published' } = req.body;
        const thumbnail = req.file ? `/uploads/${req.file.filename}` : null;

        if (!title || !description) {
            return res.status(400).json({ message: 'Title and description are required' });
        }

        const effectiveInstructorId = req.user.role === 'instructor' 
            ? req.user.id 
            : (instructor_id ? Number(instructor_id) : null);

        const effectiveInstructorName = req.user.role === 'instructor'
            ? req.user.name
            : (instructor || null);

        const [result] = await pool.execute(
            `INSERT INTO courses (title, description, thumbnail, category, level, instructor, instructor_id, duration, certificate_badge, price, discount_price, status, created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                title,
                description,
                thumbnail,
                category || null,
                level || null,
                effectiveInstructorName,
                effectiveInstructorId,
                duration || null,
                certificate_badge || null,
                Number(price) || 0.00,
                discount_price ? Number(discount_price) : null,
                status || 'published',
                req.user.id
            ]
        );

        res.status(201).json({
            message: 'Course created successfully',
            courseId: result.insertId
        });
    } catch (error) {
        console.error('createCourse error:', error);
        res.status(500).json({ message: 'Failed to create course' });
    }
};

const updateCourse = async (req, res) => {
    try {
        const { title, description, category, level, instructor, instructor_id, duration, certificate_badge, price, discount_price, status } = req.body;

        const [existingRows] = await pool.execute('SELECT * FROM courses WHERE id = ?', [req.params.id]);
        if (existingRows.length === 0) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const existing = existingRows[0];

        // Authorization: instructors can only edit their own courses
        if (req.user.role === 'instructor' && existing.instructor_id !== req.user.id) {
            return res.status(403).json({ message: 'Access denied: You can only edit your own courses' });
        }

        const thumbnail = req.file ? `/uploads/${req.file.filename}` : existing.thumbnail;

        await pool.execute(
            `UPDATE courses
             SET title = ?, description = ?, thumbnail = ?, category = ?, level = ?, instructor = ?, instructor_id = ?, duration = ?, certificate_badge = ?, price = ?, discount_price = ?, status = ?
             WHERE id = ?`,
            [
                title || existing.title,
                description || existing.description,
                thumbnail,
                category !== undefined ? (category || null) : existing.category,
                level !== undefined ? (level || null) : existing.level,
                instructor !== undefined ? (instructor || null) : existing.instructor,
                instructor_id !== undefined ? (instructor_id ? Number(instructor_id) : null) : existing.instructor_id,
                duration !== undefined ? (duration || null) : existing.duration,
                certificate_badge !== undefined ? (certificate_badge || null) : existing.certificate_badge,
                price !== undefined ? Number(price) : existing.price,
                discount_price !== undefined ? (discount_price ? Number(discount_price) : null) : existing.discount_price,
                status !== undefined ? status : (existing.status || 'published'),
                req.params.id
            ]
        );

        res.json({ message: 'Course updated successfully' });
    } catch (error) {
        console.error('updateCourse error:', error);
        res.status(500).json({ message: 'Failed to update course' });
    }
};

const deleteCourse = async (req, res) => {
    try {
        const [courseRows] = await pool.execute('SELECT * FROM courses WHERE id = ?', [req.params.id]);
        if (courseRows.length === 0) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const course = courseRows[0];

        // Authorization: instructors can only delete their own courses
        if (req.user.role === 'instructor' && course.instructor_id !== req.user.id) {
            return res.status(403).json({ message: 'Access denied: You can only delete your own courses' });
        }

        // Delete associated materials files
        try {
            const [materials] = await pool.execute('SELECT file_path FROM course_materials WHERE course_id = ?', [req.params.id]);
            for (const mat of materials) {
                if (mat.file_path) {
                    const absPath = path.resolve(__dirname, '..', mat.file_path.replace(/^\//, ''));
                    if (fs.existsSync(absPath)) fs.unlinkSync(absPath);
                }
            }
        } catch (_) {}

        // Delete course thumbnail if exists
        try {
            if (course.thumbnail) {
                const thumbPath = path.resolve(__dirname, '..', course.thumbnail.replace(/^\//, ''));
                if (fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath);
            }
        } catch (_) {}

        await pool.execute('DELETE FROM courses WHERE id = ?', [req.params.id]);
        res.json({ message: 'Course deleted successfully' });
    } catch (error) {
        console.error('deleteCourse error:', error);
        res.status(500).json({ message: 'Failed to delete course' });
    }
};

module.exports = {
    getCourses,
    getCourseById,
    getCourseCategories,
    createCourse,
    updateCourse,
    deleteCourse
};
