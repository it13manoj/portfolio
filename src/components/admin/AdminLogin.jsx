import React, { useState } from 'react';
import { authenticateAnyUser, registerUserWorkspace, slugifyUsername } from '../../utils/userWorkspace';

export default function AdminLogin({ db, onLoginSuccess, onRegisterSuccess, onBackToSite }) {
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Registration fields
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regTitle, setRegTitle] = useState('Software Engineer');
  const [regPassword, setRegPassword] = useState('');

  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const auth = db?.auth || {};
  const userCount = (db?.users || []).length;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setChecking(true);
    try {
      const sessionUser = await authenticateAnyUser(username, password, db);
      if (sessionUser) {
        onLoginSuccess(sessionUser);
      } else {
        setError('Invalid username/email or password.');
      }
    } catch {
      setError('Authentication check failed.');
    } finally {
      setChecking(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setChecking(true);
    try {
      if (!regName.trim() || !regUsername.trim() || !regEmail.trim() || !regPassword) {
        throw new Error('Please fill in Full Name, Username, Email, and Password.');
      }
      const result = await registerUserWorkspace(db, {
        fullName: regName,
        username: regUsername,
        email: regEmail,
        title: regTitle,
        password: regPassword
      });
      onRegisterSuccess(result.nextDb, result.sessionUser);
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="admin-shell">
      <div className="admin-login-wrapper">
        <div className="admin-login-card" style={{ maxWidth: 490 }}>
          <div className="admin-login-badge">
            <i className="fas fa-shield-halved" /> Multi-User Portfolio &amp; Resume CMS
          </div>
          <h1>{authTab === 'login' ? 'Admin Control Center' : 'Create Your Portfolio & Resume'}</h1>
          <p className="admin-login-sub">
            {authTab === 'login'
              ? 'Sign in as Primary Admin or with your own user account to manage your isolated portfolio & 20 ATS resume templates.'
              : 'Register a new user workspace inside the JSON database. Your portfolio and resume are completely isolated from the main portfolio.'}
          </p>

          <div className="tpl-filter-row" style={{ marginBottom: 18 }}>
            <button
              type="button"
              className={`tpl-filter-pill ${authTab === 'login' ? 'active' : ''}`}
              onClick={() => {
                setAuthTab('login');
                setError('');
              }}
            >
              <i className="fas fa-right-to-bracket" /> Sign In
            </button>
            <button
              type="button"
              className={`tpl-filter-pill ${authTab === 'register' ? 'active' : ''}`}
              onClick={() => {
                setAuthTab('register');
                setError('');
              }}
            >
              <i className="fas fa-user-plus" /> Create User Portfolio ({userCount} active)
            </button>
          </div>

          {authTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="admin-field">
                <label htmlFor="adminUser">Username or Email</label>
                <input
                  id="adminUser"
                  type="text"
                  className="admin-input"
                  placeholder="admin or your username"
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
                    placeholder="Enter password"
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
                  {checking ? 'Verifying...' : 'Sign In'}
                </button>
                <button type="button" className="admin-btn" onClick={onBackToSite}>
                  <i className="fas fa-arrow-left" /> Portfolio
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="admin-field">
                <label>Full Name</label>
                <input
                  className="admin-input"
                  placeholder="e.g., Rahul Verma"
                  value={regName}
                  onChange={(e) => {
                    setRegName(e.target.value);
                    if (!regUsername) setRegUsername(slugifyUsername(e.target.value));
                  }}
                />
              </div>

              <div className="admin-form-grid">
                <div className="admin-field">
                  <label>Username (Portfolio URL)</label>
                  <input
                    className="admin-input mono"
                    placeholder="rahul-verma"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                  />
                </div>
                <div className="admin-field">
                  <label>Role / Designation</label>
                  <input
                    className="admin-input"
                    placeholder="Full-Stack Developer"
                    value={regTitle}
                    onChange={(e) => setRegTitle(e.target.value)}
                  />
                </div>
              </div>

              <div className="admin-field">
                <label>Email Address</label>
                <input
                  type="email"
                  className="admin-input"
                  placeholder="rahul@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </div>

              <div className="admin-field">
                <label>Create Password (min 4 chars)</label>
                <input
                  type="password"
                  className="admin-input"
                  placeholder="Enter password for your workspace"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                />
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
                  <i className="fas fa-rocket" /> Create Account &amp; Open My CMS
                </button>
                <button type="button" className="admin-btn" onClick={onBackToSite}>
                  <i className="fas fa-arrow-left" /> Back
                </button>
              </div>
            </form>
          )}

          {authTab === 'login' && auth.username === 'admin' && auth.salt === 'mk-portfolio-2026' && (
            <div className="admin-demo-hint">
              <div>
                Primary Admin: <code>admin</code> / <code>admin123</code>
              </div>
              <button
                type="button"
                className="admin-btn sm"
                onClick={() => {
                  setUsername('admin');
                  setPassword('admin123');
                }}
              >
                Fill Primary Admin
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
