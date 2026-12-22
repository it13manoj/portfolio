import React from 'react';

export default function ResumeSection({
  profile,
  projectsCount,
  education,
  onOpenPdf,
  onDownloadPdf,
  onDownloadCustomName,
  onPrint
}) {
  const topEdu = education?.[0];

  return (
    <section className="section" id="resume">
      <div className="section-head">
        <h2>
          <span className="icon-box">
            <i className="fas fa-file-pdf" />
          </span>{' '}
          Resume Center
        </h2>
        <span className="count">A4 Formatted · 100% Complete</span>
      </div>

      <div className="resume-preview">
        <div className="preview-icon">
          <i className="fas fa-file-pdf" />
        </div>
        <h3>{profile.fullName} — Official Curriculum Vitae</h3>
        <p>
          Complete professional curriculum vitae detailing {profile.experienceYears} years of IT engineering,
          all companies, all {projectsCount} projects with complete bullet points, core technical skills,
          and academic degrees. Download the official PDF or open it instantly in your browser.
        </p>

        <div className="resume-actions">
          <button type="button" className="btn-resume btn-hero" onClick={onOpenPdf}>
            <i className="fas fa-file-pdf" /> Open Resume in PDF
          </button>
          <button type="button" className="btn-resume outline btn-hero" onClick={onDownloadPdf}>
            <i className="fas fa-download" /> Download Resume (PDF)
          </button>
          <button
            type="button"
            className="btn-resume outline btn-hero"
            onClick={onDownloadCustomName}
            title="Choose your custom filename for PDF"
          >
            <i className="fas fa-file-signature" /> Download by Name...
          </button>
          <button type="button" className="btn-resume secondary btn-hero" onClick={onPrint}>
            <i className="fas fa-print" /> Print / Save as PDF
          </button>
        </div>

        <div className="resume-meta">
          <span>
            <i className="fas fa-file-lines" /> Formatted A4 Document
          </span>
          <span>
            <i className="fas fa-briefcase" /> {profile.experienceYears} Years Experience
          </span>
          <span>
            <i className="fas fa-code" /> {projectsCount} Flagship Projects
          </span>
          {topEdu && (
            <span>
              <i className="fas fa-graduation-cap" /> {topEdu.degree}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
