const pool = require('../config/db');
const { broadcastToConversation, notifyUser } = require('../socket');
const { createNotification } = require('./notificationController');

/**
 * Get all conversations for current user (direct & group)
 */
const getConversations = async (req, res) => {
    try {
        const userId = req.user.id;

        const [conversations] = await pool.execute(`
            SELECT c.*,
                   cp.last_read_at,
                   (
                       SELECT COUNT(*) 
                       FROM chat_messages m 
                       WHERE m.conversation_id = c.id 
                         AND m.created_at > cp.last_read_at 
                         AND m.sender_id != ?
                   ) AS unread_count,
                   (
                       SELECT message_text 
                       FROM chat_messages 
                       WHERE conversation_id = c.id 
                       ORDER BY id DESC 
                       LIMIT 1
                   ) AS last_message,
                   (
                       SELECT created_at 
                       FROM chat_messages 
                       WHERE conversation_id = c.id 
                       ORDER BY id DESC 
                       LIMIT 1
                   ) AS last_message_at,
                   (
                       SELECT sender_id 
                       FROM chat_messages 
                       WHERE conversation_id = c.id 
                       ORDER BY id DESC 
                       LIMIT 1
                   ) AS last_sender_id
            FROM conversations c
            JOIN conversation_participants cp ON c.id = cp.conversation_id
            WHERE cp.user_id = ?
            ORDER BY COALESCE(last_message_at, c.updated_at) DESC
        `, [userId, userId]);

        if (conversations.length === 0) {
            return res.json([]);
        }

        // Populate participant details for each conversation
        for (const conv of conversations) {
            if (conv.type === 'direct') {
                const [[otherUser]] = await pool.execute(`
                    SELECT u.id, u.name, u.email, u.role, u.profile_image, u.headline
                    FROM conversation_participants cp
                    JOIN users u ON cp.user_id = u.id
                    WHERE cp.conversation_id = ? AND cp.user_id != ?
                    LIMIT 1
                `, [conv.id, userId]);

                conv.other_user = otherUser || {
                    id: 0,
                    name: 'Support Member',
                    role: 'admin',
                    email: 'support@eduflow.edu'
                };
            } else {
                const [participants] = await pool.execute(`
                    SELECT u.id, u.name, u.email, u.role, u.profile_image
                    FROM conversation_participants cp
                    JOIN users u ON cp.user_id = u.id
                    WHERE cp.conversation_id = ?
                    LIMIT 10
                `, [conv.id]);

                const [[countResult]] = await pool.execute(`
                    SELECT COUNT(*) AS total FROM conversation_participants WHERE conversation_id = ?
                `, [conv.id]);

                conv.participants = participants;
                conv.participant_count = countResult.total;
            }
        }

        res.json(conversations);
    } catch (error) {
        console.error('getConversations error:', error);
        res.status(500).json({ message: 'Failed to fetch conversations' });
    }
};

/**
 * Get messages for a specific conversation
 */
const getMessages = async (req, res) => {
    try {
        const conversationId = req.params.id;
        const userId = req.user.id;

        // Verify membership
        const [[participant]] = await pool.execute(`
            SELECT * FROM conversation_participants 
            WHERE conversation_id = ? AND user_id = ?
        `, [conversationId, userId]);

        if (!participant) {
            return res.status(403).json({ message: 'Access denied: You are not a member of this conversation' });
        }

        // Mark conversation as read for current user
        await pool.execute(`
            UPDATE conversation_participants 
            SET last_read_at = CURRENT_TIMESTAMP 
            WHERE conversation_id = ? AND user_id = ?
        `, [conversationId, userId]);

        // Fetch messages with sender profiles
        const [messages] = await pool.execute(`
            SELECT m.*, 
                   u.name AS sender_name, 
                   u.role AS sender_role, 
                   u.profile_image AS sender_avatar
            FROM chat_messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.conversation_id = ?
            ORDER BY m.id ASC
            LIMIT 300
        `, [conversationId]);

        res.json(messages);
    } catch (error) {
        console.error('getMessages error:', error);
        res.status(500).json({ message: 'Failed to fetch messages' });
    }
};

/**
 * Send a message to a conversation
 */
