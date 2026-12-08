const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
    getSessions,
    getSessionById,
    saveSession,
    deleteSession,
    clearAllSessions
} = require('../controllers/aiChatController');

router.use(authMiddleware);

router.get('/sessions', getSessions);
router.get('/sessions/:id', getSessionById);
router.post('/sessions', saveSession);
router.delete('/sessions/:id', deleteSession);
router.delete('/sessions', clearAllSessions);

module.exports = router;
