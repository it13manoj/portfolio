import React, { useState } from 'react';
import ProfileHeroEditor from './sections/ProfileHeroEditor';
import AboutSkillsEditor from './sections/AboutSkillsEditor';
import TerminalArchEditor from './sections/TerminalArchEditor';
import ExperienceProjectsEditor from './sections/ExperienceProjectsEditor';
import EducationPdfSecurityEditor from './sections/EducationPdfSecurityEditor';
import JsonDatabaseEditor from './sections/JsonDatabaseEditor';
import UsersWorkspacesEditor from './sections/UsersWorkspacesEditor';
import ResumeTemplatePicker from '../ResumeTemplatePicker';
import { getStorageUsageInfo } from '../../services/dbService';

export default function AdminPanel({
  sessionUser,
  fullDb,
  workspaceDb,
  isDirty,
  theme,
  onToggleTheme,
  onUpdateWorkspaceDb,
  onUpdateFullDb,
  onExportJson,
  onImportJsonFile,
  onLinkSaveJson,
  onLinkOpenJson,
  onResetToStatic,
  onDownloadPdf,
  onOpenPdf,
  onBackToSite,
  onOpenUserPortfolio,
  onLogout,
  onToast
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const isSuperAdmin = sessionUser?.role === 'super_admin';
  const db = workspaceDb || fullDb;
  const usage = getStorageUsageInfo(fullDb);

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
    ...(isSuperAdmin
      ? [{ id: 'users', label: `Users & Portfolios (${(fullDb?.users || []).length})`, icon: 'fas fa-users' }]
      : []),
    { id: 'json_db', label: 'JSON File Database', icon: 'fas fa-database' }
  ];

  return (
    <div className="admin-shell">
      <div className="admin-container">
        <header className="admin-topbar">
          <div className="admin-brand">
            <div className="admin-brand-icon">
              <i className="fas fa-shield-halved" />
            </div>
            <div>
              <h2>{isSuperAdmin ? 'Portfolio Admin CMS' : `${db?.profile?.fullName || sessionUser?.username} — Studio`}</h2>
              <span>
                Signed in as <strong>{sessionUser?.username || 'admin'}</strong> (
                {isSuperAdmin ? 'Primary Super Admin' : `Workspace #/u/${sessionUser?.portfolioSlug}`}) · JSON DB ({usage.kb} KB)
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

            <button
              type="button"
              className="admin-btn sm"
              onClick={() =>
                isSuperAdmin ? onBackToSite() : onOpenUserPortfolio(sessionUser?.portfolioSlug)
              }
            >
              <i className="fas fa-eye" /> {isSuperAdmin ? 'View Portfolio' : 'View My Portfolio'}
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
              <strong>{isSuperAdmin ? 'Super Admin Mode' : 'Isolated User Mode'}</strong>
              <br />
              {isSuperAdmin
                ? 'Manage your primary portfolio and create isolated user portfolios.'
                : `Edits only update your portfolio (#/u/${sessionUser?.portfolioSlug}). Primary portfolio is protected.`}
            </div>
          </aside>

          <main className="admin-content">
            {activeTab === 'overview' && (
              <div>
                <div className="admin-panel-head">
                  <h3>
                    <i className="fas fa-gauge-high" />{' '}
                    {isSuperAdmin ? 'Control Center Overview' : 'Your Portfolio & Resume Workspace'}
                  </h3>
                </div>

                <div className="admin-alert">
                  <i className="fas fa-wand-magic-sparkles" style={{ marginRight: 8 }} />
                  Welcome, <strong>{db?.profile?.fullName || sessionUser?.displayName}</strong>!{' '}
                  {isSuperAdmin
                    ? 'Every field, photo, project, resume template, and multi-user portfolio is managed right here inside the JSON database.'
                    : `Your portfolio is published at #/u/${sessionUser?.portfolioSlug} and completely isolated from the primary site.`}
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
                    <div className="num">{isSuperAdmin ? (fullDb?.users || []).length + 1 : '20'}</div>
                    <div className="lbl">{isSuperAdmin ? 'Total Workspaces' : 'ATS Templates'}</div>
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
                    <button type="button" className="admin-btn" onClick={() => setActiveTab('templates')}>
                      <i className="fas fa-palette" /> Choose Resume Template (20 ATS)
                    </button>
                    <button type="button" className="admin-btn" onClick={onDownloadPdf}>
                      <i className="fas fa-file-pdf" /> Download Live PDF Resume
                    </button>
                    {isSuperAdmin && (
                      <button type="button" className="admin-btn" onClick={() => setActiveTab('users')}>
                        <i className="fas fa-users" /> Manage Users &amp; Portfolios
                      </button>
                    )}
                    <button type="button" className="admin-btn" onClick={() => setActiveTab('security')}>
                      <i className="fas fa-key" /> Change User / Password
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
                      onUpdateWorkspaceDb({
                        ...db,
                        pdfSettings: { ...(db.pdfSettings || {}), templateId: tplId }
                      });
                      if (isSuperAdmin) {
                        localStorage.setItem('portfolio_pdf_template', tplId);
                      }
                      onToast('Active PDF Resume template updated & saved to JSON DB!', 'success');
                    }}
                    onUpdatePdfSettings={(patch) => {
                      onUpdateWorkspaceDb({
                        ...db,
                        pdfSettings: { ...(db.pdfSettings || {}), ...patch }
                      });
                      onToast('Updated PDF customization settings in JSON DB!', 'info');
                    }}
                  />
                </div>
              </div>
            )}

            {activeTab === 'profile' && <ProfileHeroEditor db={db} onUpdateDb={onUpdateWorkspaceDb} />}
            {activeTab === 'about_skills' && <AboutSkillsEditor db={db} onUpdateDb={onUpdateWorkspaceDb} />}
            {activeTab === 'terminal_arch' && <TerminalArchEditor db={db} onUpdateDb={onUpdateWorkspaceDb} />}
            {activeTab === 'experience' && (
              <ExperienceProjectsEditor db={db} onUpdateDb={onUpdateWorkspaceDb} mode="experience" />
            )}
            {activeTab === 'projects' && (
              <ExperienceProjectsEditor db={db} onUpdateDb={onUpdateWorkspaceDb} mode="projects" />
            )}
            {activeTab === 'education_pdf' && (
              <EducationPdfSecurityEditor
                db={db}
                onUpdateDb={onUpdateWorkspaceDb}
                onToast={onToast}
                mode="education"
              />
            )}
            {activeTab === 'security' && (
              <EducationPdfSecurityEditor
                db={db}
                onUpdateDb={onUpdateWorkspaceDb}
                onToast={onToast}
                mode="security"
              />
            )}
            {activeTab === 'users' && isSuperAdmin && (
              <UsersWorkspacesEditor
                fullDb={fullDb}
                onUpdateFullDb={onUpdateFullDb}
                onOpenUserPortfolio={onOpenUserPortfolio}
                onToast={onToast}
              />
            )}
            {activeTab === 'json_db' && (
              <JsonDatabaseEditor
                db={isSuperAdmin ? fullDb : db}
                isDirty={isDirty}
                onUpdateDb={isSuperAdmin ? onUpdateFullDb : onUpdateWorkspaceDb}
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
