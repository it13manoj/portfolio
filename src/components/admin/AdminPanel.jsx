import React, { useState } from 'react';
import ProfileHeroEditor from './sections/ProfileHeroEditor';
import AboutSkillsEditor from './sections/AboutSkillsEditor';
import TerminalArchEditor from './sections/TerminalArchEditor';
import ExperienceProjectsEditor from './sections/ExperienceProjectsEditor';
import EducationPdfSecurityEditor from './sections/EducationPdfSecurityEditor';
import JsonDatabaseEditor from './sections/JsonDatabaseEditor';
import ResumeTemplatePicker from '../ResumeTemplatePicker';
import { getStorageUsageInfo } from '../../services/dbService';

const ADMIN_TABS = [
  { id: 'overview', label: 'Overview', icon: 'fas fa-gauge-high' },
  { id: 'templates', label: 'Resume Templates (20)', icon: 'fas fa-palette' },
  { id: 'profile', label: 'Profile, Hero & Photo', icon: 'fas fa-id-card' },
  { id: 'about_skills', label: 'About & Skills', icon: 'fas fa-layer-group' },
  { id: 'terminal_arch', label: 'Terminal & Architecture', icon: 'fas fa-network-wired' },
  { id: 'experience', label: 'Experience Timeline', icon: 'fas fa-briefcase' },
  { id: 'projects', label: 'Projects & Images', icon: 'fas fa-diagram-project' },
  { id: 'education_pdf', label: 'Education & PDF Config', icon: 'fas fa-graduation-cap' },
  { id: 'security', label: 'User & Password', icon: 'fas fa-user-shield' },
  { id: 'json_db', label: 'JSON File Database', icon: 'fas fa-database' }
];

