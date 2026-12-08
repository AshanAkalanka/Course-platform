const pool = require('../config/db');
const { createNotification } = require('./notificationController');

/**
 * Get all university modules enrolled for the current student.
 * If user is admin/instructor, returns all university modules with curriculum.
 */
const getMyUniversityModules = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;

        let modules = [];

        if (userRole === 'admin' || userRole === 'instructor') {
            // Admins & Instructors can preview all university modules
            const [rows] = await pool.execute(`
                SELECT m.*, 'active' AS enrollment_status, m.created_at AS enrolled_at, 0 AS is_starred,
                       (SELECT COUNT(*) FROM university_module_enrollments WHERE module_id = m.id) AS enrolled_students_count
                FROM university_modules m
                ORDER BY m.code ASC
            `);
            modules = rows;
        } else {
            // Students only see modules they were enrolled in by an admin
            const [rows] = await pool.execute(`
                SELECT m.*, e.enrolled_at, e.status AS enrollment_status, COALESCE(e.is_starred, 0) AS is_starred
                FROM university_modules m
                JOIN university_module_enrollments e ON m.id = e.module_id
                WHERE e.user_id = ? AND e.status = 'active'
                ORDER BY m.code ASC
            `, [userId]);
            modules = rows;
        }

        if (modules.length === 0) {
            return res.json([]);
        }

        // Attach weeks and materials for each module
        const moduleIds = modules.map(m => m.id);
        const placeholders = moduleIds.map(() => '?').join(',');

        const [weeks] = await pool.execute(`
            SELECT * FROM university_module_weeks
            WHERE module_id IN (${placeholders})
            ORDER BY module_id ASC, week_number ASC
        `, moduleIds);

        let materials = [];
        if (weeks.length > 0) {
            const weekIds = weeks.map(w => w.id);
            const weekPlaceholders = weekIds.map(() => '?').join(',');
            const [matRows] = await pool.execute(`
                SELECT * FROM university_module_materials
                WHERE week_id IN (${weekPlaceholders})
                ORDER BY id ASC
            `, weekIds);
            materials = matRows;
        }

        // Group materials by week_id
        const materialsByWeek = {};
        for (const mat of materials) {
            if (!materialsByWeek[mat.week_id]) {
                materialsByWeek[mat.week_id] = [];
            }
            materialsByWeek[mat.week_id].push(mat);
        }

        // Group weeks by module_id
        const weeksByModule = {};
        for (const w of weeks) {
            w.materials = materialsByWeek[w.id] || [];
            if (!weeksByModule[w.module_id]) {
                weeksByModule[w.module_id] = [];
            }
            weeksByModule[w.module_id].push(w);
        }

        // Attach weeks array to each module
        for (const m of modules) {
            m.weeks = weeksByModule[m.id] || [];
        }

        res.json(modules);
    } catch (error) {
        console.error('getMyUniversityModules error:', error);
        res.status(500).json({ message: 'Failed to fetch university modules' });
    }
};

/**
 * Get details of a single university module with its weeks and materials.
 * Must be enrolled student or admin/instructor.
 */
const getUniversityModuleById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        const [[module]] = await pool.execute(
            'SELECT * FROM university_modules WHERE id = ?',
            [id]
        );

        if (!module) {
            return res.status(404).json({ message: 'University module not found' });
        }

        // Access check
        if (userRole === 'student') {
            const [[enrollment]] = await pool.execute(
                'SELECT * FROM university_module_enrollments WHERE module_id = ? AND user_id = ? AND status = "active"',
                [id, userId]
            );

            if (!enrollment) {
                return res.status(403).json({
                    message: 'Access denied: You are not enrolled in this university module. Enrollments are granted by faculty administration only.'
                });
            }
            module.enrolled_at = enrollment.enrolled_at;
            module.enrollment_status = enrollment.status;
        }

        // Fetch weeks
        const [weeks] = await pool.execute(
            'SELECT * FROM university_module_weeks WHERE module_id = ? ORDER BY week_number ASC',
            [id]
        );

        if (weeks.length > 0) {
            const weekIds = weeks.map(w => w.id);
            const placeholders = weekIds.map(() => '?').join(',');
            const [materials] = await pool.execute(
                `SELECT * FROM university_module_materials WHERE week_id IN (${placeholders}) ORDER BY id ASC`,
                weekIds
            );

            const materialsByWeek = {};
            for (const mat of materials) {
                if (!materialsByWeek[mat.week_id]) {
                    materialsByWeek[mat.week_id] = [];
                }
                materialsByWeek[mat.week_id].push(mat);
            }

            for (const w of weeks) {
                w.materials = materialsByWeek[w.id] || [];
            }
        }

        module.weeks = weeks;
        res.json(module);
    } catch (error) {
        console.error('getUniversityModuleById error:', error);
        res.status(500).json({ message: 'Failed to fetch module details' });
    }
};

