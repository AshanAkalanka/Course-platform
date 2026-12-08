import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import MaterialIcon from '../components/MaterialIcon';

const VerifyCertificate = () => {
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const verify = async () => {
            try {
                setLoading(true);
                setError('');
                const res = await api.get(`/progress/certificate/verify/${id}`);
                setResult(res.data);
            } catch (err) {
                setError(err.response?.data?.message || 'Certificate verification failed or certificate record not found.');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            void verify();
        }
    }, [id]);

    return (
        <main className="page verify-page" style={{ maxWidth: '800px', margin: '115px auto 40px auto', padding: '0 20px' }}>
            <div className="fade-up" style={{ textAlign: 'center', marginBottom: '32px' }}>
                <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <img src="/eduflow-favicon.png" alt="EduFlow" style={{ width: '36px', height: '36px' }} />
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1e3a8a' }}>EduFlow Online Academy</span>
                </Link>
                <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', margin: '8px 0' }}>Certificate Verification</h1>
                <p style={{ color: '#64748b' }}>Official credential validation registry</p>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                    <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                    <p style={{ color: '#64748b', marginTop: '16px' }}>Validating certificate credentials...</p>
                </div>
            ) : error ? (
                <div className="fade-up" style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '16px', padding: '32px', textAlign: 'center' }}>
                    <span style={{ color: '#ef4444', fontSize: '48px', display: 'block', marginBottom: '12px' }}>
                        <MaterialIcon name="cancel" filled />
                    </span>
                    <h2 style={{ color: '#991b1b', fontSize: '1.4rem', fontWeight: 700, margin: '0 0 8px' }}>Unverified Certificate</h2>
                    <p style={{ color: '#b91c1c', maxWidth: '500px', margin: '0 auto 20px' }}>{error}</p>
                    <p style={{ fontSize: '0.85rem', color: '#64748b', fontFamily: 'monospace' }}>Certificate Reference: {id}</p>
                    <Link to="/courses" className="btn-secondary" style={{ marginTop: '20px', display: 'inline-block' }}>
                        Browse Verified Courses
                    </Link>
                </div>
            ) : result ? (
                <div className="fade-up" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '24px', padding: '36px', boxShadow: '0 10px 30px rgba(0,0,0,0.06)' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#dcfce7', color: '#166534', padding: '6px 16px', borderRadius: '999px', fontWeight: 700, fontSize: '0.9rem', marginBottom: '24px' }}>
                        <MaterialIcon name="verified" filled /> Official & Authenticated Credential
                    </div>

                    <div style={{ borderLeft: '4px solid #2563eb', paddingLeft: '20px', marginBottom: '28px' }}>
                        <p style={{ color: '#64748b', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Recipient</p>
                        <h2 style={{ fontSize: '1.8rem', color: '#0f172a', fontWeight: 800, margin: '4px 0 0' }}>{result.studentName}</h2>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '28px' }}>
                        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
                            <p style={{ color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', margin: '0 0 4px' }}>Course Title</p>
                            <p style={{ fontWeight: 700, color: '#1e293b', margin: 0 }}>{result.courseTitle}</p>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
                            <p style={{ color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', margin: '0 0 4px' }}>Discipline</p>
                            <p style={{ fontWeight: 700, color: '#1e293b', margin: 0 }}>{result.courseCategory || 'Specialized Track'}</p>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
                            <p style={{ color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', margin: '0 0 4px' }}>Completion Date</p>
                            <p style={{ fontWeight: 700, color: '#1e293b', margin: 0 }}>
                                {new Date(result.issuedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
                            <p style={{ color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', margin: '0 0 4px' }}>Credential ID</p>
                            <p style={{ fontWeight: 700, color: '#1e293b', fontFamily: 'monospace', margin: 0 }}>{result.certificateId}</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '20px', flexWrap: 'wrap', gap: '12px' }}>
                        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Issued by EduFlow Academic Registry</span>
                        <Link to="/courses" className="btn-primary" style={{ textDecoration: 'none' }}>
                            Explore EduFlow Courses
                        </Link>
                    </div>
                </div>
            ) : null}
        </main>
    );
};

export default VerifyCertificate;
