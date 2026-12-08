const pool = require('../config/db');
const { createNotification } = require('./notificationController');
const { broadcastToConversation, notifyUser } = require('../socket');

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

        const [result] = await pool.execute(
            'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
            [name.trim(), email.trim().toLowerCase(), subject.trim(), message.trim()]
        );
        const contactId = result.insertId;

        // Asynchronously trigger Admin Auto-Responder multi-agent in background
        try {
            fetch('http://127.0.0.1:8000/api/agent/auto-reply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    inquiryText: `Subject: ${subject}\n\nMessage: ${message}`,
                    studentEmail: email.trim().toLowerCase(),
                    contactId: contactId
                })
            }).catch(err => {
                // Non-blocking if agent microservice is offline
            });
        } catch (_) {}

        res.status(201).json({ message: 'Your message has been sent successfully. We will reply soon!' });
    } catch (error) {
        console.error('submitContactMessage error:', error);
        res.status(500).json({ message: 'Failed to send message' });
    }
};

const getContactMessages = async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT cm.*, 
                   u.name AS replied_by_name,
                   (SELECT id FROM users WHERE email = cm.email LIMIT 1) AS registered_user_id
            FROM contact_messages cm
            LEFT JOIN users u ON cm.replied_by = u.id
            ORDER BY cm.created_at DESC
        `);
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

/**
 * Admin reply to a user message received from the contact form.
 * Creates an in-app email-style notification and links or creates a real-time chat conversation!
 */
const replyContactMessage = async (req, res) => {
    try {
        const contactId = req.params.id;
        const adminId = req.user.id;
        const { replyText } = req.body;

        if (!replyText || !replyText.trim()) {
            return res.status(400).json({ message: 'Reply text cannot be empty' });
        }

        const [[contactMsg]] = await pool.execute('SELECT * FROM contact_messages WHERE id = ?', [contactId]);
        if (!contactMsg) {
            return res.status(404).json({ message: 'Contact message not found' });
        }

        // Check if there is an existing user account matching this email
        const [[targetUser]] = await pool.execute(
            'SELECT id, name, email, role FROM users WHERE LOWER(email) = ?',
            [contactMsg.email.trim().toLowerCase()]
        );

        let conversationId = contactMsg.conversation_id;

        if (targetUser) {
            // Check if conversation exists
            if (!conversationId) {
                // Find or create direct conversation
                const [existingConv] = await pool.execute(`
                    SELECT c.id FROM conversations c
                    JOIN conversation_participants p1 ON c.id = p1.conversation_id AND p1.user_id = ?
                    JOIN conversation_participants p2 ON c.id = p2.conversation_id AND p2.user_id = ?
                    WHERE c.type = 'direct'
                    LIMIT 1
                `, [adminId, targetUser.id]);

                if (existingConv.length > 0) {
                    conversationId = existingConv[0].id;
                } else {
                    const [cResult] = await pool.execute(`
                        INSERT INTO conversations (type, created_by, related_contact_id)
                        VALUES ('direct', ?, ?)
                    `, [adminId, contactId]);
                    conversationId = cResult.insertId;

                    await pool.execute(`
                        INSERT INTO conversation_participants (conversation_id, user_id, role)
                        VALUES (?, ?, 'admin'), (?, ?, 'member')
                    `, [conversationId, adminId, conversationId, targetUser.id]);

                    // Add original inquiry as context message
                    await pool.execute(`
                        INSERT INTO chat_messages (conversation_id, sender_id, message_text, is_system)
                        VALUES (?, ?, ?, TRUE)
                    `, [
                        conversationId,
                        targetUser.id,
                        `Inquiry from Contact Form regarding "${contactMsg.subject}":\n"${contactMsg.message}"`
                    ]);
                }
            }

            // Add the Admin's reply into the chat thread
            const [replyMsgResult] = await pool.execute(`
                INSERT INTO chat_messages (conversation_id, sender_id, message_text)
                VALUES (?, ?, ?)
            `, [conversationId, adminId, replyText.trim()]);

            // Update conversation timestamp
            await pool.execute('UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [conversationId]);

            // Create notification for the user (formatted like an email notification)
            const notificationTitle = `📧 Support Reply: ${contactMsg.subject}`;
            const notificationBody = `Admin ${req.user.name} replied to your inquiry: "${replyText.trim().substring(0, 100)}..." Click to continue chat.`;

            await createNotification(targetUser.id, notificationTitle, notificationBody, 1);

            // Fetch full message to broadcast over socket
            const [[fullReply]] = await pool.execute(`
                SELECT m.*, u.name AS sender_name, u.role AS sender_role, u.profile_image AS sender_avatar
                FROM chat_messages m
                JOIN users u ON m.sender_id = u.id
                WHERE m.id = ?
            `, [replyMsgResult.insertId]);

            broadcastToConversation(conversationId, 'new_message', fullReply);
            notifyUser(targetUser.id, 'conversation_updated', {
                conversationId,
                lastMessage: fullReply
            });
            notifyUser(targetUser.id, 'new_notification', {
                title: notificationTitle,
                message: notificationBody
            });
        }

        // Update contact_messages record
        await pool.execute(`
            UPDATE contact_messages 
            SET reply_text = ?, replied_by = ?, replied_at = CURRENT_TIMESTAMP, is_read = 1, conversation_id = ?
            WHERE id = ?
        `, [replyText.trim(), adminId, conversationId || null, contactId]);

        res.json({
            message: 'Reply sent successfully. In-app email notification and chat thread updated.',
            conversationId,
            replied_at: new Date()
        });
    } catch (error) {
        console.error('replyContactMessage error:', error);
        res.status(500).json({ message: 'Failed to reply to contact message' });
    }
};

module.exports = {
    submitContactMessage,
    getContactMessages,
    markMessageRead,
    deleteContactMessage,
    replyContactMessage
};
