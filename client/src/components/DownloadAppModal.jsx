import React, { useState, useEffect } from 'react';
import {
    FiDownload,
    FiX,
    FiMonitor,
    FiSmartphone,
    FiCheckCircle,
    FiExternalLink,
    FiShare2,
    FiPlusSquare
} from 'react-icons/fi';

const DownloadAppModal = ({ isOpen, onClose }) => {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [isInstalled, setIsInstalled] = useState(false);
    const [activeTab, setActiveTab] = useState('desktop');

    useEffect(() => {
        const handleBeforeInstallPrompt = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
        };

        const handleAppInstalled = () => {
            setIsInstalled(true);
            setDeferredPrompt(null);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.addEventListener('appinstalled', handleAppInstalled);

        if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
            setIsInstalled(true);
        }

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    if (!isOpen) return null;

    const handleInstallPWA = async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                setIsInstalled(true);
            }
            setDeferredPrompt(null);
        } else {
            alert('To install EduFlow:\n\n• On Chrome/Edge: Look for the Install icon in the address bar (top right)\n• Or select Menu (⋮) → "Install EduFlow" / "Add to Home screen"');
        }
    };

    const handleDownloadDesktopLauncher = () => {
        const urlContent = `[InternetShortcut]\nURL=${window.location.origin}\nIconIndex=0\n`;
        const blob = new Blob([urlContent], { type: 'application/octet-stream' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'EduFlow LMS.url';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
    };

    return (
        <div
            className="download-app-overlay fade-in"
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.65)',
                backdropFilter: 'blur(6px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 99999,
                padding: '16px',
                overflowY: 'auto'
            }}
        >
            <div
                className="download-app-modal"
                onClick={(e) => e.stopPropagation()}
                style={{
                    maxWidth: '430px',
                    width: '100%',
                    background: '#ffffff',
                    borderRadius: '18px',
                    padding: '20px 22px',
                    boxShadow: '0 20px 50px rgba(15, 23, 42, 0.28)',
                    position: 'relative',
                    margin: 'auto',
                    maxHeight: '88vh',
                    overflowY: 'auto',
                    border: '1px solid #e2e8f0'
                }}
            >
                {/* Compact Modal Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '10px',
                            background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#ffffff',
                            flexShrink: 0
                        }}>
                            <FiDownload size={18} />
                        </div>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '1.08rem', color: '#0f172a', fontWeight: 700, lineHeight: 1.2 }}>
                                Download EduFlow LMS
                            </h2>
                            <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                                Install as desktop or mobile app
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            background: '#f1f5f9',
                            border: 'none',
                            width: '30px',
                            height: '30px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: '#64748b'
                        }}
                        aria-label="Close"
                    >
                        <FiX size={15} />
                    </button>
                </div>

                {isInstalled ? (
                    <div style={{ textAlign: 'center', padding: '16px 14px', background: '#ecfdf5', borderRadius: '14px', border: '1px solid #a7f3d0', marginBottom: '16px' }}>
                        <FiCheckCircle size={32} color="#059669" style={{ marginBottom: '6px' }} />
                        <h3 style={{ margin: '0 0 4px', color: '#065f46', fontSize: '0.98rem' }}>EduFlow App is Installed</h3>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: '#047857' }}>
                            You are running the standalone app on your system.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Compact Device Tab Selector */}
                        <div style={{
                            display: 'flex',
                            gap: '4px',
                            background: '#f8fafc',
                            padding: '4px',
                            borderRadius: '9999px',
                            marginBottom: '14px',
                            border: '1px solid #e2e8f0'
                        }}>
                            <button
                                type="button"
                                onClick={() => setActiveTab('desktop')}
                                style={{
                                    flex: 1,
                                    padding: '6px 12px',
                                    borderRadius: '9999px',
                                    border: 'none',
                                    background: activeTab === 'desktop' ? '#ffffff' : 'transparent',
                                    color: activeTab === 'desktop' ? '#1e3a8a' : '#64748b',
                                    fontWeight: activeTab === 'desktop' ? 700 : 500,
                                    cursor: 'pointer',
                                    boxShadow: activeTab === 'desktop' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                    fontSize: '0.8rem'
                                }}
                            >
                                <FiMonitor size={14} /> Desktop (PC / Mac)
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('mobile')}
                                style={{
                                    flex: 1,
                                    padding: '6px 12px',
                                    borderRadius: '9999px',
                                    border: 'none',
                                    background: activeTab === 'mobile' ? '#ffffff' : 'transparent',
                                    color: activeTab === 'mobile' ? '#1e3a8a' : '#64748b',
                                    fontWeight: activeTab === 'mobile' ? 700 : 500,
                                    cursor: 'pointer',
                                    boxShadow: activeTab === 'mobile' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                    fontSize: '0.8rem'
                                }}
                            >
                                <FiSmartphone size={14} /> Mobile (Android / iOS)
                            </button>
                        </div>

                        {activeTab === 'desktop' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <div style={{
                                    padding: '12px 14px',
                                    background: '#f0fdf4',
                                    borderRadius: '12px',
                                    border: '1px solid #bbf7d0',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '8px'
                                }}>
                                    <div>
                                        <strong style={{ display: 'block', color: '#166534', fontSize: '0.88rem' }}>
                                            1-Click Progressive Web App Install
                                        </strong>
                                        <span style={{ fontSize: '0.75rem', color: '#15803d', lineHeight: 1.4, display: 'block' }}>
                                            Installs directly into Chrome / Edge as a standalone desktop app
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        className="btn-primary"
                                        onClick={handleInstallPWA}
                                        style={{
                                            borderRadius: '8px',
                                            padding: '7px 16px',
                                            fontSize: '0.8rem',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '6px',
                                            width: '100%'
                                        }}
                                    >
                                        <FiDownload size={14} /> Install Web App
                                    </button>
                                </div>

                                <div style={{
                                    padding: '12px 14px',
                                    background: '#f8fafc',
                                    borderRadius: '12px',
                                    border: '1px solid #e2e8f0',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '8px'
                                }}>
                                    <div>
                                        <strong style={{ display: 'block', color: '#1e293b', fontSize: '0.88rem' }}>
                                            Download Desktop Shortcut (.url)
                                        </strong>
                                        <span style={{ fontSize: '0.75rem', color: '#64748b', lineHeight: 1.4, display: 'block' }}>
                                            1-click desktop launcher icon for quick access anytime
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        onClick={handleDownloadDesktopLauncher}
                                        style={{
                                            borderRadius: '8px',
                                            padding: '7px 16px',
                                            fontSize: '0.8rem',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '6px',
                                            width: '100%'
                                        }}
                                    >
                                        <FiExternalLink size={14} /> Download Launcher
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem', color: '#334155' }}>
                                <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                    <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '5px', borderRadius: '6px', display: 'flex', flexShrink: 0 }}>
                                        <FiShare2 size={14} />
                                    </span>
                                    <div style={{ lineHeight: 1.45 }}>
                                        <strong style={{ display: 'block', color: '#0f172a', marginBottom: '2px', fontSize: '0.82rem' }}>iOS / Safari</strong>
                                        Tap <strong>Share</strong> in Safari, then tap <strong>"Add to Home Screen"</strong>.
                                    </div>
                                </div>
                                <div style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                    <span style={{ background: '#dcfce7', color: '#166534', padding: '5px', borderRadius: '6px', display: 'flex', flexShrink: 0 }}>
                                        <FiPlusSquare size={14} />
                                    </span>
                                    <div style={{ lineHeight: 1.45 }}>
                                        <strong style={{ display: 'block', color: '#0f172a', marginBottom: '2px', fontSize: '0.82rem' }}>Android / Chrome</strong>
                                        Tap <strong>Menu (⋮)</strong> at top right, then select <strong>"Install app"</strong>.
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}

                <div style={{ marginTop: '14px', textAlign: 'center' }}>
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn-ghost"
                        style={{ borderRadius: '9999px', padding: '5px 18px', fontSize: '0.78rem', color: '#64748b' }}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DownloadAppModal;
