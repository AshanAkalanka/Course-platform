const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io = null;

const initSocket = (httpServer, allowedOrigins = []) => {
    io = new Server(httpServer, {
        cors: {
            origin: function (origin, callback) {
                if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
                    callback(null, true);
                } else {
                    callback(new Error('Not allowed by CORS'));
                }
            },
            credentials: true
        }
    });

    // JWT Authentication Middleware for Socket Connections
    io.use((socket, next) => {
        try {
            const token =
                socket.handshake.auth?.token ||
                (socket.handshake.headers?.authorization && socket.handshake.headers.authorization.split(' ')[1]) ||
                socket.handshake.query?.token;

            if (!token) {
                return next(new Error('Authentication error: No token provided'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.user = decoded;
            next();
        } catch (err) {
            console.error('Socket authentication failed:', err.message);
            next(new Error('Authentication error: Invalid or expired token'));
        }
    });

    io.on('connection', (socket) => {
        const userId = socket.user?.id;
        if (userId) {
            // Join personal room for real-time notifications & new chat invites
            socket.join(`user_${userId}`);
        }

        // Join conversation room
        socket.on('join_conversation', (conversationId) => {
            if (conversationId) {
                socket.join(`conversation_${conversationId}`);
            }
        });

        // Leave conversation room
        socket.on('leave_conversation', (conversationId) => {
            if (conversationId) {
                socket.leave(`conversation_${conversationId}`);
            }
        });

        // Real-time typing indicators
        socket.on('typing', ({ conversationId, isTyping }) => {
            if (conversationId) {
                socket.to(`conversation_${conversationId}`).emit('user_typing', {
                    conversationId,
                    userId: socket.user?.id,
                    userName: socket.user?.name,
                    isTyping
                });
            }
        });

        socket.on('disconnect', () => {
            // Clean disconnect
        });
    });

    return io;
};

const getIO = () => {
    return io;
};

const notifyUser = (userId, event, payload) => {
    if (io) {
        io.to(`user_${userId}`).emit(event, payload);
    }
};

const broadcastToConversation = (conversationId, event, payload) => {
    if (io) {
        io.to(`conversation_${conversationId}`).emit(event, payload);
    }
};

module.exports = {
    initSocket,
    getIO,
    notifyUser,
    broadcastToConversation
};
