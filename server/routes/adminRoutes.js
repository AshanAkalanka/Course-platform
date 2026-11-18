const express = require('express');
const router = express.Router();
const {
    getAdminStats,
    getAdvancedAnalytics,
    getAllUsers,
    getInstructors,
    createInstructor,
    updateInstructorInfo,
    updateUserRole,
    deleteUser,
    getCategories,
    createCategory,
    deleteCategory,
    getPendingEnrollments,
    approveEnrollment,
    rejectEnrollment
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/stats', authMiddleware, roleMiddleware(['admin', 'instructor']), getAdminStats);
router.get('/analytics', authMiddleware, roleMiddleware(['admin', 'instructor']), getAdvancedAnalytics);
router.get('/users', authMiddleware, roleMiddleware('admin'), getAllUsers);
router.put('/users/:id', authMiddleware, roleMiddleware('admin'), upload.single('profile_image'), updateInstructorInfo);
router.get('/instructors', authMiddleware, roleMiddleware(['admin', 'instructor']), getInstructors);
router.post('/instructors', authMiddleware, roleMiddleware('admin'), createInstructor);
router.put('/instructors/:id', authMiddleware, roleMiddleware('admin'), upload.single('profile_image'), updateInstructorInfo);
router.put('/users/:id/role', authMiddleware, roleMiddleware('admin'), updateUserRole);
router.delete('/users/:id', authMiddleware, roleMiddleware('admin'), deleteUser);
router.get('/categories', authMiddleware, roleMiddleware(['admin', 'instructor']), getCategories);
router.post('/categories', authMiddleware, roleMiddleware(['admin', 'instructor']), createCategory);
router.delete('/categories/:name', authMiddleware, roleMiddleware('admin'), deleteCategory);
router.get('/enrollments', authMiddleware, roleMiddleware(['admin', 'instructor']), getPendingEnrollments);
router.put('/enrollments/:id/approve', authMiddleware, roleMiddleware(['admin', 'instructor']), approveEnrollment);
router.put('/enrollments/:id/reject', authMiddleware, roleMiddleware(['admin', 'instructor']), rejectEnrollment);

module.exports = router;
