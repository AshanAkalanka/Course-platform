const express = require('express');
const router = express.Router();
const {
    getLessonQuestions,
    askQuestion,
    answerQuestion,
    upvoteQuestion,
    toggleResolveQuestion
} = require('../controllers/qaController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/lesson/:lessonId', authMiddleware, getLessonQuestions);
router.post('/lesson/:lessonId/questions', authMiddleware, askQuestion);
router.post('/questions/:questionId/answers', authMiddleware, answerQuestion);
router.post('/questions/:questionId/upvote', authMiddleware, upvoteQuestion);
router.put('/questions/:questionId/resolve', authMiddleware, toggleResolveQuestion);

module.exports = router;