const sendMessage = async (req, res) => {
    try {
        const conversationId = req.params.id;
        const userId = req.user.id;
        const { text, attachmentUrl } = req.body;
        const msgText = (text || '').trim();

        if (!msgText && !attachmentUrl) {
            return res.status(400).json({ message: 'Message text or attachment is required' });
        }

        // Check membership
        const [[participant]] = await pool.execute(`
            SELECT * FROM conversation_participants 
            WHERE conversation_id = ? AND user_id = ?
        `, [conversationId, userId]);

        if (!participant) {
            return res.status(403).json({ message: 'You must be a member of this conversation to send messages' });
        }

        // Insert message
        const [result] = await pool.execute(`
            INSERT INTO chat_messages (conversation_id, sender_id, message_text, attachment_url)
            VALUES (?, ?, ?, ?)
        `, [conversationId, userId, msgText || 'Photo', attachmentUrl || null]);

        // Update conversation timestamp & sender last read
        await pool.execute(`
            UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?
        `, [conversationId]);

        await pool.execute(`
            UPDATE conversation_participants SET last_read_at = CURRENT_TIMESTAMP 
            WHERE conversation_id = ? AND user_id = ?
        `, [conversationId, userId]);

        // Fetch full message object with sender info
        const [[fullMessage]] = await pool.execute(`
            SELECT m.*, 
                   u.name AS sender_name, 
                   u.role AS sender_role, 
                   u.profile_image AS sender_avatar
            FROM chat_messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.id = ?
        `, [result.insertId]);

        // Broadcast to conversation room via Socket.IO
        broadcastToConversation(conversationId, 'new_message', fullMessage);

        // Notify other participants
        const [otherParticipants] = await pool.execute(`
            SELECT user_id FROM conversation_participants 
            WHERE conversation_id = ? AND user_id != ?
        `, [conversationId, userId]);

        for (const p of otherParticipants) {
            notifyUser(p.user_id, 'conversation_updated', {
                conversationId,
                lastMessage: fullMessage
            });
        }

        // Asynchronously check and trigger multi-agent admin auto-reply if student messaged admin
        if (msgText && req.user.role !== 'admin') {
            checkAndTriggerAdminAutoReply(conversationId, req.user, msgText);
        }

        res.status(201).json(fullMessage);
    } catch (error) {
        console.error('sendMessage error:', error);
        res.status(500).json({ message: 'Failed to send message' });
    }
};

/**
 * Multi-Agent Auto-Responder Webhook Invocation
 * If a non-admin messages an admin in a 1-on-1 direct conversation,
 * the EduFlow Admin Auto-Responder agent generates a helpful reply.
 */
const checkAndTriggerAdminAutoReply = async (conversationId, senderUser, text) => {
    try {
        // Verify conversation is direct and the other participant is an admin
        const [adminRows] = await pool.execute(`
            SELECT cp.user_id, u.name, u.role, u.profile_image
            FROM conversation_participants cp
            JOIN users u ON cp.user_id = u.id
            JOIN conversations c ON cp.conversation_id = c.id
            WHERE cp.conversation_id = ? AND cp.user_id != ? AND u.role = 'admin' AND c.type = 'direct'
            LIMIT 1
        `, [conversationId, senderUser.id]);

        if (adminRows.length === 0) return;
        const adminUser = adminRows[0];

        // Call FastAPI Multi-Agent Service
        const res = await fetch('http://127.0.0.1:8000/api/agent/auto-reply', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                inquiryText: text,
                studentId: senderUser.id,
                studentEmail: senderUser.email
            })
        });

        if (!res.ok) return;
        const data = await res.json();
        const replyText = data.replyText;
        if (!replyText || !replyText.trim()) return;

        // Insert the Admin Auto-Reply message into chat
        const [msgResult] = await pool.execute(`
            INSERT INTO chat_messages (conversation_id, sender_id, message_text)
            VALUES (?, ?, ?)
        `, [conversationId, adminUser.user_id, replyText.trim()]);

        await pool.execute('UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [conversationId]);

        const [[fullReply]] = await pool.execute(`
            SELECT m.*, 
                   u.name AS sender_name, 
                   u.role AS sender_role, 
                   u.profile_image AS sender_avatar
            FROM chat_messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.id = ?
        `, [msgResult.insertId]);

        // Broadcast over Socket.IO and send notification
        broadcastToConversation(conversationId, 'new_message', fullReply);
        notifyUser(senderUser.id, 'conversation_updated', {
            conversationId,
            lastMessage: fullReply
        });
        await createNotification(
            senderUser.id,
            'EduFlow Administration Reply',
            replyText.length > 90 ? replyText.substring(0, 90) + '...' : replyText,
            1
        );
        notifyUser(senderUser.id, 'new_notification', {
            title: 'EduFlow Administration Reply',
            message: replyText.length > 90 ? replyText.substring(0, 90) + '...' : replyText
        });
    } catch (err) {
        // Non-blocking if agent microservice is offline
    }
};

