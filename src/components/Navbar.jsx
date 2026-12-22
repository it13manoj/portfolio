import React, { useEffect, useRef, useState } from 'react';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'resume', label: 'Resume' }
];

export default function Navbar({
  profile,
  theme,
  accent,
  onToggleTheme,
  onSetAccent,
  onScrollToSection,
  onOpenPdf,
  onDownloadPdf,
  onOpenAdmin
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleLinkClick = (id) => {
    setMobileOpen(false);
    onScrollToSection(id);
  };

  return (
    <nav className="topnav" ref={navRef}>
      <a
        href="#top"
        className="topnav-brand"
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        {profile.avatarImage ? (
          <span className="mark" style={{ padding: 0 }}>
            <img
              src={profile.avatarImage}
              alt={profile.fullName}
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }}
            />
          </span>
        ) : (
          <span className="mark">{profile.brandMark || 'MK'}</span>
        )}
        <span>{profile.fullName}</span>
      </a>

      <div className={`topnav-links ${mobileOpen ? 'open' : ''}`} id="topnavLinks">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="nav-link"
            onClick={() => handleLinkClick(item.id)}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          className="nav-link mobile-only-nav-link"
          onClick={() => {
            setMobileOpen(false);
            onOpenAdmin();
          }}
        >
          <i className="fas fa-shield-halved" style={{ marginRight: 6 }} />
          Admin Panel
        </button>
      </div>

      <div className="nav-actions">
        <div className="accent-switcher" title="Customize Accent Glow">
          <span
            className={`accent-dot dot-blue ${accent === 'blue' ? 'active' : ''}`}
            onClick={() => onSetAccent('blue')}
            title="Electric Blue"
          />
          <span
            className={`accent-dot dot-emerald ${accent === 'emerald' ? 'active' : ''}`}
            onClick={() => onSetAccent('emerald')}
            title="Cyber Emerald"
          />
          <span
            className={`accent-dot dot-violet ${accent === 'violet' ? 'active' : ''}`}
            onClick={() => onSetAccent('violet')}
            title="Neon Violet"
          />
        </div>

        <button
          type="button"
          className="btn-theme-toggle"
          onClick={onToggleTheme}
          title="Toggle Dark / Light Mode"
        >
          <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} />
        </button>

        <button
          type="button"
          className="btn-admin-nav"
          onClick={onOpenAdmin}
          title="Open Admin CMS Panel"
        >
          <i className="fas fa-sliders" /> Admin
        </button>

        <button
          type="button"
          className={`btn-mobile-nav ${mobileOpen ? 'active' : ''}`}
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          title="Menu"
        >
          <i className={`fas ${mobileOpen ? 'fa-xmark' : 'fa-bars'}`} />
        </button>

        <button
          type="button"
          className="btn-resume outline"
          onClick={onOpenPdf}
          title="Open PDF in new tab or viewer"
        >
          <i className="fas fa-file-pdf" /> Open PDF
        </button>
        <button
          type="button"
          className="btn-resume"
          onClick={onDownloadPdf}
          title="Download PDF document directly"
        >
          <i className="fas fa-download" /> Download PDF
        </button>
      </div>
    </nav>
  );
}
