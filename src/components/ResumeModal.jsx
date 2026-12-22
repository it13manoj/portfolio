import React, { useEffect } from 'react';

export default function ResumeModal({
  isOpen,
  db,
  onClose,
  onDownloadPdf,
  onDownloadCustomName,
  onOpenNewTab,
  onPrint
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen || !db) return null;

  const { profile, about, skills, experience, projects, education } = db;
  const techTags = skills?.techCloud || [];

  return (
    <div
      className="modal-overlay active"
      id="resumeModal"
      onClick={(e) => {
        if (e.target.id === 'resumeModal') onClose();
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <h3>
            <i className="fas fa-file-pdf" /> {profile.fullName} — Curriculum Vitae
          </h3>
          <div className="modal-head-actions">
            <button type="button" className="btn-resume" onClick={onDownloadPdf}>
              <i className="fas fa-download" /> Download PDF
            </button>
            <button
              type="button"
              className="btn-resume outline"
              onClick={onDownloadCustomName}
              title="Specify custom filename before saving"
            >
              <i className="fas fa-file-signature" /> By Name...
            </button>
            <button type="button" className="btn-resume outline" onClick={onOpenNewTab}>
              <i className="fas fa-arrow-up-right-from-square" /> Open in New Tab
            </button>
            <button type="button" className="btn-resume secondary" onClick={onPrint}>
              <i className="fas fa-print" /> Print
            </button>
            <button type="button" className="modal-close" onClick={onClose} title="Close Modal">
              <i className="fas fa-times" />
            </button>
          </div>
        </div>

        <div className="modal-body">
          <div className="resume-doc" id="printableResumeView">
            <header
              style={{
                borderBottom: '2px solid var(--accent)',
                paddingBottom: 14,
                marginBottom: 18,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap'
              }}
            >
              <div style={{ flex: 1 }}>
                <h1 style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--text)', marginBottom: 3 }}>
                  {(profile.fullName || '').toUpperCase()}
                </h1>
                <div style={{ fontSize: '1.05rem', color: 'var(--accent)', fontWeight: 700, marginBottom: 6 }}>
                  {profile.title}
                </div>
                <div style={{ fontSize: '.84rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  <strong>Email:</strong> {profile.email} &nbsp;|&nbsp;
                  <strong>Phone:</strong> {profile.phone} &nbsp;|&nbsp;
                  <strong>Location:</strong> {profile.fullLocation}
                  <br />
                  <strong>Core Stack:</strong> {profile.coreStackSummary}
                </div>
              </div>
              {profile.avatarImage && (
                <img
                  src={profile.avatarImage}
                  alt={profile.fullName}
                  style={{
                    width: 74,
                    height: 74,
                    borderRadius: 14,
                    objectFit: 'cover',
                    border: '2px solid var(--accent-border)'
                  }}
                />
              )}
            </header>

            <section style={{ marginBottom: 18 }}>
              <h2
                style={{
                  fontSize: '.95rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--text)',
                  borderBottom: '1px solid var(--border)',
                  paddingBottom: 5,
                  marginBottom: 8
                }}
              >
                <i className="fas fa-user" style={{ color: 'var(--accent)', marginRight: 6 }} /> Professional Summary
              </h2>
              <p style={{ fontSize: '.86rem', color: 'var(--text-muted)', lineHeight: 1.65 }}>
                {about.pdfSummary}
              </p>
            </section>

            <section style={{ marginBottom: 18 }}>
              <h2
                style={{
                  fontSize: '.95rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--text)',
                  borderBottom: '1px solid var(--border)',
                  paddingBottom: 5,
                  marginBottom: 8
                }}
              >
                <i className="fas fa-layer-group" style={{ color: 'var(--accent)', marginRight: 6 }} /> Technical Expertise
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {techTags.map((t, i) => (
                  <span key={t.id || i} className="tag">
                    {t.label}
                  </span>
                ))}
              </div>
            </section>

            <section style={{ marginBottom: 18 }}>
              <h2
                style={{
                  fontSize: '.95rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--text)',
                  borderBottom: '1px solid var(--border)',
                  paddingBottom: 5,
                  marginBottom: 12
                }}
              >
                <i className="fas fa-briefcase" style={{ color: 'var(--accent)', marginRight: 6 }} /> Work Experience &amp; Projects
              </h2>

              {(experience || []).map((exp) => {
                const companyProjects = (projects || []).filter((p) => p.companyId === exp.id);
                return (
                  <div key={exp.id} style={{ marginBottom: 14 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        fontWeight: 700,
                        flexWrap: 'wrap',
                        gap: 8
                      }}
                    >
                      <span>{exp.pdfHeader || `${exp.company} — ${exp.role}`}</span>
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          color: 'var(--accent)',
                          fontSize: '.8rem'
                        }}
                      >
                        {exp.pdfDuration || exp.year}
                      </span>
                    </div>
                    {exp.pdfClient && (
                      <div style={{ fontSize: '.82rem', color: 'var(--text-soft)', marginBottom: 4 }}>
                        {exp.pdfClient}
                      </div>
                    )}
                    {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                      <ul style={{ paddingLeft: 18, fontSize: '.82rem', color: 'var(--text-muted)', margin: '4px 0' }}>
                        {exp.bullets.map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}

                    {companyProjects.map((proj) => (
                      <div
                        key={proj.id}
                        style={{
                          marginTop: 8,
                          paddingLeft: 10,
                          borderLeft: '2px solid var(--accent-border)'
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: '.86rem' }}>{proj.pdfTitle || proj.title}</div>
                        <div style={{ fontSize: '.78rem', color: 'var(--text-soft)', marginBottom: 4 }}>
                          {(proj.stack || []).join(', ')} · {proj.period}
                        </div>
                        <ul style={{ paddingLeft: 18, fontSize: '.82rem', color: 'var(--text-muted)', margin: 0 }}>
                          {(proj.bullets || []).map((b, bIdx) => (
                            <li key={bIdx}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              })}
            </section>

            <section>
              <h2
                style={{
                  fontSize: '.95rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--text)',
                  borderBottom: '1px solid var(--border)',
                  paddingBottom: 5,
                  marginBottom: 8
                }}
              >
                <i className="fas fa-graduation-cap" style={{ color: 'var(--accent)', marginRight: 6 }} /> Academic Details
              </h2>
              {(education || []).map((edu, idx) => (
                <div key={edu.id || idx} style={{ marginBottom: idx < education.length - 1 ? 8 : 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '.86rem',
                      fontWeight: 600,
                      flexWrap: 'wrap',
                      gap: 8
                    }}
                  >
                    <span>{edu.degree}</span>
                    <span style={{ color: 'var(--accent)', fontFamily: "'JetBrains Mono', monospace" }}>
                      {edu.year} · {edu.score}
                    </span>
                  </div>
                  <div style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>{edu.institution}</div>
                </div>
              ))}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