/**
 * Get or create a direct 1-on-1 conversation
 */
const getOrCreateDirectConversation = async (req, res) => {
    try {
        const userId = req.user.id;
        const { recipientId, initialMessage } = req.body;

        if (!recipientId) {
            return res.status(400).json({ message: 'Recipient ID is required' });
        }

        if (Number(recipientId) === Number(userId)) {
            return res.status(400).json({ message: 'Cannot start a direct conversation with yourself' });
        }

        const [[recipient]] = await pool.execute('SELECT id, name, role, email, profile_image FROM users WHERE id = ?', [recipientId]);
        if (!recipient) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if direct conversation already exists between these 2 users
        const [existing] = await pool.execute(`
            SELECT c.id
            FROM conversations c
            JOIN conversation_participants p1 ON c.id = p1.conversation_id AND p1.user_id = ?
            JOIN conversation_participants p2 ON c.id = p2.conversation_id AND p2.user_id = ?
            WHERE c.type = 'direct'
            LIMIT 1
        `, [userId, recipientId]);

        let conversationId;

        if (existing.length > 0) {
            conversationId = existing[0].id;
        } else {
            // Create new direct conversation
            const [cResult] = await pool.execute(`
                INSERT INTO conversations (type, created_by)
                VALUES ('direct', ?)
            `, [userId]);
            conversationId = cResult.insertId;

            // Add both participants
            await pool.execute(`
                INSERT INTO conversation_participants (conversation_id, user_id, role)
                VALUES (?, ?, 'member'), (?, ?, 'member')
            `, [conversationId, userId, conversationId, recipientId]);
        }

        // If initialMessage provided, send it
        if (initialMessage && initialMessage.trim()) {
            await pool.execute(`
                INSERT INTO chat_messages (conversation_id, sender_id, message_text)
                VALUES (?, ?, ?)
            `, [conversationId, userId, initialMessage.trim()]);

            // Notify recipient
            await createNotification(
                recipientId,
                `Message from ${req.user.name}`,
                initialMessage.trim().substring(0, 100),
                0
            );

            notifyUser(recipientId, 'conversation_updated', {
                conversationId
            });
        }

        res.json({
            conversationId,
            recipient
        });
    } catch (error) {
        console.error('getOrCreateDirectConversation error:', error);
        res.status(500).json({ message: 'Failed to start direct conversation' });
    }
};

/**
 * Create a new group discussion
 */
