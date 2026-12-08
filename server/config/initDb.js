const pool = require('./db');
const initUniversityDb = require('./initUniversityDb');
const initMessagingDb = require('./initMessagingDb');
const initAiChatDb = require('./initAiChatDb');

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

        // Check & add columns to users if missing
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
                price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
                discount_price DECIMAL(10,2) NULL,
                status ENUM('draft', 'published') NOT NULL DEFAULT 'published',
                created_by INT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Check & add price/status columns to courses if missing
        const [courseCols] = await pool.execute(`
            SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'courses' AND COLUMN_NAME = 'price'
        `);
        if (courseCols.length === 0) {
            await pool.execute('ALTER TABLE courses ADD COLUMN price DECIMAL(10,2) NOT NULL DEFAULT 0.00');
            await pool.execute('ALTER TABLE courses ADD COLUMN discount_price DECIMAL(10,2) NULL');
            await pool.execute("ALTER TABLE courses ADD COLUMN status ENUM('draft', 'published') NOT NULL DEFAULT 'published'");
        }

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

        // User Notes Table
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

        // ==========================================
        // 1. Quizzes & Assessments Tables
        // ==========================================
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS quizzes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                course_id INT NOT NULL,
                lesson_id INT NULL,
                title VARCHAR(255) NOT NULL,
                description TEXT NULL,
                passing_score_percentage INT NOT NULL DEFAULT 75,
                time_limit_minutes INT NOT NULL DEFAULT 15,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS quiz_questions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                quiz_id INT NOT NULL,
                question_text TEXT NOT NULL,
                explanation TEXT NULL,
                question_order INT NOT NULL DEFAULT 1,
                points INT NOT NULL DEFAULT 10
            )
        `);

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS quiz_options (
                id INT AUTO_INCREMENT PRIMARY KEY,
                question_id INT NOT NULL,
                option_text TEXT NOT NULL,
                is_correct TINYINT(1) NOT NULL DEFAULT 0
            )
        `);

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS quiz_attempts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                quiz_id INT NOT NULL,
                score INT NOT NULL,
                total_points INT NOT NULL,
                percentage INT NOT NULL,
                passed TINYINT(1) NOT NULL,
                submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // ==========================================
        // 2. Demo Monetization & Orders Tables
        // ==========================================
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS coupons (
                id INT AUTO_INCREMENT PRIMARY KEY,
                code VARCHAR(50) NOT NULL UNIQUE,
                discount_percent INT NOT NULL,
                is_active TINYINT(1) NOT NULL DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS orders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                order_number VARCHAR(100) NOT NULL UNIQUE,
                user_id INT NOT NULL,
                course_id INT NOT NULL,
                amount DECIMAL(10,2) NOT NULL,
                original_amount DECIMAL(10,2) NOT NULL,
                discount_amount DECIMAL(10,2) DEFAULT 0.00,
                coupon_code VARCHAR(50) NULL,
                payment_method VARCHAR(50) NOT NULL DEFAULT 'demo_card',
                payment_status ENUM('completed', 'failed', 'refunded') NOT NULL DEFAULT 'completed',
                transaction_id VARCHAR(100) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Seed demo coupons
        const [couponCount] = await pool.execute('SELECT COUNT(*) AS count FROM coupons');
        if (couponCount[0].count === 0) {
            await pool.execute('INSERT IGNORE INTO coupons (code, discount_percent) VALUES (?, ?)', ['EDUSAVE20', 20]);
            await pool.execute('INSERT IGNORE INTO coupons (code, discount_percent) VALUES (?, ?)', ['PROMO50', 50]);
            await pool.execute('INSERT IGNORE INTO coupons (code, discount_percent) VALUES (?, ?)', ['FREE100', 100]);
        }

        // ==========================================
        // 4. Lesson Community Q&A Tables
        // ==========================================
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS lesson_questions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                course_id INT NOT NULL,
                lesson_id INT NOT NULL,
                user_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                upvotes INT NOT NULL DEFAULT 0,
                is_resolved TINYINT(1) NOT NULL DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS lesson_answers (
                id INT AUTO_INCREMENT PRIMARY KEY,
                question_id INT NOT NULL,
                user_id INT NOT NULL,
                answer_text TEXT NOT NULL,
                is_instructor_answer TINYINT(1) NOT NULL DEFAULT 0,
                upvotes INT NOT NULL DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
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

        // Seed initial sample interactive quiz if none exists
        const [quizCount] = await pool.execute('SELECT COUNT(*) AS count FROM quizzes');
        if (quizCount[0].count === 0) {
            const [firstCourse] = await pool.execute('SELECT id FROM courses ORDER BY id ASC LIMIT 1');
            if (firstCourse.length > 0) {
                const cId = firstCourse[0].id;
                const [firstLesson] = await pool.execute('SELECT id FROM lessons WHERE course_id = ? ORDER BY lesson_order ASC LIMIT 1', [cId]);
                const lId = firstLesson.length > 0 ? firstLesson[0].id : null;

                const [qRes] = await pool.execute(
                    `INSERT INTO quizzes (course_id, lesson_id, title, description, passing_score_percentage, time_limit_minutes)
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [
                        cId,
                        lId,
                        'React 19 & Next.js Architecture Mastery Assessment',
                        'Evaluate your understanding of React Server Components, Server Actions, and Next.js App Router.',
                        70,
                        10
                    ]
                );
                const quizId = qRes.insertId;

                const questions = [
                    {
                        text: 'What is the primary architectural benefit of React Server Components (RSC)?',
                        explanation: 'React Server Components execute strictly on the server and send zero JavaScript runtime bundle size to the client browser, reducing Initial Page Load time.',
                        options: [
                            { text: 'Zero client-side JavaScript bundle footprint for static render components', correct: 1 },
                            { text: 'They replace the need for any CSS styling in your app', correct: 0 },
                            { text: 'They require all components to be wrapped in "use client"', correct: 0 },
                            { text: 'They execute client-side in the browser Web Worker thread', correct: 0 }
                        ]
                    },
                    {
                        text: 'Which directive indicates that a component should run in the client environment in Next.js App Router?',
                        explanation: 'The "use client" directive marks a boundary between Server and Client component modules.',
                        options: [
                            { text: '"use client"', correct: 1 },
                            { text: '"use browser"', correct: 0 },
                            { text: '"use state"', correct: 0 },
                            { text: '"client-only"', correct: 0 }
                        ]
                    },
                    {
                        text: 'How do React 19 Server Actions simplify form mutations?',
                        explanation: 'Server Actions allow asynchronous functions to be invoked directly from form action handlers without writing manual fetch API boilerplate.',
                        options: [
                            { text: 'They allow asynchronous server functions to be passed directly to form action props', correct: 1 },
                            { text: 'They require setting up an external Express webhook server', correct: 0 },
                            { text: 'They convert all HTML inputs into Redux slices automatically', correct: 0 },
                            { text: 'They disable browser JavaScript entirely during submission', correct: 0 }
                        ]
                    },
                    {
                        text: 'What hook does React 19 introduce to handle pending state transitions for async action mutations?',
                        explanation: 'useActionState manages the returned state and pending status of Server Actions.',
                        options: [
                            { text: 'useActionState', correct: 1 },
                            { text: 'useServerTrigger', correct: 0 },
                            { text: 'useFormSignal', correct: 0 },
                            { text: 'useMutationWatch', correct: 0 }
                        ]
                    }
                ];

                for (let i = 0; i < questions.length; i++) {
                    const q = questions[i];
                    const [qCreated] = await pool.execute(
                        'INSERT INTO quiz_questions (quiz_id, question_text, explanation, question_order, points) VALUES (?, ?, ?, ?, ?)',
                        [quizId, q.text, q.explanation, i + 1, 25]
                    );
                    const qId = qCreated.insertId;
                    for (let j = 0; j < q.options.length; j++) {
                        const opt = q.options[j];
                        await pool.execute(
                            'INSERT INTO quiz_options (question_id, option_text, is_correct) VALUES (?, ?, ?)',
                            [qId, opt.text, opt.correct]
                        );
                    }
                }
            }
        }

        // Ensure all lessons use the requested default video URL
        await pool.execute(
            "UPDATE lessons SET video_url = 'https://youtu.be/s7Au9RgbeS8?si=xLWUflFo5iNbAY3N' WHERE video_url LIKE '%BigBuckBunny%' OR video_url IS NULL OR video_url = ''"
        );

        // Initialize University Modules & Degrees Database
        await initUniversityDb();

        // Initialize Real-Time Messaging & Group Discussions Database
        await initMessagingDb();

        // Initialize AI Chat Sessions Database
        await initAiChatDb();

        console.log('✓ Database schema verified with Quizzes, Monetization & Community Q&A');
    } catch (error) {
        console.error('Database initialization warning:', error.message);
    }
};

module.exports = initDb;
