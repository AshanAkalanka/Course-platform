import React, { useRef } from 'react';
import MaterialIcon from './MaterialIcon';

const CertificateModal = ({ open, onClose, certificate }) => {
    const certRef = useRef(null);

    if (!open || !certificate) return null;

    const handlePrint = () => {
        window.print();
    };

    const formattedDate = certificate.completionDate
        ? new Date(certificate.completionDate).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
          })
        : new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
          });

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
                className="certificate-modal-container"
                onClick={(e) => e.stopPropagation()}
                style={{
                    maxWidth: '850px',
                    width: '95%',
                    background: '#ffffff',
                    borderRadius: '24px',
                    padding: '28px',
                    boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
                    position: 'relative',
                    margin: 'auto',
                    maxHeight: '92vh',
                    overflowY: 'auto'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }} className="cert-no-print">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ color: '#059669', display: 'flex' }}><MaterialIcon name="verified" filled /></span>
                        <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#1e293b' }}>Verified Course Certificate</h3>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                            type="button"
                            className="btn-primary"
                            onClick={handlePrint}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', fontSize: '0.9rem' }}
                        >
                            <MaterialIcon name="print" /> Print / Save PDF
                        </button>
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={onClose}
                            style={{ padding: '8px 14px', fontSize: '0.9rem' }}
                        >
                            <MaterialIcon name="close" /> Close
                        </button>
                    </div>
                </div>

                {/* Printable Certificate Frame */}
                <div
                    ref={certRef}
                    className="certificate-frame"
                    style={{
                        border: '8px double #1e3a8a',
                        padding: '40px 32px',
                        textAlign: 'center',
                        background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)',
                        borderRadius: '8px',
                        position: 'relative',
                        color: '#1e293b'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        <img src="/eduflow-favicon.png" alt="EduFlow Logo" style={{ width: '38px', height: '38px' }} />
                        <span style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '0.05em', color: '#1e3a8a' }}>
                            EduFlow Online Academy
                        </span>
                    </div>

                    <p style={{ textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '0.85rem', color: '#64748b', margin: '4px 0 16px', fontWeight: 700 }}>
                        Certificate of Completion
                    </p>

                    <p style={{ fontStyle: 'italic', color: '#475569', fontSize: '1.05rem', margin: '0 0 12px' }}>
                        This is proudly presented to
                    </p>

                    <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: '#0f172a', margin: '8px 0 16px', fontFamily: 'serif' }}>
                        {certificate.studentName || 'Accomplished Learner'}
                    </h1>

                    <p style={{ maxWidth: '600px', margin: '0 auto 16px', color: '#475569', lineHeight: 1.6 }}>
                        for demonstrating outstanding dedication and successfully completing all lessons and requirements for
                    </p>

                    <h2 style={{ fontSize: '1.6rem', color: '#2563eb', fontWeight: 700, margin: '8px 0 24px' }}>
                        {certificate.courseTitle}
                    </h2>

                    <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', marginTop: '36px', borderTop: '1px solid #cbd5e1', paddingTop: '20px' }}>
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontWeight: 700, color: '#1e293b', margin: '0 0 4px', fontSize: '0.95rem' }}>{formattedDate}</p>
                            <p style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date Issued</p>
                        </div>

                        <div style={{ textAlign: 'center' }}>
                            <div style={{ display: 'inline-flex', padding: '6px 12px', background: '#dcfce7', borderRadius: '999px', color: '#166534', fontWeight: 700, fontSize: '0.82rem', gap: '4px', alignItems: 'center' }}>
                                <MaterialIcon name="verified" filled style={{ fontSize: '16px' }} /> Verified & Complete
                            </div>
                            <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '4px 0 0', fontFamily: 'monospace' }}>
                                ID: {certificate.certificateId}
                            </p>
                            <a
                                href={`/verify/${certificate.certificateId}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{ fontSize: '0.75rem', color: '#2563eb', textDecoration: 'underline', marginTop: '2px', display: 'inline-block' }}
                            >
                                Public Verification Page ↗
                            </a>
                        </div>

                        <div style={{ textAlign: 'center' }}>
                            <p style={{ fontFamily: 'cursive', fontSize: '1.3rem', color: '#1e3a8a', margin: '0 0 4px' }}>EduFlow Academic Board</p>
                            <p style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Authorized Signature</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CertificateModal;
