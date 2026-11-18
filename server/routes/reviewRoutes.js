const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
    getCourseReviews,
    submitReview,
    deleteReview
} = require('../controllers/reviewController');

// Public: Get reviews for a course
router.get('/course/:courseId', getCourseReviews);

// Protected: Submit or update a review
router.post('/course/:courseId', authMiddleware, submitReview);

// Protected: Delete review (author or admin)
router.delete('/:id', authMiddleware, deleteReview);

module.exports = router;
