import React, { useState, useEffect } from 'react';
import MaterialIcon from './MaterialIcon';
import {
    FiDownload,
    FiMonitor,
    FiSmartphone,
    FiCheckCircle,
    FiX,
    FiExternalLink,
    FiShare2,
    FiPlusSquare
} from 'react-icons/fi';

const DownloadAppModal = ({ open, onClose }) => {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [isInstalled, setIsInstalled] = useState(false);
    const [activeTab, setActiveTab] = useState('desktop'); // 'desktop' | 'mobile'

    useEffect(() => {
        const handleBeforeInstall = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };

        const handleAppInstalled = () => {
            setIsInstalled(true);
            setDeferredPrompt(null);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);
        window.addEventListener('appinstalled', handleAppInstalled);

        // Check if already running in standalone mode (installed PWA)
        if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
            setIsInstalled(true);
        }

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    if (!open) return null;

    const handleInstallPWA = async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                setIsInstalled(true);
            }
            setDeferredPrompt(null);
        } else {
            // If beforeinstallprompt hasn't fired or is not supported (e.g. desktop Chrome button in URL bar)
            alert("To install EduFlow as a Desktop Web App:\n\n1. Look at the right side of your browser address bar for the 'Install EduFlow' icon ⊕.\n2. Or click the browser 3 dots menu ⋮ > 'Install EduFlow' or 'Save and share > Install as app'.");
        }
    };

    const handleDownloadDesktopLauncher = () => {
        const appUrl = window.location.origin;
        // Generate an Internet Shortcut (.url) for Windows that launches the app
        const urlContent = `[InternetShortcut]\r\nURL=${appUrl}\r\nIconIndex=0\r\nIconFile=${appUrl}/eduflow-favicon.png\r\nHotKey=0\r\n[{000214A0-0000-0000-C000-000000000046}]\r\nProp3=19,0\r\n[InternetShortcut.A]\r\n`;
        const blob = new Blob([urlContent], { type: 'application/octet-stream' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'EduFlow LMS.url';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(a.href);
    };

    return (
        <div
            className="admin-modal-overlay"
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                background: 'rgba(15, 23, 42, 0.65)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 99999,
                padding: '20px',
                overflowY: 'auto'
            }}
        >
            <div
                className="download-app-modal"
                onClick={(e) => e.stopPropagation()}
                style={{
                    maxWidth: '560px',
                    width: '94%',
                    background: '#ffffff',
                    borderRadius: '24px',
                    padding: '32px 28px',
                    boxShadow: '0 25px 60px rgba(15, 23, 42, 0.35)',
                    position: 'relative',
                    margin: 'auto',
                    maxHeight: '90vh',
                    overflowY: 'auto'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '16px', background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                            <FiDownload size={24} />
                        </div>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '1.35rem', color: '#0f172a', fontWeight: 700 }}>Download EduFlow LMS</h2>
                            <p style={{ margin: '2px 0 0', fontSize: '0.86rem', color: '#64748b' }}>Install as a desktop or mobile app for instant access</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        style={{ background: '#f1f5f9', border: 'none', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b' }}
                        aria-label="Close"
                    >
                        <FiX size={18} />
                    </button>
                </div>

                {isInstalled ? (
                    <div style={{ textAlign: 'center', padding: '24px 16px', background: '#ecfdf5', borderRadius: '18px', border: '1px solid #a7f3d0', marginBottom: '20px' }}>
                        <FiCheckCircle size={40} color="#059669" style={{ marginBottom: '8px' }} />
                        <h3 style={{ margin: '0 0 6px', color: '#065f46' }}>EduFlow Web App is Installed!</h3>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#047857' }}>
                            You are running the standalone app or have installed it on your system.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Device Tab Selector */}
                        <div style={{ display: 'flex', gap: '8px', background: '#f8fafc', padding: '6px', borderRadius: '9999px', marginBottom: '24px', border: '1px solid #e2e8f0' }}>
                            <button
                                type="button"
                                onClick={() => setActiveTab('desktop')}
                                style={{
                                    flex: 1,
                                    padding: '8px 16px',
                                    borderRadius: '9999px',
                                    border: 'none',
                                    background: activeTab === 'desktop' ? '#ffffff' : 'transparent',
                                    color: activeTab === 'desktop' ? '#1e3a8a' : '#64748b',
                                    fontWeight: activeTab === 'desktop' ? 700 : 500,
                                    cursor: 'pointer',
                                    boxShadow: activeTab === 'desktop' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px',
                                    fontSize: '0.88rem'
                                }}
                            >
                                <FiMonitor size={16} /> Desktop (Windows / Mac)
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('mobile')}
                                style={{
                                    flex: 1,
                                    padding: '8px 16px',
                                    borderRadius: '9999px',
                                    border: 'none',
                                    background: activeTab === 'mobile' ? '#ffffff' : 'transparent',
                                    color: activeTab === 'mobile' ? '#1e3a8a' : '#64748b',
                                    fontWeight: activeTab === 'mobile' ? 700 : 500,
                                    cursor: 'pointer',
                                    boxShadow: activeTab === 'mobile' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px',
                                    fontSize: '0.88rem'
                                }}
                            >
                                <FiSmartphone size={16} /> Mobile (Android / iOS)
                            </button>
                        </div>

                        {activeTab === 'desktop' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <div style={{ padding: '16px 20px', background: '#f0fdf4', borderRadius: '16px', border: '1px solid #bbf7d0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                                        <div>
                                            <strong style={{ display: 'block', color: '#166534', fontSize: '0.98rem' }}>1-Click Progressive Web App Install</strong>
                                            <span style={{ fontSize: '0.84rem', color: '#15803d' }}>Installs directly into Chrome / Edge as a standalone desktop app</span>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-primary"
                                            onClick={handleInstallPWA}
                                            style={{ borderRadius: '9999px', padding: '10px 22px', fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                                        >
                                            <FiDownload /> Install Web App
                                        </button>
                                    </div>
                                </div>

                                <div style={{ padding: '16px 20px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                                        <div>
                                            <strong style={{ display: 'block', color: '#1e293b', fontSize: '0.98rem' }}>Download Desktop Shortcut (.url)</strong>
                                            <span style={{ fontSize: '0.84rem', color: '#64748b' }}>Download a desktop launcher icon for 1-click access anytime</span>
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-secondary"
                                            onClick={handleDownloadDesktopLauncher}
                                            style={{ borderRadius: '9999px', padding: '10px 20px', fontSize: '0.88rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                                        >
                                            <FiExternalLink /> Download Launcher
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', color: '#334155' }}>
                                <div style={{ padding: '14px 18px', background: '#f8fafc', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                    <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '6px', borderRadius: '8px', display: 'flex' }}><FiShare2 size={18} /></span>
                                    <div>
                                        <strong style={{ display: 'block', color: '#0f172a', marginBottom: '2px' }}>iOS / Safari</strong>
                                        Tap the <strong>Share</strong> button at the bottom of Safari, scroll down, and select <strong>"Add to Home Screen"</strong>.
                                    </div>
                                </div>
                                <div style={{ padding: '14px 18px', background: '#f8fafc', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                    <span style={{ background: '#dcfce7', color: '#166534', padding: '6px', borderRadius: '8px', display: 'flex' }}><FiPlusSquare size={18} /></span>
                                    <div>
                                        <strong style={{ display: 'block', color: '#0f172a', marginBottom: '2px' }}>Android / Chrome</strong>
                                        Tap the <strong>three dots menu (⋮)</strong> at the top right, then tap <strong>"Install app"</strong> or <strong>"Add to Home Screen"</strong>.
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}

                <div style={{ marginTop: '24px', textAlign: 'center' }}>
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn-ghost"
                        style={{ borderRadius: '9999px', padding: '8px 24px', fontSize: '0.88rem' }}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DownloadAppModal;
