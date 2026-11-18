const pool = require('../config/db');

const submitContactMessage = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Please provide a valid email address' });
        }

        await pool.execute(
            'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
            [name.trim(), email.trim().toLowerCase(), subject.trim(), message.trim()]
        );

        res.status(201).json({ message: 'Your message has been sent successfully. We will reply soon!' });
    } catch (error) {
        console.error('submitContactMessage error:', error);
        res.status(500).json({ message: 'Failed to send message' });
    }
};

const getContactMessages = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM contact_messages ORDER BY created_at DESC'
        );
        res.json(rows);
    } catch (error) {
        console.error('getContactMessages error:', error);
        res.status(500).json({ message: 'Failed to fetch messages' });
    }
};

const markMessageRead = async (req, res) => {
    try {
        await pool.execute(
            'UPDATE contact_messages SET is_read = TRUE WHERE id = ?',
            [req.params.id]
        );
        res.json({ message: 'Message marked as read' });
    } catch (error) {
        console.error('markMessageRead error:', error);
        res.status(500).json({ message: 'Failed to update message' });
    }
};

const deleteContactMessage = async (req, res) => {
    try {
        await pool.execute(
            'DELETE FROM contact_messages WHERE id = ?',
            [req.params.id]
        );
        res.json({ message: 'Message deleted successfully' });
    } catch (error) {
        console.error('deleteContactMessage error:', error);
        res.status(500).json({ message: 'Failed to delete message' });
    }
};

module.exports = {
    submitContactMessage,
    getContactMessages,
    markMessageRead,
    deleteContactMessage
};
