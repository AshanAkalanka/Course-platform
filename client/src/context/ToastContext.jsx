import React, { createContext, useContext, useState, useCallback } from 'react';
import { FiCheckCircle, FiAlertTriangle, FiInfo, FiX } from 'react-icons/fi';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback((message, type = 'success', duration = 3500) => {
        const id = Date.now() + Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }
    }, [removeToast]);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {/* Global Floating Toasts Portal */}
            <div
                style={{
                    position: 'fixed',
                    bottom: '24px',
                    right: '24px',
                    zIndex: 999999,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    pointerEvents: 'none'
                }}
            >
                {toasts.map((toast) => {
                    const isSuccess = toast.type === 'success';
                    const isError = toast.type === 'error';
                    const bgColor = isSuccess ? '#0f172a' : isError ? '#991b1b' : '#1e293b';
                    const iconColor = isSuccess ? '#34d399' : isError ? '#f87171' : '#60a5fa';
                    const Icon = isSuccess ? FiCheckCircle : isError ? FiAlertTriangle : FiInfo;

                    return (
                        <div
                            key={toast.id}
                            style={{
                                pointerEvents: 'auto',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '10px 18px 10px 14px',
                                borderRadius: '9999px',
                                background: bgColor,
                                color: '#ffffff',
                                fontSize: '0.86rem',
                                fontWeight: 600,
                                boxShadow: '0 12px 30px rgba(0,0,0,0.25), 0 2px 6px rgba(0,0,0,0.15)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                animation: 'toastSlideIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) both',
                                maxWidth: '420px'
                            }}
                        >
                            <span style={{ color: iconColor, display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                                <Icon size={18} />
                            </span>
                            <span style={{ flex: 1, lineHeight: 1.4 }}>{toast.message}</span>
                            <button
                                type="button"
                                onClick={() => removeToast(toast.id)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#94a3b8',
                                    cursor: 'pointer',
                                    padding: '2px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    borderRadius: '50%'
                                }}
                                aria-label="Close notification"
                            >
                                <FiX size={14} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        return {
            showToast: (msg) => {
                console.log('Toast:', msg);
            }
        };
    }
    return context;
};

export default ToastContext;
