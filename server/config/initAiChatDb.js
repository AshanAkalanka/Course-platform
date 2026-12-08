const pool = require('./db');

const initAiChatDb = async () => {
    try {
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS ai_chat_sessions (
                id VARCHAR(64) PRIMARY KEY,
                user_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_user_updated (user_id, updated_at DESC),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS ai_chat_messages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                session_id VARCHAR(64) NOT NULL,
                sender VARCHAR(64) NOT NULL,
                content MEDIUMTEXT NOT NULL,
                timestamp_text VARCHAR(64) NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_session_order (session_id, id ASC),
                FOREIGN KEY (session_id) REFERENCES ai_chat_sessions(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        console.log('✅ AI Chat persistence schema verified successfully.');
    } catch (err) {
        console.error('AI Chat schema initialization warning:', err.message);
    }
};

module.exports = initAiChatDb;
