const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

const {
    getConversations,
    getMessages,
    sendMessage,
    getOrCreateDirectConversation,
    createGroupConversation,
    getContacts,
    discoverGroups,
    joinGroup
} = require('../controllers/messageController');

const upload = require('../middleware/uploadMiddleware');

// Upload image attachment for chat
router.post('/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No image file uploaded' });
    }
    const relativePath = `/uploads/${req.file.filename}`;
    res.json({ url: relativePath, filename: req.file.filename });
});

// All messaging endpoints require authentication
router.use(authMiddleware);

// Get all active conversations for the user
router.get('/conversations', getConversations);

// Start direct chat or get existing
router.post('/conversations/direct', getOrCreateDirectConversation);

// Create group discussion
router.post('/conversations/group', createGroupConversation);

// Get messages for a conversation
router.get('/conversations/:id/messages', getMessages);

// Send message to conversation
router.post('/conversations/:id/messages', sendMessage);

// Join public group
router.post('/conversations/:id/join', joinGroup);

// Get contacts (instructors, faculty, students) to chat with
router.get('/contacts', getContacts);

// Discover group discussions
router.get('/discover-groups', discoverGroups);

module.exports = router;
