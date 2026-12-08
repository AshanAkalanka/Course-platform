const pool = require('./db');

const initUniversityDb = async () => {
    try {
        // 1. University Modules Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS university_modules (
                id INT AUTO_INCREMENT PRIMARY KEY,
                code VARCHAR(50) NOT NULL UNIQUE,
                name VARCHAR(255) NOT NULL,
                semester VARCHAR(100) DEFAULT '2026 July',
                faculty VARCHAR(150) DEFAULT 'Faculty of Computing',
                lecturer VARCHAR(150) DEFAULT 'Faculty Lecturer',
                credits INT DEFAULT 3,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        // 2. University Module Enrollments Table (Strictly admin-enrolled only)
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS university_module_enrollments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                module_id INT NOT NULL,
                user_id INT NOT NULL,
                enrolled_by INT NOT NULL,
                enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                status ENUM('active', 'completed', 'dropped') DEFAULT 'active',
                is_starred BOOLEAN DEFAULT FALSE,
                UNIQUE KEY unique_enrollment (module_id, user_id),
                FOREIGN KEY (module_id) REFERENCES university_modules(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (enrolled_by) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        // Check if is_starred column exists in university_module_enrollments
        const [cols] = await pool.execute(`
            SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'university_module_enrollments' AND COLUMN_NAME = 'is_starred'
        `);
        if (cols.length === 0) {
            await pool.execute('ALTER TABLE university_module_enrollments ADD COLUMN is_starred BOOLEAN DEFAULT FALSE');
        }

        // 3. University Module Weeks Table (Week-by-week structure added by admin)
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS university_module_weeks (
                id INT AUTO_INCREMENT PRIMARY KEY,
                module_id INT NOT NULL,
                week_number INT NOT NULL,
                week_title VARCHAR(255) NOT NULL,
                lecture_title VARCHAR(255) NOT NULL,
                lecture_description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (module_id) REFERENCES university_modules(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        // 4. University Module Materials Table (Uploaded real materials added by admin)
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS university_module_materials (
                id INT AUTO_INCREMENT PRIMARY KEY,
                week_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                file_type VARCHAR(50) DEFAULT 'pdf',
                file_url VARCHAR(500) DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (week_id) REFERENCES university_module_weeks(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        console.log('✅ University schema initialized without hardcoded data (pure admin-driven).');
    } catch (err) {
        console.error('❌ initUniversityDb error:', err);
    }
};

module.exports = initUniversityDb;
