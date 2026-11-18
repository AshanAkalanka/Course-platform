const pool = require('../config/db');

const getNotifications = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30',
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error('getNotifications error:', error);
        res.status(500).json({ message: 'Failed to fetch notifications' });
    }
};

const markAsRead = async (req, res) => {
    try {
        await pool.execute(
            'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );
        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        console.error('markAsRead error:', error);
        res.status(500).json({ message: 'Failed to mark notification' });
    }
};

const markAllAsRead = async (req, res) => {
    try {
        await pool.execute(
            'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
            [req.user.id]
        );
        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        console.error('markAllAsRead error:', error);
        res.status(500).json({ message: 'Failed to mark notifications' });
    }
};

const createNotification = async (userId, title, message, isUrgent = 0) => {
    try {
        await pool.execute(
            'INSERT INTO notifications (user_id, title, message, is_urgent) VALUES (?, ?, ?, ?)',
            [userId, title, message, isUrgent ? 1 : 0]
        );
    } catch (err) {
        console.error('createNotification error:', err);
    }
};

const adminCreateNotification = async (req, res) => {
    try {
        const { title, message, isUrgent, targetUserId } = req.body;

        if (!title || !message) {
            return res.status(400).json({ message: 'Title and message are required' });
        }

        if (targetUserId) {
            await pool.execute(
                'INSERT INTO notifications (user_id, title, message, is_urgent) VALUES (?, ?, ?, ?)',
                [targetUserId, title, message, isUrgent ? 1 : 0]
            );
        } else {
            // Broadcast to all users using parameterized batching
            const [users] = await pool.execute('SELECT id FROM users');
            if (users.length > 0) {
                const placeholders = users.map(() => '(?, ?, ?, ?)').join(', ');
                const params = [];
                for (const u of users) {
                    params.push(u.id, title, message, isUrgent ? 1 : 0);
                }
                await pool.execute(
                    `INSERT INTO notifications (user_id, title, message, is_urgent) VALUES ${placeholders}`,
                    params
                );
            }
        }

        res.status(201).json({ message: 'Notification sent successfully' });
    } catch (error) {
        console.error('adminCreateNotification error:', error);
        res.status(500).json({ message: 'Failed to send notification' });
    }
};

module.exports = { getNotifications, markAsRead, markAllAsRead, createNotification, adminCreateNotification };
