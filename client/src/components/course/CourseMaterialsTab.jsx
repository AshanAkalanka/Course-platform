import React from 'react';
import { FiFolder, FiFileText, FiDownload } from 'react-icons/fi';
import { getAssetUrl } from '../../utils/media';

const CourseMaterialsTab = ({ materials = [] }) => {
    if (!materials || materials.length === 0) return null;

    const getFileUrl = (path) => {
        if (!path) return '#';
        if (path.startsWith('http')) return path;
        return getAssetUrl(path);
    };

    return (
        <div style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '24px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <FiFolder size={18} color="#2563eb" />
                <h4 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
                    Course Materials & Resources
                </h4>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {materials.map((mat) => (
                    <div
                        key={mat.id}
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 16px',
                            background: '#f8fafc',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <FiFileText size={16} color="#475569" />
                            <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>{mat.title}</strong>
                        </div>
                        {mat.file_path && (
                            <a
                                href={getFileUrl(mat.file_path)}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                    fontSize: '0.8rem',
                                    color: '#2563eb',
                                    fontWeight: 600,
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}
                            >
                                <FiDownload size={13} /> Download
                            </a>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CourseMaterialsTab;
