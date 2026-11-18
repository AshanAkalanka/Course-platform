const express = require('express');
const router = express.Router();
const { addLesson, updateLesson, deleteLesson } = require('../controllers/lessonController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

router.post('/', authMiddleware, roleMiddleware(['admin', 'instructor']), addLesson);
router.put('/:id', authMiddleware, roleMiddleware(['admin', 'instructor']), updateLesson);
router.delete('/:id', authMiddleware, roleMiddleware(['admin', 'instructor']), deleteLesson);

module.exports = router;
