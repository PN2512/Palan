import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from './api';
import myLogo from './assets/logo.png';
import './Login.css';

const GOOGLE_CLIENT_ID = "277186421866-i33ic2jh6e2se2nvn68crsudskl6d0ln.apps.googleusercontent.com";

const Login = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const googleInitialized = useRef(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);
        try {
            const response = await API.post('/api/auth/login', { email, password });
            const data = response.data;
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userName', data.user?.name || data.name || 'User');
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password');
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        const initGoogle = () => {
            if (!window.google?.accounts?.id || googleInitialized.current) return false;
            googleInitialized.current = true;

            window.google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: async (response) => {
                    setError('');
                    try {
                        const res = await API.post('/api/auth/google', { credential: response.credential });
                        const data = res.data;
                        localStorage.setItem('authToken', data.token);
                        localStorage.setItem('userName', data.user?.name || data.name || 'User');
                        navigate('/dashboard');
                    } catch (err) {
                        setError(err.response?.data?.message || 'Google authentication failed on server.');
                    }
                }
            });

            const btnContainer = document.getElementById('google-signin-btn');
            if (btnContainer) {
                btnContainer.innerHTML = '';
                window.google.accounts.id.renderButton(btnContainer, {
                    theme: 'outline',
                    size: 'large',
                    width: 260,
                    text: 'continue_with'
                });
            }
            return true;
        };

        if (!initGoogle()) {
            const interval = setInterval(() => {
                if (initGoogle()) clearInterval(interval);
            }, 250);
            return () => clearInterval(interval);
        }
    }, [navigate]);

    return (
        <div className="login-wrapper">
            <div className="palan-card">
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '6px' }}>
                        <img
                            src={myLogo}
                            alt="Palan Logo"
                            style={{
                                width: '46px',
                                height: '46px',
                                objectFit: 'cover',
                                borderRadius: '50%',
                                filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.3))'
                            }}
                        />
                        <h2 style={{ color: '#ffffff', fontSize: '28px', fontWeight: '700', margin: 0, letterSpacing: '0.5px' }}>
                            Welcome Back
                        </h2>
                    </div>
                    <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13px', margin: 0 }}>
                        Sign in to manage your pets and care schedules 🐾
                    </p>
                </div>

                {error && (
                    <div style={{
                        background: 'rgba(239, 68, 68, 0.18)',
                        border: '1px solid rgba(239, 68, 68, 0.4)',
                        color: '#fecaca',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        marginBottom: '16px',
                        fontSize: '14px',
                        textAlign: 'center'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="palan-input-group">
                    <input
                        type="email"
                        placeholder="Email address"
                        className="palan-input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        className="palan-input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button type="submit" className="palan-btn-login" disabled={isSubmitting}>
                        {isSubmitting ? 'Signing In...' : 'Sign In'}
                    </button>
                </form>

                <div className="palan-divider">OR</div>

                <div id="google-signin-btn" style={{ display: 'flex', justifyContent: 'center', width: '100%' }}></div>

                <p style={{ textAlign: 'center', fontSize: '13px', color: 'rgba(255,255,255,0.65)', marginTop: '24px' }}>
                    Don't have an account?{' '}
                    <Link to="/signup" style={{ color: '#ffffff', textDecoration: 'underline', fontWeight: '500' }}>
                        Sign Up
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
