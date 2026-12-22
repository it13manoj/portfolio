import React, { useEffect, useState } from 'react';

export default function FloatingDock({
  onOpenPdf,
  onDownloadPdf,
  onScrollToSection,
  onToggleTheme,
  onOpenAdmin
}) {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = document.documentElement.scrollTop || document.body.scrollTop;
      setShowBackToTop(y > 350);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <>
      <div id="floatingDock">
        <button
          type="button"
          className="dock-btn primary"
          onClick={onOpenPdf}
          title="Open PDF in new tab"
          aria-label="Open PDF Resume"
        >
          <i className="fas fa-file-pdf" /> <span className="dock-text">Open PDF</span>
        </button>
        <button
          type="button"
          className="dock-btn"
          onClick={onDownloadPdf}
          title="Download PDF directly"
          aria-label="Download PDF Resume"
        >
          <i className="fas fa-download" /> <span className="dock-text">Download PDF</span>
        </button>
        <div className="dock-divider" />
        <button
          type="button"
          className="dock-btn"
          onClick={() => onScrollToSection('architecture')}
          title="System Architecture Blueprint"
          aria-label="Architecture Blueprint"
        >
          <i className="fas fa-network-wired" /> <span className="dock-text">Architecture</span>
        </button>
        <button
          type="button"
          className="dock-btn"
          onClick={onOpenAdmin}
          title="Open Admin Control Panel"
          aria-label="Admin Control Panel"
        >
          <i className="fas fa-sliders" /> <span className="dock-text">Admin</span>
        </button>
        <button
          type="button"
          className="dock-btn"
          onClick={onToggleTheme}
          title="Toggle Dark/Light"
          aria-label="Toggle Theme"
        >
          <i className="fas fa-circle-half-stroke" />
        </button>
        <button
          type="button"
          className="dock-btn"
          onClick={scrollToTop}
          title="Scroll to top"
          aria-label="Scroll to Top"
        >
          <i className="fas fa-arrow-up" />
        </button>
      </div>

      <button
        type="button"
        id="btnBackToTop"
        className={showBackToTop ? 'visible' : ''}
        onClick={scrollToTop}
        title="Back to top"
      >
        <i className="fas fa-arrow-up" />
      </button>
    </>
  );
}
