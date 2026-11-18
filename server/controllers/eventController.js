const pool = require('../config/db');

// GET /api/events
const getEvents = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT id, title, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date, event_time, category, color, description, created_by, created_at 
             FROM academic_events 
             ORDER BY event_date ASC, event_time ASC`
        );
        res.json(rows);
    } catch (error) {
        console.error('getEvents error:', error);
        res.status(500).json({ message: 'Failed to fetch academic events' });
    }
};

// POST /api/events
const createEvent = async (req, res) => {
    try {
        const { title, event_date, event_time, category, color, description } = req.body;

        if (!title || !event_date) {
            return res.status(400).json({ message: 'Title and event date are required' });
        }

        const [result] = await pool.execute(
            `INSERT INTO academic_events (title, event_date, event_time, category, color, description, created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                title.trim(),
                event_date,
                event_time || '10:00 AM - 11:30 AM',
                category || 'Live Class',
                color || '#2563eb',
                description || '',
                req.user ? req.user.id : null
            ]
        );

        const [newEvent] = await pool.execute(
            `SELECT id, title, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date, event_time, category, color, description, created_by, created_at 
             FROM academic_events WHERE id = ?`,
            [result.insertId]
        );
        res.status(201).json(newEvent[0]);
    } catch (error) {
        console.error('createEvent error:', error);
        res.status(500).json({ message: 'Failed to create academic event' });
    }
};

// PUT /api/events/:id
const updateEvent = async (req, res) => {
    try {
        const { title, event_date, event_time, category, color, description } = req.body;
        const { id } = req.params;

        await pool.execute(
            `UPDATE academic_events 
             SET title = ?, event_date = ?, event_time = ?, category = ?, color = ?, description = ? 
             WHERE id = ?`,
            [title, event_date, event_time, category, color, description, id]
        );

        const [updated] = await pool.execute(
            `SELECT id, title, DATE_FORMAT(event_date, '%Y-%m-%d') AS event_date, event_time, category, color, description, created_by, created_at 
             FROM academic_events WHERE id = ?`,
            [id]
        );
        if (updated.length === 0) {
            return res.status(404).json({ message: 'Event not found' });
        }

        res.json(updated[0]);
    } catch (error) {
        console.error('updateEvent error:', error);
        res.status(500).json({ message: 'Failed to update event' });
    }
};

// DELETE /api/events/:id
const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.execute('DELETE FROM academic_events WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Event not found' });
        }

        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        console.error('deleteEvent error:', error);
        res.status(500).json({ message: 'Failed to delete event' });
    }
};

module.exports = {
    getEvents,
    createEvent,
    updateEvent,
    deleteEvent
};
