const pool = require('../config/db');

// Retrieve all saved chat sessions for the authenticated user
const getSessions = async (req, res) => {
    try {
        const userId = req.user.id;

        const [sessions] = await pool.execute(`
            SELECT s.id, s.title, s.created_at, s.updated_at,
                   COUNT(m.id) AS message_count,
                   (
                       SELECT content 
                       FROM ai_chat_messages 
                       WHERE session_id = s.id 
                       ORDER BY id DESC 
                       LIMIT 1
                   ) AS last_message
            FROM ai_chat_sessions s
            LEFT JOIN ai_chat_messages m ON m.session_id = s.id
            WHERE s.user_id = ?
            GROUP BY s.id, s.title, s.created_at, s.updated_at
            ORDER BY s.updated_at DESC
        `, [userId]);

        res.json({ sessions });
    } catch (err) {
        console.error('getSessions error:', err);
        res.status(500).json({ message: 'Failed to retrieve chat sessions' });
    }
};

// Retrieve a single session and its full message history
const getSessionById = async (req, res) => {
    try {
        const userId = req.user.id;
        const sessionId = req.params.id;

        const [[session]] = await pool.execute(`
            SELECT id, title, created_at, updated_at
            FROM ai_chat_sessions
            WHERE id = ? AND user_id = ?
        `, [sessionId, userId]);

        if (!session) {
            return res.status(404).json({ message: 'Chat session not found' });
        }

        const [messages] = await pool.execute(`
            SELECT id, sender, content, timestamp_text, created_at
            FROM ai_chat_messages
            WHERE session_id = ?
            ORDER BY id ASC
        `, [sessionId]);

        res.json({
            session,
            messages: messages.map(m => ({
                sender: m.sender,
                content: m.content,
                timestamp: m.timestamp_text || new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }))
        });
    } catch (err) {
        console.error('getSessionById error:', err);
        res.status(500).json({ message: 'Failed to load chat history' });
    }
};

// Save or sync an entire conversation session
const saveSession = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id, title, messages } = req.body;

        if (!id || !Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({ message: 'Session ID and non-empty messages array are required' });
        }

        const cleanTitle = (title || messages[0]?.content || 'AI Learning Session').slice(0, 150);

        // Upsert session
        await pool.execute(`
            INSERT INTO ai_chat_sessions (id, user_id, title, updated_at)
            VALUES (?, ?, ?, NOW())
            ON DUPLICATE KEY UPDATE title = VALUES(title), updated_at = NOW()
        `, [id, userId, cleanTitle]);

        // Wipe old messages for this session to store current complete list
        await pool.execute('DELETE FROM ai_chat_messages WHERE session_id = ?', [id]);

        // Bulk insert messages
        const values = messages.map(m => [
            id,
            m.sender || 'User',
            m.content || '',
            m.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        ]);

        if (values.length > 0) {
            await pool.query(`
                INSERT INTO ai_chat_messages (session_id, sender, content, timestamp_text)
                VALUES ?
            `, [values]);
        }

        res.json({ success: true, sessionId: id, title: cleanTitle });
    } catch (err) {
        console.error('saveSession error:', err);
        res.status(500).json({ message: 'Failed to save chat session' });
    }
};

// Delete a single chat session
const deleteSession = async (req, res) => {
    try {
        const userId = req.user.id;
        const sessionId = req.params.id;

        const [result] = await pool.execute(`
            DELETE FROM ai_chat_sessions
            WHERE id = ? AND user_id = ?
        `, [sessionId, userId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Session not found or already deleted' });
        }

        res.json({ message: 'Chat session deleted successfully' });
    } catch (err) {
        console.error('deleteSession error:', err);
        res.status(500).json({ message: 'Failed to delete chat session' });
    }
};

// Clear all chat sessions for user
const clearAllSessions = async (req, res) => {
    try {
        const userId = req.user.id;

        await pool.execute('DELETE FROM ai_chat_sessions WHERE user_id = ?', [userId]);

        res.json({ message: 'All chat sessions cleared' });
    } catch (err) {
        console.error('clearAllSessions error:', err);
        res.status(500).json({ message: 'Failed to clear chat sessions' });
    }
};

module.exports = {
    getSessions,
    getSessionById,
    saveSession,
    deleteSession,
    clearAllSessions
};
