import React, { useState } from 'react';
import { verifyPassword } from '../../utils/crypto';

export default function AdminLogin({ db, onLoginSuccess, onBackToSite }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const auth = db?.auth || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setChecking(true);
    try {
      const cleanUser = username.trim();
      if (!cleanUser || !password) {
        setError('Please enter both username and password.');
        setChecking(false);
        return;
      }

      const userMatches =
        cleanUser.toLowerCase() === (auth.username || 'admin').toLowerCase() ||
        cleanUser.toLowerCase() === (auth.email || '').toLowerCase();

      const passValid = await verifyPassword(password, auth);

      if (userMatches && passValid) {
        onLoginSuccess();
      } else {
        setError('Invalid username or password against current JSON database.');
      }
    } catch {
      setError('Authentication check failed.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="admin-shell">
      <div className="admin-login-wrapper">
        <div className="admin-login-card">
          <div className="admin-login-badge">
            <i className="fas fa-shield-halved" /> Frontend JSON CMS
          </div>
          <h1>Admin Control Center</h1>
          <p className="admin-login-sub">
            Sign in to manage all portfolio fields, upload images, edit resume PDF data,
            update credentials, and export your JSON database — zero backend required.
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="admin-field">
              <label htmlFor="adminUser">Username or Email</label>
              <input
                id="adminUser"
                type="text"
                className="admin-input"
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>

            <div className="admin-field">
              <label htmlFor="adminPass">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="adminPass"
                  type={showPass ? 'text' : 'password'}
                  className="admin-input"
                  style={{ paddingRight: 42 }}
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-soft)',
                    cursor: 'pointer'
                  }}
                  title={showPass ? 'Hide password' : 'Show password'}
                >
                  <i className={`fas ${showPass ? 'fa-eye-slash' : 'fa-eye'}`} />
                </button>
              </div>
            </div>

            {error && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#ef4444',
                  fontSize: '.82rem',
                  fontWeight: 600
                }}
              >
                <i className="fas fa-circle-exclamation" style={{ marginRight: 6 }} />
                {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 4, flexWrap: 'wrap' }}>
              <button type="submit" className="admin-btn primary" style={{ flex: 1 }} disabled={checking}>
                <i className={`fas ${checking ? 'fa-spinner fa-spin' : 'fa-right-to-bracket'}`} />{' '}
                {checking ? 'Verifying...' : 'Sign In to Admin'}
              </button>
              <button type="button" className="admin-btn" onClick={onBackToSite}>
                <i className="fas fa-arrow-left" /> Portfolio
              </button>
            </div>
          </form>

          {auth.username === 'admin' && auth.salt === 'mk-portfolio-2026' && (
            <div className="admin-demo-hint">
              <div>
                Default login: <code>admin</code> / <code>admin123</code>
              </div>
              <button
                type="button"
                className="admin-btn sm"
                onClick={() => {
                  setUsername('admin');
                  setPassword('admin123');
                }}
              >
                Fill Default
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
