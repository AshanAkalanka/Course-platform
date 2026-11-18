const express = require('express');
const router = express.Router();
const { getNote, saveNote } = require('../controllers/noteController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/:courseId/:lessonId', authMiddleware, getNote);
router.put('/:courseId/:lessonId', authMiddleware, saveNote);

module.exports = router;
