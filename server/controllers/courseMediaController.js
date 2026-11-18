const pool = require('../config/db');
const path = require('path');
const fs = require('fs');

const materialsUploadDir = path.resolve(__dirname, '..', 'uploads', 'materials');

const getMaterials = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user.id;

        // Check enrollment or role
        if (req.user.role !== 'admin') {
            const [enrollment] = await pool.execute(
                "SELECT status FROM enrollments WHERE user_id = ? AND course_id = ? AND status = 'approved'",
                [userId, courseId]
            );
            const [course] = await pool.execute(
                'SELECT instructor_id FROM courses WHERE id = ?',
                [courseId]
            );

            const isInstructor = course.length > 0 && course[0].instructor_id === userId;
            if (enrollment.length === 0 && !isInstructor) {
                return res.status(403).json({ message: 'Must be enrolled in the course to view materials' });
            }
        }

        const [rows] = await pool.execute(
            'SELECT * FROM course_materials WHERE course_id = ? ORDER BY created_at DESC',
            [courseId]
        );
        res.json(rows);
    } catch (error) {
        console.error('getMaterials error:', error);
        res.status(500).json({ message: 'Failed to fetch materials' });
    }
};

const uploadMaterial = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { type, title, content } = req.body;

        if (!type || !title) {
            return res.status(400).json({ message: 'Type and title are required' });
        }

        const validTypes = ['pdf', 'video', 'image', 'notice', 'message'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({ message: 'Invalid material type' });
        }

        // Instructor ownership check
        if (req.user.role === 'instructor') {
            const [course] = await pool.execute('SELECT instructor_id FROM courses WHERE id = ?', [courseId]);
            if (course.length === 0 || course[0].instructor_id !== req.user.id) {
                return res.status(403).json({ message: 'You can only upload materials for your own courses' });
            }
        }

        const filePath = req.file ? `/uploads/materials/${req.file.filename}` : null;

        if (['pdf', 'video', 'image'].includes(type) && !filePath) {
            return res.status(400).json({ message: 'File is required for this type' });
        }

        if (['notice', 'message'].includes(type) && !content) {
            return res.status(400).json({ message: 'Content is required for notice/message' });
        }

        await pool.execute(
            'INSERT INTO course_materials (course_id, type, title, file_path, content) VALUES (?, ?, ?, ?, ?)',
            [courseId, type, title, filePath, content || null]
        );

        res.status(201).json({ message: 'Material uploaded successfully' });
    } catch (error) {
        console.error('uploadMaterial error:', error);
        res.status(500).json({ message: 'Failed to upload material' });
    }
};

const deleteMaterial = async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await pool.execute('SELECT * FROM course_materials WHERE id = ?', [id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Material not found' });

        const material = rows[0];

        // Instructor ownership check
        if (req.user.role === 'instructor') {
            const [course] = await pool.execute('SELECT instructor_id FROM courses WHERE id = ?', [material.course_id]);
            if (course.length === 0 || course[0].instructor_id !== req.user.id) {
                return res.status(403).json({ message: 'You can only delete materials from your own courses' });
            }
        }

        const filePath = material.file_path;
        if (filePath) {
            const absPath = path.resolve(__dirname, '..', filePath.replace(/^\//, ''));
            // Path traversal safety guard
            if (absPath.startsWith(materialsUploadDir) && fs.existsSync(absPath)) {
                fs.unlinkSync(absPath);
            }
        }

        await pool.execute('DELETE FROM course_materials WHERE id = ?', [id]);
        res.json({ message: 'Material deleted successfully' });
    } catch (error) {
        console.error('deleteMaterial error:', error);
        res.status(500).json({ message: 'Failed to delete material' });
    }
};

const downloadMaterial = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.execute('SELECT * FROM course_materials WHERE id = ?', [id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Material not found' });

        const material = rows[0];

        // Verify access
        if (req.user.role !== 'admin') {
            const [enrollment] = await pool.execute(
                "SELECT status FROM enrollments WHERE user_id = ? AND course_id = ? AND status = 'approved'",
                [req.user.id, material.course_id]
            );
            const [course] = await pool.execute('SELECT instructor_id FROM courses WHERE id = ?', [material.course_id]);
            const isInstructor = course.length > 0 && course[0].instructor_id === req.user.id;

            if (enrollment.length === 0 && !isInstructor) {
                return res.status(403).json({ message: 'Access denied: You must be enrolled to download this material' });
            }
        }

        if (!material.file_path) {
            return res.status(404).json({ message: 'No file attached to this material' });
        }

        const absPath = path.resolve(__dirname, '..', material.file_path.replace(/^\//, ''));
        if (!absPath.startsWith(materialsUploadDir) || !fs.existsSync(absPath)) {
            return res.status(404).json({ message: 'File not found on server' });
        }

        res.download(absPath, `${material.title}${path.extname(absPath)}`);
    } catch (error) {
        console.error('downloadMaterial error:', error);
        res.status(500).json({ message: 'Failed to download file' });
    }
};

module.exports = { getMaterials, uploadMaterial, deleteMaterial, downloadMaterial };
