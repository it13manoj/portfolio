import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AmbientBackground from './components/AmbientBackground';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import ArchitectureBlueprint from './components/ArchitectureBlueprint';
import Timeline from './components/Timeline';
import Projects from './components/Projects';
import Education from './components/Education';
import ResumeSection from './components/ResumeSection';
import ResumeModal from './components/ResumeModal';
import FloatingDock from './components/FloatingDock';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import AdminLogin from './components/admin/AdminLogin';
import AdminPanel from './components/admin/AdminPanel';
import {
  cloneDefaultDb,
  exportDatabaseJson,
  importDatabaseJsonFile,
  linkAndSaveJsonFile,
  loadDatabase,
  mergeWithDefaults,
  openAndLinkJsonFile,
  resetDatabaseToStatic,
  saveDatabaseLocal
} from './services/dbService';
import { downloadResumePdf, openResumePdfInNewTab } from './utils/pdfGenerator';
import { getTemplateById } from './utils/resumeTemplates';
import {
  getWorkspacePortfolioView,
  resolveUserBySlug
} from './utils/userWorkspace';

const AUTH_SESSION_KEY = 'mk_admin_session_user_v3';
const TEMPLATE_STORAGE_KEY = 'portfolio_pdf_template';

function parseHashRoute() {
  const hash = window.location.hash || '';
  if (hash.toLowerCase().includes('/admin') || hash.toLowerCase() === '#admin') {
    return { view: 'admin', slug: null };
  }
  const userMatch = hash.match(/^#\/?u\/([^/?#]+)/i);
  if (userMatch && userMatch[1]) {
    return { view: 'user_portfolio', slug: decodeURIComponent(userMatch[1]) };
  }
  return { view: 'portfolio', slug: null };
}

export default function App() {
  const [db, setDb] = useState(() => cloneDefaultDb());
  const [isDirty, setIsDirty] = useState(false);
  const [route, setRoute] = useState(() => parseHashRoute());
  const [sessionUser, setSessionUser] = useState(() => {
    try {
      const raw = sessionStorage.getItem(AUTH_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [activeTemplateId, setActiveTemplateId] = useState(
    () => localStorage.getItem(TEMPLATE_STORAGE_KEY) || 'executive-navy'
  );
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  const [accent, setAccentState] = useState(() => {
    return localStorage.getItem('portfolio_accent') || 'blue';
  });

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Load JSON database (localStorage draft or ./data/portfolio-db.json)
  useEffect(() => {
    let mounted = true;
    loadDatabase().then(({ db: loadedDb, isDirty: dirtyFlag }) => {
      if (!mounted) return;
      setDb(loadedDb);
      setIsDirty(dirtyFlag);
      if (!localStorage.getItem('portfolio_accent') && loadedDb?.uiSettings?.defaultAccent) {
        setAccentState(loadedDb.uiSettings.defaultAccent);
      }
      if (!localStorage.getItem(TEMPLATE_STORAGE_KEY) && loadedDb?.pdfSettings?.templateId) {
        setActiveTemplateId(loadedDb.pdfSettings.templateId);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    if (accent === 'blue') {
      document.documentElement.removeAttribute('data-accent');
    } else {
      document.documentElement.setAttribute('data-accent', accent);
    }
  }, [accent]);

  // Hash route listener for #/admin and #/u/<username>
  useEffect(() => {
    const onHashChange = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Determine which portfolio is currently rendered:
  // - Root (#/) ALWAYS renders Primary Portfolio (Manoj) -> zero impact!
  // - #/u/<slug> renders that specific user's portfolio workspace
  // - #/admin renders logged-in user's workspace (Super Admin edits Primary; User edits own)
  const routeUserRecord = useMemo(() => {
    if (route.view !== 'user_portfolio' || !route.slug) return null;
    return resolveUserBySlug(db, route.slug);
  }, [db, route]);

  const activePortfolio = useMemo(() => {
    if (route.view === 'admin' && sessionUser && sessionUser.role === 'user') {
      return getWorkspacePortfolioView(db, sessionUser.userId);
    }
    if (route.view === 'user_portfolio' && routeUserRecord) {
      return getWorkspacePortfolioView(db, routeUserRecord.id);
    }
    return db;
  }, [db, route, sessionUser, routeUserRecord]);

  const effectiveTemplateId =
    route.view === 'user_portfolio' || (route.view === 'admin' && sessionUser?.role === 'user')
      ? activePortfolio?.pdfSettings?.templateId || 'executive-navy'
      : activeTemplateId;

  useEffect(() => {
    if (activePortfolio?.profile?.fullName) {
      document.title = `${activePortfolio.profile.fullName} · ${
        activePortfolio.profile.title || 'Portfolio'
      }`;
    }
  }, [activePortfolio?.profile?.fullName, activePortfolio?.profile?.title]);

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} mode`, 'info');
      return next;
    });
  };

  const handleSetAccent = (color) => {
    setAccentState(color);
    if (color === 'blue') localStorage.removeItem('portfolio_accent');
    else localStorage.setItem('portfolio_accent', color);
    showToast(`Accent glow changed to ${color.charAt(0).toUpperCase() + color.slice(1)}!`, 'info');
  };

  const handleCopy = (text, message) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(message, 'success'))
        .catch(() => fallbackCopy(text, message));
    } else {
      fallbackCopy(text, message);
    }
  };

  const fallbackCopy = (text, message) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(message, 'success');
    } catch {
      showToast('Failed to copy text', 'info');
    }
    document.body.removeChild(ta);
  };

  const handleScrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.pageYOffset - 85;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  // Update Active Workspace (for Primary or User) without impacting the other
  const handleUpdateWorkspaceDb = (updatedWorkspace) => {
    if (sessionUser?.role === 'user') {
      const uid = sessionUser.userId;
      const updatedUsers = (db.users || []).map((u) =>
        u.id === uid && updatedWorkspace.auth
          ? {
              ...u,
              username: updatedWorkspace.auth.username || u.username,
              displayName: updatedWorkspace.auth.displayName || u.displayName,
              email: updatedWorkspace.auth.email || u.email,
              passwordHash: updatedWorkspace.auth.passwordHash || u.passwordHash,
              salt: updatedWorkspace.auth.salt || u.salt,
              lastPasswordChange: updatedWorkspace.auth.lastPasswordChange || u.lastPasswordChange
            }
          : u
      );
      const { auth: _ignore, ...portfolioSections } = updatedWorkspace;
      const nextFullDb = {
        ...db,
        users: updatedUsers,
        userPortfolios: {
          ...(db.userPortfolios || {}),
          [uid]: portfolioSections
        }
      };
      const saved = saveDatabaseLocal(nextFullDb, true);
      setDb(saved);
      setIsDirty(true);
      return;
    }

    // Super Admin updates ONLY Primary Portfolio while preserving users & userPortfolios
    const nextFullDb = {
      ...updatedWorkspace,
      users: db.users || [],
      userPortfolios: db.userPortfolios || {}
    };
    const saved = saveDatabaseLocal(nextFullDb, true);
    setDb(saved);
    setIsDirty(true);
    if (saved?.pdfSettings?.templateId && saved.pdfSettings.templateId !== activeTemplateId) {
      setActiveTemplateId(saved.pdfSettings.templateId);
    }
  };

  const handleUpdateFullDb = (nextFullDb) => {
    const merged = mergeWithDefaults(nextFullDb);
    const saved = saveDatabaseLocal(merged, true);
    setDb(saved);
    setIsDirty(true);
  };

  const handleSelectTemplate = (templateId) => {
    if (route.view === 'user_portfolio' && routeUserRecord) {
      // Allow visitor/owner previewing #/u/<slug> to preview/save if logged in, or keep local view
      if (sessionUser?.role === 'user' && sessionUser.userId === routeUserRecord.id) {
        const currentView = getWorkspacePortfolioView(db, routeUserRecord.id);
        handleUpdateWorkspaceDb({
          ...currentView,
          pdfSettings: { ...(currentView.pdfSettings || {}), templateId }
        });
      }
      setActiveTemplateId(templateId);
      const tpl = getTemplateById(templateId);
      showToast(`Resume template switched to "${tpl.name}"!`, 'info');
      return;
    }

    setActiveTemplateId(templateId);
    localStorage.setItem(TEMPLATE_STORAGE_KEY, templateId);
    setDb((prev) => {
      const next = {
        ...prev,
        pdfSettings: { ...(prev.pdfSettings || {}), templateId }
      };
      return saveDatabaseLocal(next, true);
    });
    setIsDirty(true);
    const tpl = getTemplateById(templateId);
    showToast(`Resume template switched to "${tpl.name}"!`, 'info');
  };

  const handleUpdatePdfSettings = (patch) => {
    if (route.view === 'user_portfolio') {
      if (sessionUser?.role === 'user' && routeUserRecord?.id === sessionUser.userId) {
        const currentView = getWorkspacePortfolioView(db, routeUserRecord.id);
        handleUpdateWorkspaceDb({
          ...currentView,
          pdfSettings: { ...(currentView.pdfSettings || {}), ...patch }
        });
      }
      showToast('Updated resume layout preferences!', 'info');
      return;
    }

    setDb((prev) => {
      const next = {
        ...prev,
        pdfSettings: { ...(prev.pdfSettings || {}), ...patch }
      };
      return saveDatabaseLocal(next, true);
    });
    setIsDirty(true);
    if (patch.templateId) {
      setActiveTemplateId(patch.templateId);
      localStorage.setItem(TEMPLATE_STORAGE_KEY, patch.templateId);
    }
    showToast('Updated resume layout preferences!', 'info');
  };

  // PDF Actions
  const getPdfOverrides = () => ({
    ...(activePortfolio?.pdfSettings || {}),
    templateId: effectiveTemplateId
  });

  const handleOpenPdf = () => {
    setResumeModalOpen(true);
    try {
      const ok = openResumePdfInNewTab(activePortfolio, getPdfOverrides());
      if (ok) showToast('PDF opened in new browser tab!', 'success');
    } catch {
      // Modal remains open
    }
  };

  const handleOpenPdfNewTabOnly = () => {
    try {
      const ok = openResumePdfInNewTab(activePortfolio, getPdfOverrides());
      if (ok) showToast('PDF opened in new browser tab!', 'success');
    } catch {
      showToast('Popup blocked. Use Download PDF instead.', 'info');
    }
  };

  const handleDownloadPdf = () => {
    const tpl = getTemplateById(effectiveTemplateId);
    showToast(`Generating "${tpl.name}" ATS-100% PDF resume...`, 'info');
    setTimeout(() => {
      try {
        const filename = downloadResumePdf(activePortfolio, null, getPdfOverrides());
        if (filename) showToast(`Downloaded: ${filename}`, 'success');
        else window.print();
      } catch {
        window.print();
      }
    }, 60);
  };

  const handleDownloadCustomName = () => {
    const base = (
      activePortfolio?.profile?.resumeFileName || 'Resume'
    ).replace(/\.pdf$/i, '');
    const customName = window.prompt('Enter filename for the PDF (without .pdf extension):', base);
    if (!customName || !customName.trim()) return;
    try {
      const filename = downloadResumePdf(activePortfolio, customName, getPdfOverrides());
      if (filename) showToast(`Downloaded: ${filename}`, 'success');
    } catch {
      window.print();
    }
  };

  const handlePrint = () => window.print();

  // Navigation & Auth Handlers
  const handleOpenAdmin = () => {
    window.location.hash = '#/admin';
    setRoute({ view: 'admin', slug: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToSite = () => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setRoute({ view: 'portfolio', slug: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenUserPortfolio = (slug) => {
    if (!slug) return;
    window.location.hash = `#/u/${encodeURIComponent(slug)}`;
    setRoute({ view: 'user_portfolio', slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (userSession) => {
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(userSession));
    setSessionUser(userSession);
    showToast(`Signed in as ${userSession.displayName}!`, 'success');
  };

  const handleRegisterSuccess = (nextFullDb, userSession) => {
    const saved = saveDatabaseLocal(nextFullDb, true);
    setDb(saved);
    setIsDirty(true);
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(userSession));
    setSessionUser(userSession);
    showToast(`Account & portfolio created for ${userSession.username}!`, 'success');
  };

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    setSessionUser(null);
    showToast('Signed out from Admin.', 'info');
  };

  const handleExportJson = () => {
    if (sessionUser?.role === 'user') {
      const workspaceExport = getWorkspacePortfolioView(db, sessionUser.userId);
      exportDatabaseJson(workspaceExport, `${sessionUser.username}-portfolio.json`);
      showToast(`Exported ${sessionUser.username}-portfolio.json!`, 'success');
      return;
    }
    const published = exportDatabaseJson(db, 'portfolio-db.json');
    setDb(published);
    setIsDirty(false);
    showToast('Exported portfolio-db.json! Replace data/portfolio-db.json when deploying.', 'success');
  };

  const handleImportJsonFile = async (file) => {
    try {
      const imported = await importDatabaseJsonFile(file);
      if (sessionUser?.role === 'user') {
        handleUpdateWorkspaceDb(imported);
      } else {
        setDb(imported);
        setIsDirty(true);
      }
      showToast('Imported JSON database successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Import failed.', 'error');
    }
  };

  const handleLinkSaveJson = async () => {
    try {
      const published = await linkAndSaveJsonFile(db);
      setDb(published);
      setIsDirty(false);
      showToast('Saved directly to local JSON file!', 'success');
    } catch (err) {
      if (err.name !== 'AbortError') {
        showToast(err.message || 'Could not write to local file.', 'error');
      }
    }
  };

  const handleLinkOpenJson = async () => {
    try {
      const loaded = await openAndLinkJsonFile();
      setDb(loaded);
      setIsDirty(true);
      showToast('Opened & linked local JSON file!', 'success');
    } catch (err) {
      if (err.name !== 'AbortError') {
        showToast(err.message || 'Could not open local JSON file.', 'error');
      }
    }
  };

  const handleResetToStatic = async () => {
    if (!window.confirm('Discard unsaved browser edits and reload from deployed portfolio-db.json?')) {
      return;
    }
    const fresh = await resetDatabaseToStatic();
    setDb(fresh);
    setIsDirty(false);
    showToast('Reset database to deployed portfolio-db.json!', 'info');
  };

  // Unknown user portfolio slug fallback
  if (route.view === 'user_portfolio' && !routeUserRecord) {
    return (
      <>
        <AmbientBackground theme={theme} />
        <div className="admin-shell">
          <div className="admin-login-wrapper">
            <div className="admin-login-card" style={{ textAlign: 'center' }}>
              <div className="admin-login-badge">
                <i className="fas fa-user-slash" /> Workspace Not Found
              </div>
              <h1>Portfolio "{route.slug}" Not Found</h1>
              <p className="admin-login-sub">
                This user portfolio does not exist in the current JSON database yet. Sign in or create an
                account in Admin to launch it.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button type="button" className="admin-btn primary" onClick={handleBackToSite}>
                  <i className="fas fa-home" /> Go to Main Portfolio
                </button>
                <button type="button" className="admin-btn" onClick={handleOpenAdmin}>
                  <i className="fas fa-user-plus" /> Open Admin / Sign Up
                </button>
              </div>
            </div>
          </div>
        </div>
        <ToastContainer toasts={toasts} />
      </>
    );
  }

  return (
    <>
      <AmbientBackground theme={theme} />

      {route.view === 'admin' ? (
        sessionUser ? (
          <AdminPanel
            sessionUser={sessionUser}
            fullDb={db}
            workspaceDb={activePortfolio}
            isDirty={isDirty}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onUpdateWorkspaceDb={handleUpdateWorkspaceDb}
            onUpdateFullDb={handleUpdateFullDb}
            onExportJson={handleExportJson}
            onImportJsonFile={handleImportJsonFile}
            onLinkSaveJson={handleLinkSaveJson}
            onLinkOpenJson={handleLinkOpenJson}
            onResetToStatic={handleResetToStatic}
            onDownloadPdf={handleDownloadPdf}
            onOpenPdf={handleOpenPdfNewTabOnly}
            onBackToSite={handleBackToSite}
            onOpenUserPortfolio={handleOpenUserPortfolio}
            onLogout={handleLogout}
            onToast={showToast}
          />
        ) : (
          <AdminLogin
            db={db}
            onLoginSuccess={handleLoginSuccess}
            onRegisterSuccess={handleRegisterSuccess}
            onBackToSite={handleBackToSite}
          />
        )
      ) : (
        <>
          {route.view === 'user_portfolio' && routeUserRecord && (
            <div className="user-workspace-banner">
              <span>
                <i className="fas fa-user-check" /> Viewing User Portfolio:{' '}
                <strong>{activePortfolio?.profile?.fullName}</strong> (<code>#/u/{routeUserRecord.portfolioSlug}</code>)
              </span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="admin-btn sm" onClick={handleBackToSite}>
                  <i className="fas fa-home" /> Main Portfolio
                </button>
                <button type="button" className="admin-btn sm primary" onClick={handleOpenAdmin}>
                  <i className="fas fa-sliders" /> Manage in Admin
                </button>
              </div>
            </div>
          )}

          <div className="page">
            <div className="card-container">
              <Navbar
                profile={activePortfolio.profile}
                theme={theme}
                accent={accent}
                onToggleTheme={handleToggleTheme}
                onSetAccent={handleSetAccent}
                onScrollToSection={handleScrollToSection}
                onOpenPdf={handleOpenPdf}
                onDownloadPdf={handleDownloadPdf}
                onOpenAdmin={handleOpenAdmin}
              />

              <Hero
                profile={activePortfolio.profile}
                terminal={activePortfolio.terminal}
                selectedTemplateId={effectiveTemplateId}
                onSelectTemplate={handleSelectTemplate}
                onCopy={handleCopy}
                onOpenPdf={handleOpenPdf}
                onDownloadPdf={handleDownloadPdf}
                onScrollToProjects={() => handleScrollToSection('projects')}
              />

              <main className="main">
                <About profile={activePortfolio.profile} about={activePortfolio.about} />
                <Skills skills={activePortfolio.skills} />
                <ArchitectureBlueprint
                  architecture={activePortfolio.architecture}
                  onToast={showToast}
                />
                <Timeline
                  experience={activePortfolio.experience}
                  experienceYears={activePortfolio.profile.experienceYears}
                />
                <Projects projects={activePortfolio.projects} />
                <Education education={activePortfolio.education} />
                <ResumeSection
                  profile={activePortfolio.profile}
                  projectsCount={(activePortfolio.projects || []).length}
                  education={activePortfolio.education}
                  selectedTemplateId={effectiveTemplateId}
                  pdfSettings={activePortfolio.pdfSettings}
                  onSelectTemplate={handleSelectTemplate}
                  onUpdatePdfSettings={handleUpdatePdfSettings}
                  onOpenPdf={handleOpenPdf}
                  onDownloadPdf={handleDownloadPdf}
                  onDownloadCustomName={handleDownloadCustomName}
                  onPrint={handlePrint}
                />
              </main>

              <Footer
                profile={activePortfolio.profile}
                onCopy={handleCopy}
                onOpenAdmin={handleOpenAdmin}
              />
            </div>
          </div>

          <ResumeModal
            isOpen={resumeModalOpen}
            db={activePortfolio}
            selectedTemplateId={effectiveTemplateId}
            onSelectTemplate={handleSelectTemplate}
            onClose={() => setResumeModalOpen(false)}
            onDownloadPdf={handleDownloadPdf}
            onDownloadCustomName={handleDownloadCustomName}
            onOpenNewTab={handleOpenPdfNewTabOnly}
            onPrint={handlePrint}
          />

          <FloatingDock
            onOpenPdf={handleOpenPdf}
            onDownloadPdf={handleDownloadPdf}
            onScrollToSection={handleScrollToSection}
            onToggleTheme={handleToggleTheme}
            onOpenAdmin={handleOpenAdmin}
          />
        </>
      )}

      <ToastContainer toasts={toasts} />
    </>
  );
}
