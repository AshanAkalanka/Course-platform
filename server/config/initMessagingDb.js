const pool = require('./db');

const initMessagingDb = async () => {
    try {
        // 1. Conversations Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS conversations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                type ENUM('direct', 'group') NOT NULL DEFAULT 'direct',
                title VARCHAR(255) NULL,
                description TEXT NULL,
                created_by INT NOT NULL,
                related_course_id INT NULL,
                related_contact_id INT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        // 2. Conversation Participants Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS conversation_participants (
                id INT AUTO_INCREMENT PRIMARY KEY,
                conversation_id INT NOT NULL,
                user_id INT NOT NULL,
                role ENUM('member', 'admin') DEFAULT 'member',
                last_read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY unique_participant (conversation_id, user_id),
                FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        // 3. Chat Messages Table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS chat_messages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                conversation_id INT NOT NULL,
                sender_id INT NOT NULL,
                message_text TEXT NOT NULL,
                attachment_url VARCHAR(500) NULL,
                is_system BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
                FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        // 4. Update contact_messages table to store admin replies and link to conversations
        const [contactCols] = await pool.execute(`
            SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'contact_messages'
        `);
        const existingColNames = contactCols.map(c => c.COLUMN_NAME);

        if (!existingColNames.includes('reply_text')) {
            await pool.execute('ALTER TABLE contact_messages ADD COLUMN reply_text TEXT NULL');
        }
        if (!existingColNames.includes('replied_by')) {
            await pool.execute('ALTER TABLE contact_messages ADD COLUMN replied_by INT NULL');
        }
        if (!existingColNames.includes('replied_at')) {
            await pool.execute('ALTER TABLE contact_messages ADD COLUMN replied_at TIMESTAMP NULL');
        }
        if (!existingColNames.includes('conversation_id')) {
            await pool.execute('ALTER TABLE contact_messages ADD COLUMN conversation_id INT NULL');
        }

        console.log('✅ Messaging schema initialized successfully.');

        // 5. Seed default groups and initial discussions if empty
        const [existingConvs] = await pool.execute('SELECT COUNT(*) AS count FROM conversations');
        if (existingConvs[0].count === 0) {
            console.log('🌱 Seeding initial group discussions and direct chats...');

            const [users] = await pool.execute('SELECT id, role, name FROM users');
            const admin = users.find(u => u.role === 'admin') || users[0];
            const instructor = users.find(u => u.role === 'instructor') || users[0];
            const student = users.find(u => u.role === 'student');

            if (admin && instructor) {
                // Group 1: General Student & Faculty Lounge
                const [g1Result] = await pool.execute(`
                    INSERT INTO conversations (type, title, description, created_by)
                    VALUES ('group', 'General Student & Faculty Lounge', 'Open academic community hub for questions, project collaboration, and announcements.', ?)
                `, [admin.id]);
                const g1Id = g1Result.insertId;

                // Add all users to the lounge
                for (const u of users) {
                    await pool.execute(`
                        INSERT IGNORE INTO conversation_participants (conversation_id, user_id, role)
                        VALUES (?, ?, ?)
                    `, [g1Id, u.id, u.id === admin.id ? 'admin' : 'member']);
                }

                // Initial messages in Lounge
                await pool.execute(`
                    INSERT INTO chat_messages (conversation_id, sender_id, message_text, created_at)
                    VALUES 
                    (?, ?, 'Welcome to the EduFlow Community Lounge! Feel free to discuss modules, share project ideas, and ask questions to instructors here.', NOW() - INTERVAL 2 HOUR),
                    (?, ?, 'Hello everyone! I am available for any technical guidance on web development and database assignments.', NOW() - INTERVAL 1 HOUR)
                `, [g1Id, admin.id, g1Id, instructor.id]);

                // Group 2: Web Dev & Software Engineering Study Group
                const [g2Result] = await pool.execute(`
                    INSERT INTO conversations (type, title, description, created_by)
                    VALUES ('group', 'Web Development & Software Engineering Circle', 'Group discussion for React, Node.js, Next.js, and modern software architectures.', ?)
                `, [instructor.id]);
                const g2Id = g2Result.insertId;

                for (const u of users) {
                    await pool.execute(`
                        INSERT IGNORE INTO conversation_participants (conversation_id, user_id, role)
                        VALUES (?, ?, ?)
                    `, [g2Id, u.id, u.id === instructor.id ? 'admin' : 'member']);
                }

                await pool.execute(`
                    INSERT INTO chat_messages (conversation_id, sender_id, message_text, created_at)
                    VALUES 
                    (?, ?, 'Welcome to the Software Engineering study circle! What frameworks are you currently exploring?', NOW() - INTERVAL 45 MINUTE)
                `, [g2Id, instructor.id]);

                // Direct Chat between Instructor and Student (if student exists)
                if (student) {
                    const [dResult] = await pool.execute(`
                        INSERT INTO conversations (type, created_by)
                        VALUES ('direct', ?)
                    `, [instructor.id]);
                    const dId = dResult.insertId;

                    await pool.execute(`
                        INSERT INTO conversation_participants (conversation_id, user_id, role)
                        VALUES (?, ?, 'member'), (?, ?, 'member')
                    `, [dId, instructor.id, dId, student.id]);

                    await pool.execute(`
                        INSERT INTO chat_messages (conversation_id, sender_id, message_text, created_at)
                        VALUES 
                        (?, ?, ?, NOW() - INTERVAL 30 MINUTE),
                        (?, ?, ?, NOW() - INTERVAL 10 MINUTE)
                    `, [
                        dId, instructor.id, "Hi! Let me know if you need any assistance with this week's tutorial exercises.",
                        dId, student.id, "Thank you Professor! I am working through the lecture notes right now."
                    ]);
                }
            }

            console.log('🎉 Messaging initial seed completed successfully!');
        }
    } catch (err) {
        console.error('❌ initMessagingDb error:', err);
    }
};

module.exports = initMessagingDb;
