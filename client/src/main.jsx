import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './eduflow-theme.css';
import { AuthProvider } from './context/AuthContext';

// Register Service Worker for PWA (Progressive Web App)
if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
} else if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <AuthProvider>
            <App />
        </AuthProvider>
    </React.StrictMode>
);
