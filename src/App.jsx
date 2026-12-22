import React, { useCallback, useEffect, useState } from 'react';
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
  openAndLinkJsonFile,
  resetDatabaseToStatic,
  saveDatabaseLocal
} from './services/dbService';
import { downloadResumePdf, openResumePdfInNewTab } from './utils/pdfGenerator';
import { getTemplateById } from './utils/resumeTemplates';

const AUTH_SESSION_KEY = 'mk_admin_session_active_v2';
const TEMPLATE_STORAGE_KEY = 'portfolio_pdf_template';

export default function App() {
  const [db, setDb] = useState(() => cloneDefaultDb());
  const [isDirty, setIsDirty] = useState(false);
  const [activeTemplateId, setActiveTemplateId] = useState(
    () => localStorage.getItem(TEMPLATE_STORAGE_KEY) || 'executive-navy'
  );
  const [viewMode, setViewMode] = useState(() =>
    window.location.hash.toLowerCase().includes('admin') ? 'admin' : 'portfolio'
  );
  const [isAdminAuth, setIsAdminAuth] = useState(
    () => sessionStorage.getItem(AUTH_SESSION_KEY) === 'true'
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

  // Sync theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Sync accent attribute
  useEffect(() => {
    if (accent === 'blue') {
      document.documentElement.removeAttribute('data-accent');
    } else {
      document.documentElement.setAttribute('data-accent', accent);
    }
  }, [accent]);

  // Sync document title from DB
  useEffect(() => {
    if (db?.profile?.fullName) {
      document.title = `${db.profile.fullName} · ${db.profile.title || 'Portfolio'}`;
    }
  }, [db?.profile?.fullName, db?.profile?.title]);

  // Hash route listener for #/admin
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash.toLowerCase().includes('admin')) {
        setViewMode('admin');
      } else if (viewMode === 'admin' && !window.location.hash.toLowerCase().includes('admin')) {
        setViewMode('portfolio');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [viewMode]);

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

  const handleSelectTemplate = (templateId) => {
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

  // PDF Actions (dynamically generated from live JSON DB)
  const handleOpenPdf = () => {
    setResumeModalOpen(true);
    try {
      const ok = openResumePdfInNewTab(db, { ...(db?.pdfSettings || {}), templateId: activeTemplateId });
      if (ok) showToast('PDF opened in new browser tab!', 'success');
    } catch {
      // Modal remains open as fallback
    }
  };

  const handleOpenPdfNewTabOnly = () => {
    try {
      const ok = openResumePdfInNewTab(db, { ...(db?.pdfSettings || {}), templateId: activeTemplateId });
      if (ok) showToast('PDF opened in new browser tab!', 'success');
    } catch {
      showToast('Popup blocked. Use Download PDF instead.', 'info');
    }
  };

  const handleDownloadPdf = () => {
    const tpl = getTemplateById(activeTemplateId);
    showToast(`Generating "${tpl.name}" ATS-100% PDF resume...`, 'info');
    setTimeout(() => {
      try {
        const filename = downloadResumePdf(db, null, { ...(db?.pdfSettings || {}), templateId: activeTemplateId });
        if (filename) showToast(`Downloaded: ${filename}`, 'success');
        else window.print();
      } catch {
        window.print();
      }
    }, 60);
  };

  const handleDownloadCustomName = () => {
    const base = (db?.profile?.resumeFileName || 'Manoj_Kumar_Sharma_Sr_Software_Engineer_Resume').replace(/\.pdf$/i, '');
    const customName = window.prompt('Enter filename for the PDF (without .pdf extension):', base);
    if (!customName || !customName.trim()) return;
    try {
      const filename = downloadResumePdf(db, customName, { ...(db?.pdfSettings || {}), templateId: activeTemplateId });
      if (filename) showToast(`Downloaded: ${filename}`, 'success');
    } catch {
      window.print();
    }
  };

  const handlePrint = () => window.print();

  // Admin & JSON DB Handlers
  const handleOpenAdmin = () => {
    setViewMode('admin');
    window.location.hash = '#/admin';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToSite = () => {
    setViewMode('portfolio');
    if (window.location.hash.toLowerCase().includes('admin')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = () => {
    sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
    setIsAdminAuth(true);
    showToast('Signed in to Admin Control Center!', 'success');
  };

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    setIsAdminAuth(false);
    showToast('Signed out from Admin.', 'info');
  };

  const handleUpdateDb = (nextDb) => {
    const saved = saveDatabaseLocal(nextDb, true);
    setDb(saved);
    setIsDirty(true);
    if (saved?.pdfSettings?.templateId && saved.pdfSettings.templateId !== activeTemplateId) {
      setActiveTemplateId(saved.pdfSettings.templateId);
    }
  };

  const handleExportJson = () => {
    const published = exportDatabaseJson(db, 'portfolio-db.json');
    setDb(published);
    setIsDirty(false);
    showToast('Exported portfolio-db.json! Replace data/portfolio-db.json when deploying.', 'success');
  };

  const handleImportJsonFile = async (file) => {
    try {
      const imported = await importDatabaseJsonFile(file);
      setDb(imported);
      setIsDirty(true);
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

  return (
    <>
      <AmbientBackground theme={theme} />

      {viewMode === 'admin' ? (
        isAdminAuth ? (
          <AdminPanel
            db={db}
            isDirty={isDirty}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onUpdateDb={handleUpdateDb}
            onExportJson={handleExportJson}
            onImportJsonFile={handleImportJsonFile}
            onLinkSaveJson={handleLinkSaveJson}
            onLinkOpenJson={handleLinkOpenJson}
            onResetToStatic={handleResetToStatic}
            onDownloadPdf={handleDownloadPdf}
            onOpenPdf={handleOpenPdfNewTabOnly}
            onBackToSite={handleBackToSite}
            onLogout={handleLogout}
            onToast={showToast}
          />
        ) : (
          <AdminLogin
            db={db}
            onLoginSuccess={handleLoginSuccess}
            onBackToSite={handleBackToSite}
          />
        )
      ) : (
        <>
          <div className="page">
            <div className="card-container">
              <Navbar
                profile={db.profile}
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
                profile={db.profile}
                terminal={db.terminal}
                selectedTemplateId={activeTemplateId}
                onSelectTemplate={handleSelectTemplate}
                onCopy={handleCopy}
                onOpenPdf={handleOpenPdf}
                onDownloadPdf={handleDownloadPdf}
                onScrollToProjects={() => handleScrollToSection('projects')}
              />

              <main className="main">
                <About profile={db.profile} about={db.about} />
                <Skills skills={db.skills} />
                <ArchitectureBlueprint
                  architecture={db.architecture}
                  onToast={showToast}
                />
                <Timeline
                  experience={db.experience}
                  experienceYears={db.profile.experienceYears}
                />
                <Projects projects={db.projects} />
                <Education education={db.education} />
                <ResumeSection
                  profile={db.profile}
                  projectsCount={(db.projects || []).length}
                  education={db.education}
                  selectedTemplateId={activeTemplateId}
                  pdfSettings={db.pdfSettings}
                  onSelectTemplate={handleSelectTemplate}
                  onUpdatePdfSettings={handleUpdatePdfSettings}
                  onOpenPdf={handleOpenPdf}
                  onDownloadPdf={handleDownloadPdf}
                  onDownloadCustomName={handleDownloadCustomName}
                  onPrint={handlePrint}
                />
              </main>

              <Footer
                profile={db.profile}
                onCopy={handleCopy}
                onOpenAdmin={handleOpenAdmin}
              />
            </div>
          </div>

          <ResumeModal
            isOpen={resumeModalOpen}
            db={db}
            selectedTemplateId={activeTemplateId}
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