const createGroupConversation = async (req, res) => {
    try {
        const userId = req.user.id;
        const { title, description, participantIds, initialMessage } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Group title is required' });
        }

        // Enforce user rule: Students can only create groups with other students
        if (req.user.role === 'student' && Array.isArray(participantIds) && participantIds.length > 0) {
            const placeholders = participantIds.map(() => '?').join(',');
            const [selectedMembers] = await pool.query(
                `SELECT id, name, role FROM users WHERE id IN (${placeholders})`,
                participantIds
            );
            const nonStudent = selectedMembers.find((m) => m.role !== 'student');
            if (nonStudent) {
                return res.status(403).json({
                    message: `Students can only form groups with fellow students. ${nonStudent.name} is a ${nonStudent.role}.`
                });
            }
        }

        // Create group
        const [cResult] = await pool.execute(`
            INSERT INTO conversations (type, title, description, created_by)
            VALUES ('group', ?, ?, ?)
        `, [title.trim(), description || '', userId]);
        const conversationId = cResult.insertId;

        // Add creator as admin
        await pool.execute(`
            INSERT INTO conversation_participants (conversation_id, user_id, role)
            VALUES (?, ?, 'admin')
        `, [conversationId, userId]);

        // Add other selected participants
        if (Array.isArray(participantIds) && participantIds.length > 0) {
            for (const pid of participantIds) {
                if (Number(pid) !== Number(userId)) {
                    await pool.execute(`
                        INSERT IGNORE INTO conversation_participants (conversation_id, user_id, role)
                        VALUES (?, ?, 'member')
                    `, [conversationId, pid]);

                    notifyUser(pid, 'conversation_updated', { conversationId });
                }
            }
        }

        // Add system message
        await pool.execute(`
            INSERT INTO chat_messages (conversation_id, sender_id, message_text, is_system)
            VALUES (?, ?, ?, TRUE)
        `, [conversationId, userId, `${req.user.name} created the discussion group "${title.trim()}".`]);

        // Add initial message if provided
        if (initialMessage && initialMessage.trim()) {
            await pool.execute(`
                INSERT INTO chat_messages (conversation_id, sender_id, message_text)
                VALUES (?, ?, ?)
            `, [conversationId, userId, initialMessage.trim()]);
        }

        res.status(201).json({
            conversationId,
            message: 'Group discussion created successfully'
        });
    } catch (error) {
        console.error('createGroupConversation error:', error);
        res.status(500).json({ message: 'Failed to create group discussion' });
    }
};

/**
 * Get contacts list (instructors, faculty, students) for starting new chats
 */
const getContacts = async (req, res) => {
    try {
        const userId = req.user.id;

        const [users] = await pool.execute(`
            SELECT id, name, email, role, profile_image, headline
            FROM users
            WHERE id != ?
            ORDER BY FIELD(role, 'instructor', 'admin', 'student'), name ASC
        `, [userId]);

        res.json(users);
    } catch (error) {
        console.error('getContacts error:', error);
        res.status(500).json({ message: 'Failed to fetch contacts' });
    }
};

/**
 * Discover public group discussions
 */
const discoverGroups = async (req, res) => {
    try {
        const userId = req.user.id;

        const [groups] = await pool.execute(`
            SELECT c.*,
                   u.name AS creator_name,
                   (SELECT COUNT(*) FROM conversation_participants cp WHERE cp.conversation_id = c.id) AS member_count,
                   EXISTS(
                       SELECT 1 FROM conversation_participants cp 
                       WHERE cp.conversation_id = c.id AND cp.user_id = ?
                   ) AS is_member
            FROM conversations c
            JOIN users u ON c.created_by = u.id
            WHERE c.type = 'group'
            ORDER BY c.created_at DESC
        `, [userId]);

        res.json(groups);
    } catch (error) {
        console.error('discoverGroups error:', error);
        res.status(500).json({ message: 'Failed to discover group discussions' });
    }
};

/**
 * Join a public group discussion
 */
const joinGroup = async (req, res) => {
    try {
        const conversationId = req.params.id;
        const userId = req.user.id;

        const [[conv]] = await pool.execute('SELECT * FROM conversations WHERE id = ? AND type = "group"', [conversationId]);
        if (!conv) {
            return res.status(404).json({ message: 'Group discussion not found' });
        }

        await pool.execute(`
            INSERT IGNORE INTO conversation_participants (conversation_id, user_id, role)
            VALUES (?, ?, 'member')
        `, [conversationId, userId]);

        // Add system message
        const [sysResult] = await pool.execute(`
            INSERT INTO chat_messages (conversation_id, sender_id, message_text, is_system)
            VALUES (?, ?, ?, TRUE)
        `, [conversationId, userId, `${req.user.name} joined the discussion.`]);

        const [[fullSysMessage]] = await pool.execute(`
            SELECT m.*, u.name AS sender_name, u.role AS sender_role, u.profile_image AS sender_avatar
            FROM chat_messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.id = ?
        `, [sysResult.insertId]);

        broadcastToConversation(conversationId, 'new_message', fullSysMessage);

        res.json({ message: 'Joined group successfully', conversationId });
    } catch (error) {
        console.error('joinGroup error:', error);
        res.status(500).json({ message: 'Failed to join group discussion' });
    }
};

module.exports = {
    getConversations,
    getMessages,
    sendMessage,
    getOrCreateDirectConversation,
    createGroupConversation,
    getContacts,
    discoverGroups,
    joinGroup
};
