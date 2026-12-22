import React, { useState } from 'react';
import { generateSalt, hashPassword, verifyPassword } from '../../../utils/crypto';
import ResumeTemplatePicker from '../../ResumeTemplatePicker';

export default function EducationPdfSecurityEditor({
  db,
  onUpdateDb,
  onToast,
  mode = 'education'
}) {
  const education = Array.isArray(db.education) ? db.education : [];
  const pdfSettings = db.pdfSettings || {};
  const uiSettings = db.uiSettings || {};
  const auth = db.auth || {};

  // Security form state
  const [newUsername, setNewUsername] = useState(auth.username || 'admin');
  const [newDisplayName, setNewDisplayName] = useState(auth.displayName || 'Manoj Kumar Sharma');
  const [newEmail, setNewEmail] = useState(auth.email || 'it13manoj@gmail.com');
  const [currentPassword, setCurrentPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingAuth, setSavingAuth] = useState(false);

  if (mode === 'security') {
    const handleSaveAccount = async (e) => {
      e.preventDefault();
      if (!newUsername.trim()) {
        onToast('Username cannot be empty.', 'error');
        return;
      }
      setSavingAuth(true);
      try {
        let updatedAuth = {
          ...auth,
          username: newUsername.trim(),
          displayName: newDisplayName.trim(),
          email: newEmail.trim()
        };

        if (nextPassword || confirmPassword || currentPassword) {
          const ok = await verifyPassword(currentPassword, auth);
          if (!ok) {
            onToast('Current password is incorrect.', 'error');
            setSavingAuth(false);
            return;
          }
          if (nextPassword.length < 4) {
            onToast('New password must be at least 4 characters.', 'error');
            setSavingAuth(false);
            return;
          }
          if (nextPassword !== confirmPassword) {
            onToast('New password and confirmation do not match.', 'error');
            setSavingAuth(false);
            return;
          }
          const freshSalt = generateSalt();
          const newHash = await hashPassword(nextPassword, freshSalt);
          updatedAuth = {
            ...updatedAuth,
            salt: freshSalt,
            passwordHash: newHash,
            lastPasswordChange: new Date().toISOString()
          };
          setCurrentPassword('');
          setNextPassword('');
          setConfirmPassword('');
        }

        onUpdateDb({
          ...db,
          auth: updatedAuth
        });
        onToast('Admin user & password updated inside JSON DB!', 'success');
      } finally {
        setSavingAuth(false);
      }
    };

    return (
      <div>
        <div className="admin-panel-head">
          <h3>
            <i className="fas fa-user-shield" /> User Account &amp; Password (JSON DB)
          </h3>
        </div>

        <div className="admin-alert">
          <i className="fas fa-lock" style={{ marginRight: 8 }} />
          Credentials are hashed client-side using salted <strong>SHA-256</strong> and stored inside{' '}
          <code>portfolio-db.json</code>. After changing your username or password, click{' '}
          <strong>Export JSON</strong> (or Save to Local File) and push the updated{' '}
          <code>data/portfolio-db.json</code> so your new login applies on any browser.
        </div>

        <div className="admin-card">
          <div className="admin-card-title">Update Admin Username &amp; Password</div>
          <form onSubmit={handleSaveAccount} className="admin-form-grid">
            <div className="admin-field">
              <label>Admin Username</label>
              <input
                className="admin-input"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
              />
            </div>

            <div className="admin-field">
              <label>Display Name</label>
              <input
                className="admin-input"
                value={newDisplayName}
                onChange={(e) => setNewDisplayName(e.target.value)}
              />
            </div>

            <div className="admin-field full">
              <label>Admin Login Email</label>
              <input
                className="admin-input"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            </div>

            <div className="admin-field full">
              <label>Current Password (Required only when changing password)</label>
              <input
                type="password"
                className="admin-input"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="admin-field">
              <label>New Password</label>
              <input
                type="password"
                className="admin-input"
                placeholder="Leave blank to keep current password"
                value={nextPassword}
                onChange={(e) => setNextPassword(e.target.value)}
              />
            </div>

            <div className="admin-field">
              <label>Confirm New Password</label>
              <input
                type="password"
                className="admin-input"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <div className="admin-field full" style={{ marginTop: 6 }}>
              <button type="submit" className="admin-btn primary" disabled={savingAuth}>
                <i className={`fas ${savingAuth ? 'fa-spinner fa-spin' : 'fa-key'}`} /> Save User &amp; Password to JSON DB
              </button>
            </div>
          </form>
        </div>

        <div className="admin-card">
          <div className="admin-card-title">Stored Security Metadata</div>
          <div style={{ fontSize: '.84rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
            <div>
              <strong>Password Hash (SHA-256):</strong>{' '}
              <code className="mono">{auth.passwordHash}</code>
            </div>
            <div>
              <strong>Salt:</strong> <code className="mono">{auth.salt}</code>
            </div>
            <div>
              <strong>Last Password Change:</strong>{' '}
              {auth.lastPasswordChange ? new Date(auth.lastPasswordChange).toLocaleString() : 'N/A'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Education & PDF Settings Mode
  const updateEdu = (idx, field, val) => {
    onUpdateDb({
      ...db,
      education: education.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    });
  };

  const addEdu = () => {
    onUpdateDb({
      ...db,
      education: [
        ...education,
        {
          id: 'edu-' + Date.now(),
          icon: 'fas fa-graduation-cap',
          degree: 'New Degree / Certification',
          institution: 'University / Institute Name',
          year: '2026',
          score: '90%'
        }
      ]
    });
  };

  return (
    <div>
      <div className="admin-panel-head">
        <h3>
          <i className="fas fa-graduation-cap" /> Education &amp; PDF Settings
        </h3>
        <button type="button" className="admin-btn primary" onClick={addEdu}>
          <i className="fas fa-plus" /> Add Education
        </button>
      </div>

      {education.map((edu, idx) => (
        <div key={edu.id || idx} className="admin-card">
          <div className="admin-card-title">
            <span>{edu.degree || `Credential ${idx + 1}`}</span>
            <button
              type="button"
              className="admin-btn danger sm"
              onClick={() =>
                onUpdateDb({
                  ...db,
                  education: education.filter((_, i) => i !== idx)
                })
              }
            >
              <i className="fas fa-trash" /> Delete
            </button>
          </div>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Degree / Title</label>
              <input
                className="admin-input"
                value={edu.degree || ''}
                onChange={(e) => updateEdu(idx, 'degree', e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label>Icon Class</label>
              <input
                className="admin-input mono"
                value={edu.icon || ''}
                onChange={(e) => updateEdu(idx, 'icon', e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label>Year</label>
              <input
                className="admin-input"
                value={edu.year || ''}
                onChange={(e) => updateEdu(idx, 'year', e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label>Score / Grade</label>
              <input
                className="admin-input"
                value={edu.score || ''}
                onChange={(e) => updateEdu(idx, 'score', e.target.value)}
              />
            </div>
            <div className="admin-field full">
              <label>Institution &amp; Board/University</label>
              <input
                className="admin-input"
                value={edu.institution || ''}
                onChange={(e) => updateEdu(idx, 'institution', e.target.value)}
              />
            </div>
          </div>
        </div>
      ))}

      <div className="admin-card">
        <div className="admin-card-title">PDF Resume Template &amp; Default UI Settings</div>
        <ResumeTemplatePicker
          compact
          selectedTemplateId={pdfSettings.templateId || 'executive-navy'}
          pdfSettings={pdfSettings}
          onSelectTemplate={(tplId) => {
            onUpdateDb({
              ...db,
              pdfSettings: { ...pdfSettings, templateId: tplId }
            });
            localStorage.setItem('portfolio_pdf_template', tplId);
            onToast('Default PDF Resume template updated!', 'success');
          }}
          onUpdatePdfSettings={(patch) => {
            onUpdateDb({
              ...db,
              pdfSettings: { ...pdfSettings, ...patch }
            });
            onToast('Updated PDF customization settings!', 'info');
          }}
        />
        <div className="admin-form-grid">
          <div className="admin-field full">
            <label>PDF Banner Subtitle</label>
            <input
              className="admin-input"
              value={pdfSettings.bannerRole || ''}
              onChange={(e) =>
                onUpdateDb({
                  ...db,
                  pdfSettings: { ...pdfSettings, bannerRole: e.target.value }
                })
              }
            />
          </div>
          <div className="admin-field full">
            <label>PDF Page Footer Text</label>
            <input
              className="admin-input"
              value={pdfSettings.footerText || ''}
              onChange={(e) =>
                onUpdateDb({
                  ...db,
                  pdfSettings: { ...pdfSettings, footerText: e.target.value }
                })
              }
            />
          </div>
          <div className="admin-field">
            <label>Include Profile Avatar on PDF Banner</label>
            <select
              className="admin-select"
              value={pdfSettings.includeAvatar !== false ? 'true' : 'false'}
              onChange={(e) =>
                onUpdateDb({
                  ...db,
                  pdfSettings: { ...pdfSettings, includeAvatar: e.target.value === 'true' }
                })
              }
            >
              <option value="true">Yes (If avatar uploaded)</option>
              <option value="false">No</option>
            </select>
          </div>
          <div className="admin-field">
            <label>Default Accent Color</label>
            <select
              className="admin-select"
              value={uiSettings.defaultAccent || 'blue'}
              onChange={(e) =>
                onUpdateDb({
                  ...db,
                  uiSettings: { ...uiSettings, defaultAccent: e.target.value }
                })
              }
            >
              <option value="blue">Electric Blue</option>
              <option value="emerald">Cyber Emerald</option>
              <option value="violet">Neon Violet</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
