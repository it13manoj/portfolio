import React, { useEffect, useMemo, useState } from 'react';
import { getTemplateById, RESUME_TEMPLATES } from '../utils/resumeTemplates';
import { buildResumePdf } from '../utils/pdfGenerator';

export default function ResumeModal({
  isOpen,
  db,
  selectedTemplateId,
  onSelectTemplate,
  onClose,
  onDownloadPdf,
  onDownloadCustomName,
  onOpenNewTab,
  onPrint
}) {
  const [viewMode, setViewMode] = useState('pdf'); // 'pdf' (live jsPDF) | 'html'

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

  const tpl = getTemplateById(selectedTemplateId);
  const pdfSettings = db?.pdfSettings || {};

  const pdfBlobUrl = useMemo(() => {
    if (!isOpen || !db || viewMode !== 'pdf') return '';
    try {
      const doc = buildResumePdf(db, { ...pdfSettings, templateId: tpl.id });
      if (!doc) return '';
      const blob = doc.output('blob');
      return URL.createObjectURL(blob);
    } catch {
      return '';
    }
  }, [isOpen, db, tpl.id, pdfSettings, viewMode]);

  useEffect(() => {
    return () => {
      if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl);
    };
  }, [pdfBlobUrl]);

  if (!isOpen || !db) return null;

  const { profile, about, skills, experience, projects, education } = db;
  const techTags = skills?.techCloud || [];
  const [c1, c2] = tpl.previewColors;

  const isCenteredHeader = tpl.layout === 'ats-centered';
  const fontPref = pdfSettings.fontFamily && pdfSettings.fontFamily !== 'auto' ? pdfSettings.fontFamily : tpl.font;
  const fontCss =
    fontPref === 'times'
      ? 'Georgia, "Times New Roman", serif'
      : fontPref === 'courier'
      ? '"JetBrains Mono", monospace'
      : 'inherit';

  const isDarkBanner = [
    'executive-navy',
    'emerald-architect',
    'tech-mono-dark',
    'compact-two-column',
    'cobalt-boxed',
    'modern-sidebar',
    'obsidian-gold',
    'oceanic-cyan-rail',
    'midnight-violet-saas',
    'steel-blue-timeline',
    'mono-cyber-blueprint'
  ].includes(tpl.id);

  const customHex = pdfSettings.accentColor && pdfSettings.accentColor !== 'auto' ? pdfSettings.accentColor : '';
  const accentHex = customHex || (isDarkBanner ? c2 : c1);

  const showSummary = pdfSettings.showSummary !== false;
  const showSkills = pdfSettings.showSkills !== false;
  const showExperience = pdfSettings.showExperience !== false;
  const showEducation = pdfSettings.showEducation !== false;
  const includeAvatar = pdfSettings.includeAvatar !== false;
  const sectionOrder = pdfSettings.sectionOrder || 'summary-skills-experience-education';

  const renderSummarySec = () =>
    showSummary && (
      <section key="summary" style={{ marginBottom: 18 }}>
        <h2
          style={{
            fontSize: '.94rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            borderBottom: `1.5px solid ${accentHex}`,
            paddingBottom: 5,
            marginBottom: 8
          }}
        >
          Professional Summary
        </h2>
        <p style={{ fontSize: '.86rem', lineHeight: 1.65, opacity: 0.9 }}>{about.pdfSummary}</p>
      </section>
    );

  const renderSkillsSec = () =>
    showSkills && (
      <section key="skills" style={{ marginBottom: 18 }}>
        <h2
          style={{
            fontSize: '.94rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            borderBottom: `1.5px solid ${accentHex}`,
            paddingBottom: 5,
            marginBottom: 8
          }}
        >
          Technical Skills &amp; Competencies
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {techTags.map((t, i) => (
            <span key={t.id || i} className="tag">
              {t.label}
            </span>
          ))}
        </div>
      </section>
    );

  const renderExpSec = () =>
    showExperience && (
      <section key="experience" style={{ marginBottom: 18 }}>
        <h2
          style={{
            fontSize: '.94rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            borderBottom: `1.5px solid ${accentHex}`,
            paddingBottom: 5,
            marginBottom: 12
          }}
        >
          Work Experience &amp; Projects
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
                <span style={{ color: accentHex, fontSize: '.8rem' }}>
                  {exp.pdfDuration || exp.year}
                </span>
              </div>
              {exp.pdfClient && (
                <div style={{ fontSize: '.82rem', opacity: 0.72, marginBottom: 4 }}>
                  {exp.pdfClient}
                </div>
              )}
              {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                <ul style={{ paddingLeft: 18, fontSize: '.82rem', margin: '4px 0' }}>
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
                    borderLeft: `2px solid ${accentHex}`
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '.86rem' }}>
                    {proj.pdfTitle || proj.title}
                  </div>
                  <div style={{ fontSize: '.78rem', opacity: 0.75, marginBottom: 4 }}>
                    {(proj.stack || []).join(', ')} · {proj.period}
                  </div>
                  <ul style={{ paddingLeft: 18, fontSize: '.82rem', margin: 0 }}>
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
    );

  const renderEduSec = () =>
    showEducation && (
      <section key="education">
        <h2
          style={{
            fontSize: '.94rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            borderBottom: `1.5px solid ${accentHex}`,
            paddingBottom: 5,
            marginBottom: 8
          }}
        >
          Education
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
              <span style={{ color: accentHex }}>
                {edu.year} · {edu.score}
              </span>
            </div>
            <div style={{ fontSize: '.8rem', opacity: 0.8 }}>{edu.institution}</div>
          </div>
        ))}
      </section>
    );

  const orderMap = {
    'summary-skills-experience-education': [renderSummarySec, renderSkillsSec, renderExpSec, renderEduSec],
    'summary-experience-skills-education': [renderSummarySec, renderExpSec, renderSkillsSec, renderEduSec],
    'skills-summary-experience-education': [renderSkillsSec, renderSummarySec, renderExpSec, renderEduSec]
  };
  const sectionsSequence = orderMap[sectionOrder] || orderMap['summary-skills-experience-education'];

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
            <i className="fas fa-file-pdf" /> {profile.fullName} — {tpl.name}
          </h3>
          <div className="modal-head-actions">
            <select
              className="tpl-select-inline"
              value={tpl.id}
              onChange={(e) => onSelectTemplate(e.target.value)}
              aria-label="Choose Resume Template"
              title="Switch PDF & Preview Template"
            >
              {RESUME_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.badge})
                </option>
              ))}
            </select>

            <div className="modal-view-switch">
              <button
                type="button"
                className={`modal-view-btn ${viewMode === 'pdf' ? 'active' : ''}`}
                onClick={() => setViewMode('pdf')}
              >
                Live PDF
              </button>
              <button
                type="button"
                className={`modal-view-btn ${viewMode === 'html' ? 'active' : ''}`}
                onClick={() => setViewMode('html')}
              >
                Web View
              </button>
            </div>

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
              <i className="fas fa-arrow-up-right-from-square" /> New Tab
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
          {viewMode === 'pdf' && pdfBlobUrl ? (
            <iframe
              key={pdfBlobUrl}
              src={pdfBlobUrl}
              title={`Resume Preview - ${tpl.name}`}
              className="pdf-live-frame"
            />
          ) : (
            <div
              className="resume-doc"
              id="printableResumeView"
              style={{ fontFamily: fontCss, overflow: 'hidden' }}
            >
              <header
                style={{
                  background: isDarkBanner ? c1 : 'transparent',
                  color: isDarkBanner ? '#ffffff' : 'inherit',
                  padding: isDarkBanner ? '20px 22px' : '0 0 14px 0',
                  borderRadius: isDarkBanner ? 10 : 0,
                  marginBottom: 18,
                  borderBottom: `3px solid ${accentHex}`,
                  textAlign: isCenteredHeader ? 'center' : 'left',
                  display: isCenteredHeader ? 'block' : 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 16,
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ flex: 1 }}>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 3 }}>
                    {(profile.fullName || '').toUpperCase()}
                  </h1>
                  <div style={{ fontSize: '1rem', color: accentHex, fontWeight: 700, marginBottom: 6 }}>
                    {profile.title}
                  </div>
                  <div style={{ fontSize: '.83rem', opacity: 0.88, lineHeight: 1.6 }}>
                    <strong>Email:</strong> {profile.email} &nbsp;|&nbsp;
                    <strong>Phone:</strong> {profile.phone} &nbsp;|&nbsp;
                    <strong>Location:</strong> {profile.fullLocation}
                    <br />
                    <strong>Core Stack:</strong> {profile.coreStackSummary}
                  </div>
                </div>
                {profile.avatarImage && includeAvatar && !isCenteredHeader && (
                  <img
                    src={profile.avatarImage}
                    alt={profile.fullName}
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: 14,
                      objectFit: 'cover',
                      border: `2px solid ${accentHex}`
                    }}
                  />
                )}
              </header>

              {sectionsSequence.map((renderFn) => renderFn())}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
