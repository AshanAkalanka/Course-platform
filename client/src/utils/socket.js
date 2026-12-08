import { io } from 'socket.io-client';

let socket = null;

export const getSocket = (token) => {
    if (!token) {
        if (socket) {
            socket.disconnect();
            socket = null;
        }
        return null;
    }

    if (!socket || socket.disconnected) {
        const socketUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
        socket = io(socketUrl, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000
        });
    }

    return socket;
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};
