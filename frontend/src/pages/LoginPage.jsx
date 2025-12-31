import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../state/AuthContext.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';

const LoginPage = () => {
  const { user, login, register } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (isRegister) await register(authForm);
      else await login(authForm.email, authForm.password);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-primary)',
        padding: '24px'
      }}
    >
      <div style={{ position: 'absolute', top: 24, right: 24 }}>
        <button
          className="btn-icon"
          onClick={toggleTheme}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? '☼' : '☾'}
        </button>
      </div>

      <div className="card" style={{ maxWidth: 480, width: '100%', padding: 48 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1 style={{ marginBottom: 12, fontSize: 32 }}>
            JOB TRACKER
          </h1>
          <h2 style={{ fontSize: 24, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
            {isRegister ? 'Create your account' : 'Welcome back!'}
          </h2>
          <p className="text-muted">
            {isRegister
              ? 'Start tracking your job applications today'
              : 'Sign in to continue your job search'}
          </p>
        </div>

        <form className="stack-vertical" onSubmit={handleAuth} style={{ gap: 20 }}>
          {isRegister && (
            <div>
              <label>Full Name</label>
              <input
                placeholder="Enter your full name"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                required
              />
            </div>
          )}

          <div>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="your.email@example.com"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              required
            />
          </div>

          <div>
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              required
              minLength={6}
            />
          </div>

          {error && <div className="error">{error}</div>}

          <button className="btn" type="submit" style={{ width: '100%', padding: '14px' }}>
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>

          <div style={{ textAlign: 'center', marginTop: 8 }}>
            <button
              type="button"
              className="btn ghost"
              style={{ width: '100%' }}
              onClick={() => {
                setError('');
                setIsRegister((p) => !p);
                setAuthForm({ name: '', email: '', password: '' });
              }}
            >
              {isRegister ? 'Already have an account? Sign in' : "New here? Create an account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