/**
 * Admin: Get all university modules with statistics
 */
const adminGetAllModules = async (req, res) => {
    try {
        const [modules] = await pool.execute(`
            SELECT m.*,
                   COUNT(DISTINCT e.user_id) AS enrolled_students_count,
                   COUNT(DISTINCT w.id) AS total_weeks,
                   COUNT(DISTINCT mat.id) AS total_materials
            FROM university_modules m
            LEFT JOIN university_module_enrollments e ON m.id = e.module_id AND e.status = 'active'
            LEFT JOIN university_module_weeks w ON m.id = w.module_id
            LEFT JOIN university_module_materials mat ON w.id = mat.week_id
            GROUP BY m.id
            ORDER BY m.code ASC
        `);
        res.json(modules);
    } catch (error) {
        console.error('adminGetAllModules error:', error);
        res.status(500).json({ message: 'Failed to fetch university modules' });
    }
};

/**
 * Admin: Create a new university module
 */
const adminCreateModule = async (req, res) => {
    try {
        const { code, name, semester, faculty, lecturer, credits, description } = req.body;

        if (!code || !name) {
            return res.status(400).json({ message: 'Module code and name are required' });
        }

        const [existing] = await pool.execute('SELECT id FROM university_modules WHERE code = ?', [code.trim().toUpperCase()]);
        if (existing.length > 0) {
            return res.status(400).json({ message: `A module with code ${code} already exists` });
        }

        const [result] = await pool.execute(`
            INSERT INTO university_modules (code, name, semester, faculty, lecturer, credits, description)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
            code.trim().toUpperCase(),
            name.trim(),
            semester || 'Year 1, Semester 1',
            faculty || 'Faculty of Computing',
            lecturer || 'Faculty Lecturer',
            Number(credits) || 3,
            description || ''
        ]);

        res.status(201).json({
            message: 'University module created successfully',
            moduleId: result.insertId
        });
    } catch (error) {
        console.error('adminCreateModule error:', error);
        res.status(500).json({ message: 'Failed to create university module' });
    }
};

/**
 * Admin: Update university module
 */
const adminUpdateModule = async (req, res) => {
    try {
        const { id } = req.params;
        const { code, name, semester, faculty, lecturer, credits, description } = req.body;

        if (!code || !name) {
            return res.status(400).json({ message: 'Module code and name are required' });
        }

        await pool.execute(`
            UPDATE university_modules
            SET code = ?, name = ?, semester = ?, faculty = ?, lecturer = ?, credits = ?, description = ?
            WHERE id = ?
        `, [
            code.trim().toUpperCase(),
            name.trim(),
            semester || 'Year 1, Semester 1',
            faculty || 'Faculty of Computing',
            lecturer || 'Faculty Lecturer',
            Number(credits) || 3,
            description || '',
            id
        ]);

        res.json({ message: 'University module updated successfully' });
    } catch (error) {
        console.error('adminUpdateModule error:', error);
        res.status(500).json({ message: 'Failed to update university module' });
    }
};

/**
 * Admin: Delete university module
 */
const adminDeleteModule = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.execute('DELETE FROM university_modules WHERE id = ?', [id]);
        res.json({ message: 'University module deleted successfully' });
    } catch (error) {
        console.error('adminDeleteModule error:', error);
        res.status(500).json({ message: 'Failed to delete university module' });
    }
};

/**
 * Admin: Get enrolled and eligible students for a module
 */
const adminGetModuleEnrollments = async (req, res) => {
    try {
        const { id } = req.params;

        // Current enrollments
        const [enrolled] = await pool.execute(`
            SELECT e.id AS enrollment_id, e.enrolled_at, e.status,
                   u.id AS user_id, u.name, u.email, u.profile_image,
                   admin_u.name AS enrolled_by_name
            FROM university_module_enrollments e
            JOIN users u ON e.user_id = u.id
            LEFT JOIN users admin_u ON e.enrolled_by = admin_u.id
            WHERE e.module_id = ?
            ORDER BY e.enrolled_at DESC
        `, [id]);

        // Available students who are not yet enrolled in this module
        const [availableStudents] = await pool.execute(`
            SELECT id, name, email, profile_image
            FROM users
            WHERE role = 'student' AND id NOT IN (
                SELECT user_id FROM university_module_enrollments WHERE module_id = ?
            )
            ORDER BY name ASC
        `, [id]);

        res.json({
            enrolled,
            availableStudents
        });
    } catch (error) {
        console.error('adminGetModuleEnrollments error:', error);
        res.status(500).json({ message: 'Failed to fetch module enrollments' });
    }
};

/**
 * Admin: Enroll a student into a university module
 */
const adminEnrollStudent = async (req, res) => {
    try {
        const { id } = req.params; // moduleId
        const { userId } = req.body;
        const adminId = req.user.id;

        if (!userId) {
            return res.status(400).json({ message: 'Student ID is required' });
        }

        const [[module]] = await pool.execute('SELECT * FROM university_modules WHERE id = ?', [id]);
        if (!module) {
            return res.status(404).json({ message: 'University module not found' });
        }

        const [[student]] = await pool.execute('SELECT * FROM users WHERE id = ?', [userId]);
        if (!student) {
            return res.status(404).json({ message: 'Student user not found' });
        }

        await pool.execute(`
            INSERT INTO university_module_enrollments (module_id, user_id, enrolled_by, status)
            VALUES (?, ?, ?, 'active')
            ON DUPLICATE KEY UPDATE status = 'active', enrolled_by = VALUES(enrolled_by), enrolled_at = CURRENT_TIMESTAMP
        `, [id, userId, adminId]);

        // Notify the student
        await createNotification(
            userId,
            'Enrolled in University Module',
            `You have been enrolled into university module: ${module.code} - ${module.name} by faculty administration. Access your syllabus and materials now.`,
            1
        );

        res.status(201).json({
            message: `Successfully enrolled ${student.name} into ${module.code}`
        });
    } catch (error) {
        console.error('adminEnrollStudent error:', error);
        res.status(500).json({ message: 'Failed to enroll student' });
    }
};

/**
 * Admin: Unenroll a student from a university module
 */
const adminUnenrollStudent = async (req, res) => {
    try {
        const { id, userId } = req.params;
        await pool.execute(
            'DELETE FROM university_module_enrollments WHERE module_id = ? AND user_id = ?',
            [id, userId]
        );
        res.json({ message: 'Student successfully unenrolled from module' });
    } catch (error) {
        console.error('adminUnenrollStudent error:', error);
        res.status(500).json({ message: 'Failed to unenroll student' });
    }
};

/**
 * Admin: Add a week to a module
 */
const adminAddWeek = async (req, res) => {
    try {
        const { id } = req.params; // moduleId
        const { week_number, week_title, lecture_title, lecture_description } = req.body;

        if (!week_number || !week_title || !lecture_title) {
            return res.status(400).json({ message: 'Week number, week title, and lecture title are required' });
        }

        const [result] = await pool.execute(`
            INSERT INTO university_module_weeks (module_id, week_number, week_title, lecture_title, lecture_description)
            VALUES (?, ?, ?, ?, ?)
        `, [
            id,
            Number(week_number),
            week_title.trim(),
            lecture_title.trim(),
            lecture_description || ''
        ]);

        res.status(201).json({
            message: 'Curriculum week added successfully',
            weekId: result.insertId
        });
    } catch (error) {
        console.error('adminAddWeek error:', error);
        res.status(500).json({ message: 'Failed to add curriculum week' });
    }
};

/**
 * Admin: Update week
 */
const adminUpdateWeek = async (req, res) => {
    try {
        const { weekId } = req.params;
        const { week_number, week_title, lecture_title, lecture_description } = req.body;

        if (!week_number || !week_title || !lecture_title) {
            return res.status(400).json({ message: 'Week number, week title, and lecture title are required' });
        }

        await pool.execute(`
            UPDATE university_module_weeks
            SET week_number = ?, week_title = ?, lecture_title = ?, lecture_description = ?
            WHERE id = ?
        `, [
            Number(week_number),
            week_title.trim(),
            lecture_title.trim(),
            lecture_description || '',
            weekId
        ]);

        res.json({ message: 'Curriculum week updated successfully' });
    } catch (error) {
        console.error('adminUpdateWeek error:', error);
        res.status(500).json({ message: 'Failed to update curriculum week' });
    }
};

/**
 * Admin: Delete week
 */
const adminDeleteWeek = async (req, res) => {
    try {
        const { weekId } = req.params;
        await pool.execute('DELETE FROM university_module_weeks WHERE id = ?', [weekId]);
        res.json({ message: 'Curriculum week deleted successfully' });
    } catch (error) {
        console.error('adminDeleteWeek error:', error);
        res.status(500).json({ message: 'Failed to delete curriculum week' });
    }
};

/**
 * Admin: Add material to a week (PDF or document)
 */
const adminAddMaterial = async (req, res) => {
    try {
        const { weekId } = req.params;
        const { title, file_type } = req.body;
        let file_url = req.body.file_url;

        if (req.file) {
            file_url = `/uploads/materials/${req.file.filename}`;
        }

        if (!title) {
            return res.status(400).json({ message: 'Material title is required' });
        }

        if (!file_url) {
            return res.status(400).json({ message: 'Please upload a file or provide a valid document URL' });
        }

        const [result] = await pool.execute(`
            INSERT INTO university_module_materials (week_id, title, file_type, file_url)
            VALUES (?, ?, ?, ?)
        `, [
            weekId,
            title.trim(),
            file_type || 'pdf',
            file_url
        ]);

        res.status(201).json({
            message: 'Learning material added successfully',
            materialId: result.insertId,
            file_url
        });
    } catch (error) {
        console.error('adminAddMaterial error:', error);
        res.status(500).json({ message: 'Failed to add learning material' });
    }
};

/**
 * Toggle starred status on an enrolled module
 */
const toggleStarModule = async (req, res) => {
    try {
        const moduleId = req.params.id;
        const userId = req.user.id;

        const [[enrollment]] = await pool.execute(
            'SELECT * FROM university_module_enrollments WHERE module_id = ? AND user_id = ?',
            [moduleId, userId]
        );

        if (!enrollment) {
            return res.status(404).json({ message: 'Enrollment not found' });
        }

        const newStarred = !enrollment.is_starred;
        await pool.execute(
            'UPDATE university_module_enrollments SET is_starred = ? WHERE module_id = ? AND user_id = ?',
            [newStarred ? 1 : 0, moduleId, userId]
        );

        res.json({ message: 'Star status updated', is_starred: newStarred ? 1 : 0 });
    } catch (error) {
        console.error('toggleStarModule error:', error);
        res.status(500).json({ message: 'Failed to update star status' });
    }
};

/**
 * Admin: Delete material
 */
const adminDeleteMaterial = async (req, res) => {
    try {
        const { materialId } = req.params;
        await pool.execute('DELETE FROM university_module_materials WHERE id = ?', [materialId]);
        res.json({ message: 'Material deleted successfully' });
    } catch (error) {
        console.error('adminDeleteMaterial error:', error);
        res.status(500).json({ message: 'Failed to delete material' });
    }
};

module.exports = {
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
};
