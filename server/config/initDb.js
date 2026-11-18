const pool = require('./db');

const initDb = async () => {
    try {
        // Users Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                role ENUM('student', 'instructor', 'admin') NOT NULL DEFAULT 'student',
                headline VARCHAR(255) NULL,
                bio TEXT NULL,
                profile_image VARCHAR(255) NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Check & add columns to users if missing from previous schema versions
        const [userCols] = await pool.execute(`
            SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'profile_image'
        `);
        if (userCols.length === 0) {
            await pool.execute('ALTER TABLE users ADD COLUMN profile_image VARCHAR(255) NULL');
        }

        // Categories Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS categories (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL UNIQUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Courses Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS courses (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                thumbnail VARCHAR(500) NULL,
                category VARCHAR(100) NULL,
                level VARCHAR(50) NULL,
                instructor VARCHAR(255) NULL,
                instructor_id INT NULL,
                duration VARCHAR(50) NULL,
                certificate_badge VARCHAR(255) NULL,
                created_by INT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Lessons Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS lessons (
                id INT AUTO_INCREMENT PRIMARY KEY,
                course_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                video_url VARCHAR(500) NULL,
                content TEXT NULL,
                lesson_order INT NOT NULL DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Enrollments Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS enrollments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                course_id INT NOT NULL,
                status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY unique_user_course_enrollment (user_id, course_id)
            )
        `);

        // Check enrollments status column
        const [enrollCols] = await pool.execute(`
            SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'enrollments' AND COLUMN_NAME = 'status'
        `);
        if (enrollCols.length === 0) {
            await pool.execute(`
                ALTER TABLE enrollments
                ADD COLUMN status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending'
            `);
        }

        // Lesson Progress Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS lesson_progress (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                course_id INT NOT NULL,
                lesson_id INT NOT NULL,
                completed TINYINT(1) NOT NULL DEFAULT 1,
                completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY unique_user_course_lesson_progress (user_id, course_id, lesson_id)
            )
        `);

        // Course Materials Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS course_materials (
                id INT AUTO_INCREMENT PRIMARY KEY,
                course_id INT NOT NULL,
                type ENUM('pdf', 'video', 'image', 'notice', 'message') NOT NULL,
                title VARCHAR(255) NOT NULL,
                file_path VARCHAR(500) DEFAULT NULL,
                content TEXT DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Notifications Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                is_read TINYINT(1) NOT NULL DEFAULT 0,
                is_urgent TINYINT(1) NOT NULL DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        const [notifCols] = await pool.execute(`
            SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notifications' AND COLUMN_NAME = 'is_urgent'
        `);
        if (notifCols.length === 0) {
            await pool.execute('ALTER TABLE notifications ADD COLUMN is_urgent TINYINT(1) NOT NULL DEFAULT 0');
        }

        // Contact Messages Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS contact_messages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                subject VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                is_read TINYINT(1) NOT NULL DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Academic Events Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS academic_events (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                event_date VARCHAR(50) NOT NULL,
                event_time VARCHAR(50) DEFAULT '10:00 AM - 11:30 AM',
                category VARCHAR(100) DEFAULT 'Live Class',
                color VARCHAR(50) DEFAULT '#2563eb',
                description TEXT NULL,
                created_by INT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Reviews Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS reviews (
                id INT AUTO_INCREMENT PRIMARY KEY,
                course_id INT NOT NULL,
                user_id INT NOT NULL,
                rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
                comment TEXT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY unique_user_course_review (course_id, user_id)
            )
        `);

        // User Notes Table (Cloud persistent lesson notes)
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS user_notes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                course_id INT NOT NULL,
                lesson_id INT NOT NULL,
                note TEXT NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY unique_user_lesson_note (user_id, course_id, lesson_id)
            )
        `);

        // Seed default categories if none exist
        const [catCount] = await pool.execute('SELECT COUNT(*) AS count FROM categories');
        if (catCount[0].count === 0) {
            const defaults = ['Web Development', 'Data Science', 'Mobile Development', 'Cloud & DevOps', 'UI/UX Design', 'Cybersecurity'];
            for (const name of defaults) {
                await pool.execute('INSERT IGNORE INTO categories (name) VALUES (?)', [name]);
            }
        }

        console.log('✓ Database schema verified and initialized');
    } catch (error) {
        console.error('Database initialization warning (make sure MySQL is running and DB exists):', error.message);
    }
};

module.exports = initDb;
