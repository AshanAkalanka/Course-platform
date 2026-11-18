const express = require('express');
const router = express.Router();
const {
    getCourseQuizzes,
    getQuizById,
    submitQuiz,
    getMyAttempts,
    createQuiz
} = require('../controllers/quizController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.get('/course/:courseId', authMiddleware, getCourseQuizzes);
router.get('/:id', authMiddleware, getQuizById);
router.post('/:id/submit', authMiddleware, submitQuiz);
router.get('/:id/my-attempts', authMiddleware, getMyAttempts);
router.post('/', authMiddleware, roleMiddleware(['admin', 'instructor']), createQuiz);

module.exports = router;
