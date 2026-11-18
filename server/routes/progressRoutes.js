const express = require('express');
const router = express.Router();
const {
    markLessonComplete,
    getCourseProgress,
    getMyCoursesProgress,
    getCourseCertificate,
    verifyCertificate
} = require('../controllers/progressController');
const authMiddleware = require('../middleware/authMiddleware');

// Public verification
router.get('/certificate/verify/:certificateId', verifyCertificate);

// Protected routes
router.post('/complete', authMiddleware, markLessonComplete);
router.get('/course/:courseId', authMiddleware, getCourseProgress);
router.get('/my-courses', authMiddleware, getMyCoursesProgress);
router.get('/certificate/:courseId', authMiddleware, getCourseCertificate);

module.exports = router;
