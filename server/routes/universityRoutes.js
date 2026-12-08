const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const courseMaterialUpload = require('../middleware/courseMaterialUpload');

const {
    getMyUniversityModules,
    getUniversityModuleById,
    toggleStarModule,
    adminGetAllModules,
    adminCreateModule,
    adminUpdateModule,
    adminDeleteModule,
    adminGetModuleEnrollments,
    adminEnrollStudent,
    adminUnenrollStudent,
    adminAddWeek,
    adminUpdateWeek,
    adminDeleteWeek,
    adminAddMaterial,
    adminDeleteMaterial
} = require('../controllers/universityController');

// --- Student / User Routes ---
// Get all university modules assigned/enrolled for current user
router.get('/my-modules', authMiddleware, getMyUniversityModules);

// Get specific module details with weeks and materials
router.get('/modules/:id', authMiddleware, getUniversityModuleById);

// Toggle starred module
router.put('/modules/:id/star', authMiddleware, toggleStarModule);

// --- Admin & Instructor Management Routes ---
// Get all modules list with statistics
router.get('/admin/modules', authMiddleware, roleMiddleware('admin', 'instructor'), adminGetAllModules);

// Create module
router.post('/admin/modules', authMiddleware, roleMiddleware('admin', 'instructor'), adminCreateModule);

// Update module
router.put('/admin/modules/:id', authMiddleware, roleMiddleware('admin', 'instructor'), adminUpdateModule);

// Delete module (admin only)
router.delete('/admin/modules/:id', authMiddleware, roleMiddleware('admin'), adminDeleteModule);

// Module enrollments management
router.get('/admin/modules/:id/enrollments', authMiddleware, roleMiddleware('admin', 'instructor'), adminGetModuleEnrollments);
router.post('/admin/modules/:id/enroll', authMiddleware, roleMiddleware('admin', 'instructor'), adminEnrollStudent);
router.delete('/admin/modules/:id/enroll/:userId', authMiddleware, roleMiddleware('admin', 'instructor'), adminUnenrollStudent);

// Module weeks (curriculum) management
router.post('/admin/modules/:id/weeks', authMiddleware, roleMiddleware('admin', 'instructor'), adminAddWeek);
router.put('/admin/weeks/:weekId', authMiddleware, roleMiddleware('admin', 'instructor'), adminUpdateWeek);
router.delete('/admin/weeks/:weekId', authMiddleware, roleMiddleware('admin', 'instructor'), adminDeleteWeek);

// Module materials management
router.post('/admin/weeks/:weekId/materials', authMiddleware, roleMiddleware('admin', 'instructor'), courseMaterialUpload.single('file'), adminAddMaterial);
router.delete('/admin/materials/:materialId', authMiddleware, roleMiddleware('admin', 'instructor'), adminDeleteMaterial);

module.exports = router;
