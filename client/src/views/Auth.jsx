import { useState, useEffect } from 'react';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/useAuth';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import Alert from '../components/Alert';
import { FiEye, FiEyeOff, FiLogIn, FiUserPlus } from 'react-icons/fi';

const Auth = () => {
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const requestedRole = searchParams.get('role') === 'instructor' ? 'instructor' : 'student';

    const [isLogin, setIsLogin] = useState(location.pathname === '/login');
    const [form, setForm] = useState({ name: '', email: '', password: '', role: requestedRole });
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        setIsLogin(location.pathname === '/login');
        if (location.pathname === '/register' && searchParams.get('role') === 'instructor') {
            setForm(prev => ({ ...prev, role: 'instructor' }));
        }
    }, [location.pathname, location.search]);

    const toggleMode = () => {
        setErrorMessage('');
        setForm({ name: '', email: '', password: '', role: isLogin ? requestedRole : 'student' });
        if (isLogin) {
            navigate('/register');
        } else {
            navigate('/login');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');

        try {
            const endpoint = isLogin ? '/auth/login' : '/auth/register';
            const payload = isLogin ? { email: form.email, password: form.password } : form;
            const res = await api.post(endpoint, payload);
            login(res.data);
            
            // Redirect instructors and admins straight to their workspace portal
            const userRole = res.data?.user?.role;
            if (userRole === 'instructor' || userRole === 'admin') {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (error) {
            setErrorMessage(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-minimal-root">
            <div className="auth-minimal-card fade-up">
                {/* Logo & Name Header */}
                <div className="auth-minimal-header">
                    <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
                        <img
                            src="/eduflow-favicon.png"
                            alt="EduFlow Logo"
                            style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'contain' }}
                        />
                        <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                            EDU<span style={{ color: '#f59e0b' }}>.</span>FLOW <span style={{ fontSize: '0.72rem', background: '#fef3c7', color: '#b45309', padding: '2px 7px', borderRadius: '4px', verticalAlign: 'middle', fontWeight: 700 }}>LMS</span>
                        </span>
                    </Link>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', margin: '14px 0 4px', letterSpacing: '-0.02em' }}>
                        {isLogin ? 'Sign in to your account' : 'Create your account'}
                    </h2>
                </div>

                <Alert type="error" message={errorMessage} />

                <form className="auth-minimal-form" onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="auth-rect-field">
                            <input
                                type="text"
                                placeholder="Full Name"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                                className="auth-rect-input"
                            />
                        </div>
                    )}

                    <div className="auth-rect-field">
                        <input
                            type="email"
                            placeholder="Email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            required
                            className="auth-rect-input"
                        />
                    </div>

                    <div className="auth-rect-field" style={{ position: 'relative' }}>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            required
                            className="auth-rect-input"
                            style={{ paddingRight: '42px' }}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="auth-rect-eye"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                        </button>
                    </div>

                    {!isLogin && (
                        <>
                            <div className="auth-rect-field">
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                    I am joining as:
                                </label>
                                <select
                                    value={form.role}
                                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                                    className="auth-rect-input"
                                    style={{ background: '#ffffff', cursor: 'pointer' }}
                                >
                                    <option value="student">Student / Learner</option>
                                    <option value="instructor">Instructor / Teacher</option>
                                </select>
                            </div>

                            {form.role === 'instructor' && (
                                <div className="auth-rect-field fade-up">
                                    <input
                                        type="text"
                                        placeholder="Professional Headline (e.g. Senior Cloud Engineer)"
                                        value={form.headline || ''}
                                        onChange={(e) => setForm({ ...form, headline: e.target.value })}
                                        className="auth-rect-input"
                                    />
                                </div>
                            )}
                        </>
                    )}

                    <div className="auth-rect-actions">
                        <button type="submit" className="auth-rect-btn-primary" disabled={loading}>
                            {isLogin ? <FiLogIn size={15} /> : <FiUserPlus size={15} />}
                            <span>{loading ? (isLogin ? 'Signing in...' : 'Creating...') : (isLogin ? 'Login' : 'Create account')}</span>
                        </button>
                        <button type="button" onClick={toggleMode} className="auth-rect-btn-secondary">
                            <span>{isLogin ? 'Create account' : 'Back to login'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Auth;
