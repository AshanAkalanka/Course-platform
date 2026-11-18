const express = require('express');
const router = express.Router();
const { getMaterials, uploadMaterial, deleteMaterial, downloadMaterial } = require('../controllers/courseMediaController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const courseMaterialUpload = require('../middleware/courseMaterialUpload');

// Enrolled students / instructors / admins can view materials list
router.get('/:courseId', authMiddleware, getMaterials);

// Secure download for enrolled students / instructors / admins
router.get('/download/:id', authMiddleware, downloadMaterial);

// Admin & Instructor can upload and delete materials
router.post('/:courseId', authMiddleware, roleMiddleware(['admin', 'instructor']), courseMaterialUpload.single('file'), uploadMaterial);
router.delete('/:id', authMiddleware, roleMiddleware(['admin', 'instructor']), deleteMaterial);

module.exports = router;