export default function AdminPanel({
  db,
  isDirty,
  theme,
  onToggleTheme,
  onUpdateDb,
  onExportJson,
  onImportJsonFile,
  onLinkSaveJson,
  onLinkOpenJson,
  onResetToStatic,
  onDownloadPdf,
  onOpenPdf,
  onBackToSite,
  onLogout,
  onToast
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const usage = getStorageUsageInfo(db);

  return (
    <div className="admin-shell">
      <div className="admin-container">
        <header className="admin-topbar">
          <div className="admin-brand">
            <div className="admin-brand-icon">
              <i className="fas fa-shield-halved" />
            </div>
            <div>
              <h2>Portfolio Admin CMS</h2>
              <span>
                Signed in as <strong>{db?.auth?.username || 'admin'}</strong> · JSON DB ({usage.kb} KB)
              </span>
            </div>
          </div>

          <div className="admin-topbar-actions">
            <span className={isDirty ? 'admin-dirty-pill' : 'admin-synced-pill'}>
              <i className={`fas ${isDirty ? 'fa-pen-to-square' : 'fa-circle-check'}`} />
              {isDirty ? 'Local Changes (Export JSON to Publish)' : 'Synced with Static JSON'}
            </span>

            <button type="button" className="admin-btn sm" onClick={onToggleTheme} title="Toggle Theme">
              <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} />
            </button>

            <button type="button" className="admin-btn sm" onClick={onOpenPdf}>
              <i className="fas fa-file-pdf" /> Preview PDF
            </button>

            <button type="button" className="admin-btn sm primary" onClick={onExportJson}>
              <i className="fas fa-download" /> Export JSON
            </button>

            <button type="button" className="admin-btn sm" onClick={onBackToSite}>
              <i className="fas fa-eye" /> View Portfolio
            </button>

            <button type="button" className="admin-btn sm danger" onClick={onLogout}>
              <i className="fas fa-right-from-bracket" /> Logout
            </button>
          </div>
        </header>

        <div className="admin-body">
          <aside className="admin-sidebar">
            {ADMIN_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`admin-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <i className={tab.icon} />
                <span>{tab.label}</span>
              </button>
            ))}

            <div className="admin-sidebar-footer">
              <strong>Frontend-Only Engine</strong>
              <br />
              No server needed. All edits update the live React app &amp; PDF generator immediately and
              save to JSON.
            </div>
          </aside>

          <main className="admin-content">
            {activeTab === 'overview' && (
              <div>
                <div className="admin-panel-head">
                  <h3>
                    <i className="fas fa-gauge-high" /> Control Center Overview
                  </h3>
                </div>

                <div className="admin-alert">
                  <i className="fas fa-wand-magic-sparkles" style={{ marginRight: 8 }} />
                  Welcome, <strong>{db?.auth?.displayName || db?.profile?.fullName}</strong>! Every field,
                  profile photo, project screenshot, resume bullet, and admin password is managed right here
                  in your browser and backed by <code>portfolio-db.json</code>.
                </div>

                <div className="admin-stat-grid">
                  <div className="admin-stat-box">
                    <div className="num">{(db.projects || []).length}</div>
                    <div className="lbl">Projects</div>
                  </div>
                  <div className="admin-stat-box">
                    <div className="num">{(db.experience || []).length}</div>
                    <div className="lbl">Companies</div>
                  </div>
                  <div className="admin-stat-box">
                    <div className="num">{(db.skills?.techCloud || []).length}</div>
                    <div className="lbl">Tech Tags</div>
                  </div>
                  <div className="admin-stat-box">
                    <div className="num">{usage.kb} KB</div>
                    <div className="lbl">JSON DB Size</div>
                  </div>
                </div>

                <div className="admin-card">
                  <div className="admin-card-title">Quick Shortcuts</div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button type="button" className="admin-btn primary" onClick={() => setActiveTab('profile')}>
                      <i className="fas fa-camera" /> Update Photo &amp; Profile
                    </button>
                    <button type="button" className="admin-btn" onClick={() => setActiveTab('projects')}>
                      <i className="fas fa-diagram-project" /> Manage Projects
                    </button>
                    <button type="button" className="admin-btn" onClick={() => setActiveTab('security')}>
                      <i className="fas fa-key" /> Change User / Password
                    </button>
                    <button type="button" className="admin-btn" onClick={() => setActiveTab('json_db')}>
                      <i className="fas fa-database" /> JSON Import / Export
                    </button>
                    <button type="button" className="admin-btn" onClick={() => setActiveTab('templates')}>
                      <i className="fas fa-palette" /> Choose Resume Template (20 ATS)
                    </button>
                    <button type="button" className="admin-btn" onClick={onDownloadPdf}>
                      <i className="fas fa-file-pdf" /> Download Live PDF Resume
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'templates' && (
              <div>
                <div className="admin-panel-head">
                  <h3>
                    <i className="fas fa-palette" /> Resume PDF Templates (20 ATS-100% Styles)
                  </h3>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" className="admin-btn" onClick={onOpenPdf}>
                      <i className="fas fa-eye" /> Preview Selected PDF
                    </button>
                    <button type="button" className="admin-btn primary" onClick={onDownloadPdf}>
                      <i className="fas fa-download" /> Download Selected PDF
                    </button>
                  </div>
                </div>

                <div className="admin-card">
                  <ResumeTemplatePicker
                    compact
                    selectedTemplateId={db?.pdfSettings?.templateId || 'executive-navy'}
                    pdfSettings={db?.pdfSettings || {}}
                    onSelectTemplate={(tplId) => {
                      onUpdateDb({
                        ...db,
                        pdfSettings: { ...(db.pdfSettings || {}), templateId: tplId }
                      });
                      localStorage.setItem('portfolio_pdf_template', tplId);
                      onToast('Active PDF Resume template updated & saved to JSON DB!', 'success');
                    }}
                    onUpdatePdfSettings={(patch) => {
                      onUpdateDb({
                        ...db,
                        pdfSettings: { ...(db.pdfSettings || {}), ...patch }
                      });
                      onToast('Updated PDF customization settings in JSON DB!', 'info');
                    }}
                  />
                </div>
              </div>
            )}

            {activeTab === 'profile' && <ProfileHeroEditor db={db} onUpdateDb={onUpdateDb} />}
            {activeTab === 'about_skills' && <AboutSkillsEditor db={db} onUpdateDb={onUpdateDb} />}
            {activeTab === 'terminal_arch' && <TerminalArchEditor db={db} onUpdateDb={onUpdateDb} />}
            {activeTab === 'experience' && (
              <ExperienceProjectsEditor db={db} onUpdateDb={onUpdateDb} mode="experience" />
            )}
            {activeTab === 'projects' && (
              <ExperienceProjectsEditor db={db} onUpdateDb={onUpdateDb} mode="projects" />
            )}
            {activeTab === 'education_pdf' && (
              <EducationPdfSecurityEditor
                db={db}
                onUpdateDb={onUpdateDb}
                onToast={onToast}
                mode="education"
              />
            )}
            {activeTab === 'security' && (
              <EducationPdfSecurityEditor
                db={db}
                onUpdateDb={onUpdateDb}
                onToast={onToast}
                mode="security"
              />
            )}
            {activeTab === 'json_db' && (
              <JsonDatabaseEditor
                db={db}
                isDirty={isDirty}
                onUpdateDb={onUpdateDb}
                onExportJson={onExportJson}
                onImportJsonFile={onImportJsonFile}
                onLinkSaveJson={onLinkSaveJson}
                onLinkOpenJson={onLinkOpenJson}
                onResetToStatic={onResetToStatic}
                onToast={onToast}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
