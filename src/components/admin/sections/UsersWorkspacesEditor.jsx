import React, { useState } from 'react';
import { registerUserWorkspace, slugifyUsername } from '../../../utils/userWorkspace';

export default function UsersWorkspacesEditor({
  fullDb,
  onUpdateFullDb,
  onOpenUserPortfolio,
  onToast
}) {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('Software Engineer');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);

  const users = Array.isArray(fullDb?.users) ? fullDb.users : [];

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !username.trim() || !email.trim() || !password) {
      onToast('Fill Name, Username, Email, and Password to create a user portfolio.', 'error');
      return;
    }
    setCreating(true);
    try {
      const { nextDb, newUserRecord } = await registerUserWorkspace(fullDb, {
        fullName,
        username,
        email,
        title,
        password
      });
      onUpdateFullDb(nextDb);
      setFullName('');
      setUsername('');
      setEmail('');
      setTitle('Software Engineer');
      setPassword('');
      onToast(
        `Created user "${newUserRecord.username}" with isolated portfolio (#/u/${newUserRecord.portfolioSlug})!`,
        'success'
      );
    } catch (err) {
      onToast(err.message || 'Failed to create user.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteUser = (user) => {
    if (!window.confirm(`Delete user "${user.username}" and their portfolio workspace? Primary portfolio is unaffected.`)) {
      return;
    }
    const nextUsers = users.filter((u) => u.id !== user.id);
    const nextPortfolios = { ...(fullDb?.userPortfolios || {}) };
    delete nextPortfolios[user.id];
    onUpdateFullDb({
      ...fullDb,
      users: nextUsers,
      userPortfolios: nextPortfolios
    });
    onToast(`Removed user "${user.username}".`, 'info');
  };

  return (
    <div>
      <div className="admin-panel-head">
        <h3>
          <i className="fas fa-users" /> Multi-User Portfolios &amp; Resumes ({users.length})
        </h3>
      </div>

      <div className="admin-alert">
        <i className="fas fa-shield-halved" style={{ marginRight: 8 }} />
        <strong>Complete Isolation Guaranteed:</strong> Each created user receives their own login
        credentials, isolated portfolio URL (<code>#/u/username</code>), and independent 20-template
        ATS PDF resume builder. Your primary portfolio (<strong>{fullDb?.profile?.fullName}</strong>) is
        never impacted.
      </div>

      <div className="admin-card">
        <div className="admin-card-title">Create New User Account &amp; Portfolio Workspace</div>
        <form onSubmit={handleCreateUser} className="admin-form-grid">
          <div className="admin-field">
            <label>Full Name</label>
            <input
              className="admin-input"
              placeholder="e.g., Priya Singh"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (!username) setUsername(slugifyUsername(e.target.value));
              }}
            />
          </div>
          <div className="admin-field">
            <label>Username / URL Slug</label>
            <input
              className="admin-input mono"
              placeholder="priya-singh"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>Email</label>
            <input
              type="email"
              className="admin-input"
              placeholder="priya@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>Role / Designation</label>
            <input
              className="admin-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="admin-field full">
            <label>Initial Password</label>
            <input
              type="password"
              className="admin-input"
              placeholder="Set password for this user to log in to #/admin"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="admin-field full">
            <button type="submit" className="admin-btn primary" disabled={creating}>
              <i className="fas fa-user-plus" /> Create User &amp; Portfolio Workspace
            </button>
          </div>
        </form>
      </div>

      <div className="admin-card">
        <div className="admin-card-title">Registered Workspaces</div>

        {/* Locked Primary Portfolio Row */}
        <div className="admin-item-row" style={{ borderColor: 'var(--accent-border)' }}>
          <div className="admin-item-header" style={{ marginBottom: 0 }}>
            <div>
              <strong>{fullDb?.profile?.fullName}</strong>{' '}
              <span className="tag" style={{ marginLeft: 6 }}>
                Primary / Super Admin
              </span>
              <div style={{ fontSize: '.78rem', color: 'var(--text-soft)', marginTop: 4 }}>
                Username: <code>{fullDb?.auth?.username}</code> · Public Route: <code>#/</code> (Root)
              </div>
            </div>
            <span className="admin-synced-pill">
              <i className="fas fa-lock" /> Protected Primary
            </span>
          </div>
        </div>

        {users.length === 0 ? (
          <p style={{ fontSize: '.86rem', color: 'var(--text-muted)', padding: '8px 2px' }}>
            No secondary users created yet. Create one above or let users sign up via the Admin Login screen.
          </p>
        ) : (
          users.map((u) => {
            const p = fullDb?.userPortfolios?.[u.id];
            return (
              <div key={u.id} className="admin-item-row">
                <div className="admin-item-header" style={{ marginBottom: 0 }}>
                  <div>
                    <strong>{p?.profile?.fullName || u.displayName}</strong>{' '}
                    <span style={{ fontSize: '.78rem', color: 'var(--accent)', fontWeight: 600 }}>
                      · {p?.profile?.title || 'Portfolio User'}
                    </span>
                    <div style={{ fontSize: '.78rem', color: 'var(--text-soft)', marginTop: 4 }}>
                      Login: <code>{u.username}</code> · Email: {u.email} · URL:{' '}
                      <code>#/u/{u.portfolioSlug}</code>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="admin-btn sm"
                      onClick={() => onOpenUserPortfolio(u.portfolioSlug)}
                    >
                      <i className="fas fa-arrow-up-right-from-square" /> View Portfolio
                    </button>
                    <button
                      type="button"
                      className="admin-btn danger sm"
                      onClick={() => handleDeleteUser(u)}
                    >
                      <i className="fas fa-trash" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
