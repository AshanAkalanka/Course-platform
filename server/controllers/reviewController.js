const pool = require('../config/db');

// GET /api/reviews/course/:courseId
const getCourseReviews = async (req, res) => {
    try {
        const { courseId } = req.params;

        const [reviews] = await pool.execute(`
            SELECT r.id, r.course_id, r.user_id, r.rating, r.comment, r.created_at,
                   u.name AS user_name, u.profile_image AS user_avatar, u.role AS user_role
            FROM reviews r
            JOIN users u ON r.user_id = u.id
            WHERE r.course_id = ?
            ORDER BY r.created_at DESC
        `, [courseId]);

        // Aggregate statistics
        const total = reviews.length;
        const avg = total > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1) : '5.0';

        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        reviews.forEach(r => {
            if (distribution[r.rating] !== undefined) {
                distribution[r.rating]++;
            }
        });

        res.json({
            averageRating: Number(avg),
            totalReviews: total,
            distribution,
            reviews
        });
    } catch (error) {
        console.error('getCourseReviews error:', error);
        res.status(500).json({ message: 'Failed to fetch reviews' });
    }
};

// POST /api/reviews/course/:courseId (Authenticated & Enrolled)
const submitReview = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user.id;
        const { rating, comment = '' } = req.body;

        const numericRating = Number(rating);
        if (!numericRating || numericRating < 1 || numericRating > 5) {
            return res.status(400).json({ message: 'Please provide a valid rating between 1 and 5 stars' });
        }

        // Verify course exists
        const [courseRows] = await pool.execute('SELECT id FROM courses WHERE id = ?', [courseId]);
        if (courseRows.length === 0) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Verify student has approved enrollment (admin bypasses)
        if (req.user.role !== 'admin') {
            const [enrollment] = await pool.execute(
                "SELECT status FROM enrollments WHERE user_id = ? AND course_id = ? AND status = 'approved'",
                [userId, courseId]
            );
            if (enrollment.length === 0) {
                return res.status(403).json({ message: 'You must be enrolled and approved in this course to leave a review.' });
            }
        }

        // Insert or update existing user review for this course
        await pool.execute(`
            INSERT INTO reviews (course_id, user_id, rating, comment)
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment), updated_at = NOW()
        `, [courseId, userId, numericRating, comment.trim()]);

        // Fetch user info for response
        const [userRows] = await pool.execute('SELECT name, profile_image FROM users WHERE id = ?', [userId]);

        res.status(201).json({
            message: 'Your review has been submitted successfully!',
            review: {
                course_id: Number(courseId),
                user_id: userId,
                user_name: userRows[0]?.name || 'Student',
                user_avatar: userRows[0]?.profile_image || null,
                rating: numericRating,
                comment: comment.trim(),
                created_at: new Date()
            }
        });
    } catch (error) {
        console.error('submitReview error:', error);
        res.status(500).json({ message: 'Failed to submit review' });
    }
};

// DELETE /api/reviews/:id (Author or Admin)
const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        const [existing] = await pool.execute('SELECT * FROM reviews WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Review not found' });
        }

        if (existing[0].user_id !== userId && userRole !== 'admin') {
            return res.status(403).json({ message: 'You are not authorized to delete this review' });
        }

        await pool.execute('DELETE FROM reviews WHERE id = ?', [id]);
        res.json({ message: 'Review deleted successfully' });
    } catch (error) {
        console.error('deleteReview error:', error);
        res.status(500).json({ message: 'Failed to delete review' });
    }
};

module.exports = { getCourseReviews, submitReview, deleteReview };
