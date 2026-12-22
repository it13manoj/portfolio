import React from 'react';
import ImageUploader from '../ImageUploader';

const CATEGORY_OPTIONS = [
  { id: 'java', label: 'Java & Spring' },
  { id: 'aws', label: 'AWS Cloud' },
  { id: 'frontend', label: 'React & Vue' },
  { id: 'enterprise', label: 'Enterprise' }
];

export default function ExperienceProjectsEditor({ db, onUpdateDb, mode = 'projects' }) {
  const experience = Array.isArray(db.experience) ? db.experience : [];
  const projects = Array.isArray(db.projects) ? db.projects : [];

  const moveItem = (arr, idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    return copy;
  };

  if (mode === 'experience') {
    const updateExp = (idx, field, val) => {
      onUpdateDb({
        ...db,
        experience: experience.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
      });
    };

    const addExp = () => {
      onUpdateDb({
        ...db,
        experience: [
          {
            id: 'exp-' + Date.now(),
            year: '2026 – Present',
            company: 'New Company Ltd.',
            role: 'Lead Engineer — Architecture & Cloud',
            tag: 'Current',
            current: true,
            pdfHeader: 'New Company Ltd. — Lead Engineer',
            pdfDuration: '2026 – Present',
            pdfRole: 'Lead Software Engineer',
            pdfClient: 'Enterprise Practice',
            bullets: ['Designed scalable cloud microservices.']
          },
          ...experience
        ]
      });
    };

    const removeExp = (idx) => {
      onUpdateDb({
        ...db,
        experience: experience.filter((_, i) => i !== idx)
      });
    };

    return (
      <div>
        <div className="admin-panel-head">
          <h3>
            <i className="fas fa-briefcase" /> Career Timeline &amp; Experience
          </h3>
          <button type="button" className="admin-btn primary" onClick={addExp}>
            <i className="fas fa-plus" /> Add Company
          </button>
        </div>

        {experience.map((exp, idx) => (
          <div key={exp.id || idx} className="admin-card">
            <div className="admin-card-title">
              <span>
                #{idx + 1} · {exp.company}
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="admin-btn sm"
                  onClick={() => onUpdateDb({ ...db, experience: moveItem(experience, idx, -1) })}
                  disabled={idx === 0}
                >
                  <i className="fas fa-arrow-up" />
                </button>
                <button
                  type="button"
                  className="admin-btn sm"
                  onClick={() => onUpdateDb({ ...db, experience: moveItem(experience, idx, 1) })}
                  disabled={idx === experience.length - 1}
                >
                  <i className="fas fa-arrow-down" />
                </button>
                <button type="button" className="admin-btn danger sm" onClick={() => removeExp(idx)}>
                  <i className="fas fa-trash" /> Delete
                </button>
              </div>
            </div>

            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Company Name</label>
                <input
                  className="admin-input"
                  value={exp.company || ''}
                  onChange={(e) => updateExp(idx, 'company', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Timeline Period</label>
                <input
                  className="admin-input"
                  value={exp.year || ''}
                  onChange={(e) => updateExp(idx, 'year', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Duration / Status Badge</label>
                <input
                  className="admin-input"
                  value={exp.tag || ''}
                  onChange={(e) => updateExp(idx, 'tag', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Current Role?</label>
                <select
                  className="admin-select"
                  value={exp.current ? 'true' : 'false'}
                  onChange={(e) => updateExp(idx, 'current', e.target.value === 'true')}
                >
                  <option value="true">Yes (Green Active Pulse)</option>
                  <option value="false">Past Role</option>
                </select>
              </div>
              <div className="admin-field full">
                <label>Timeline Role Description</label>
                <input
                  className="admin-input"
                  value={exp.role || ''}
                  onChange={(e) => updateExp(idx, 'role', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>PDF Header Line</label>
                <input
                  className="admin-input"
                  value={exp.pdfHeader || ''}
                  onChange={(e) => updateExp(idx, 'pdfHeader', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>PDF Duration Badge</label>
                <input
                  className="admin-input"
                  value={exp.pdfDuration || ''}
                  onChange={(e) => updateExp(idx, 'pdfDuration', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>PDF Sub-role</label>
                <input
                  className="admin-input"
                  value={exp.pdfRole || ''}
                  onChange={(e) => updateExp(idx, 'pdfRole', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>PDF Location / Client Site</label>
                <input
                  className="admin-input"
                  value={exp.pdfClient || ''}
                  onChange={(e) => updateExp(idx, 'pdfClient', e.target.value)}
                />
              </div>
              <div className="admin-field full">
                <label>Company-Level PDF Bullets (1 per line, optional)</label>
                <textarea
                  className="admin-textarea"
                  value={(exp.bullets || []).join('\n')}
                  onChange={(e) =>
                    updateExp(
                      idx,
                      'bullets',
                      e.target.value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    )
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Projects Editor
  const updateProj = (idx, field, val) => {
    onUpdateDb({
      ...db,
      projects: projects.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    });
  };

  const toggleCategory = (idx, catId) => {
    const current = projects[idx].categories || [];
    const next = current.includes(catId) ? current.filter((c) => c !== catId) : [...current, catId];
    updateProj(idx, 'categories', next);
  };

  const addProj = () => {
    const nextNum = String(projects.length + 1).padStart(2, '0');
    onUpdateDb({
      ...db,
      projects: [
        {
          id: 'proj-' + Date.now(),
          num: nextNum,
          companyId: experience[0]?.id || '',
          title: 'New Enterprise Project',
          pdfTitle: `Project ${projects.length + 1}: New Enterprise Project`,
          role: 'Sr. Software Engineer',
          team: 'Team: 4',
          period: '2026 – Present',
          categories: ['java', 'enterprise'],
          description: 'Describe the core architecture, domain, and business impact.',
          bullets: ['Engineered distributed RESTful microservices and cloud deployment.'],
          stack: ['Java 17', 'Spring Boot', 'React.js', 'AWS'],
          pdfTech: 'Java 17, Spring Boot, React.js, AWS',
          image: ''
        },
        ...projects
      ]
    });
  };

  const removeProj = (idx) => {
    onUpdateDb({
      ...db,
      projects: projects.filter((_, i) => i !== idx)
    });
  };

  return (
    <div>
      <div className="admin-panel-head">
        <h3>
          <i className="fas fa-diagram-project" /> Projects &amp; Images ({projects.length})
        </h3>
        <button type="button" className="admin-btn primary" onClick={addProj}>
          <i className="fas fa-plus" /> Add Project
        </button>
      </div>

      {projects.map((proj, idx) => (
        <div key={proj.id || idx} className="admin-card">
          <div className="admin-card-title">
            <span>
              {proj.num || String(idx + 1).padStart(2, '0')} · {proj.title}
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="admin-btn sm"
                onClick={() => onUpdateDb({ ...db, projects: moveItem(projects, idx, -1) })}
                disabled={idx === 0}
              >
                <i className="fas fa-arrow-up" />
              </button>
              <button
                type="button"
                className="admin-btn sm"
                onClick={() => onUpdateDb({ ...db, projects: moveItem(projects, idx, 1) })}
                disabled={idx === projects.length - 1}
              >
                <i className="fas fa-arrow-down" />
              </button>
              <button type="button" className="admin-btn danger sm" onClick={() => removeProj(idx)}>
                <i className="fas fa-trash" /> Delete
              </button>
            </div>
          </div>

          <div className="admin-form-grid">
            <ImageUploader
              label="Project Cover / Screenshot Image (Optional)"
              value={proj.image}
              onChange={(val) => updateProj(idx, 'image', val)}
              maxDimension={900}
              placeholderText="Displayed at the top of the project card. Auto-compressed inside JSON DB."
            />

            <div className="admin-field">
              <label>Project Title</label>
              <input
                className="admin-input"
                value={proj.title || ''}
                onChange={(e) => updateProj(idx, 'title', e.target.value)}
              />
            </div>

            <div className="admin-field">
              <label>Card Number Badge</label>
              <input
                className="admin-input mono"
                value={proj.num || ''}
                onChange={(e) => updateProj(idx, 'num', e.target.value)}
              />
            </div>

            <div className="admin-field">
              <label>Role</label>
              <input
                className="admin-input"
                value={proj.role || ''}
                onChange={(e) => updateProj(idx, 'role', e.target.value)}
              />
            </div>

            <div className="admin-field">
              <label>Team Size</label>
              <input
                className="admin-input"
                value={proj.team || ''}
                onChange={(e) => updateProj(idx, 'team', e.target.value)}
              />
            </div>

            <div className="admin-field">
              <label>Duration / Period</label>
              <input
                className="admin-input"
                value={proj.period || ''}
                onChange={(e) => updateProj(idx, 'period', e.target.value)}
              />
            </div>

            <div className="admin-field">
              <label>Company Group (For PDF Resume)</label>
              <select
                className="admin-select"
                value={proj.companyId || ''}
                onChange={(e) => updateProj(idx, 'companyId', e.target.value)}
              >
                <option value="">Independent / Other</option>
                {experience.map((exp) => (
                  <option key={exp.id} value={exp.id}>
                    {exp.company}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field full">
              <label>Filter Categories</label>
              <div className="admin-chip-group">
                {CATEGORY_OPTIONS.map((cat) => {
                  const active = (proj.categories || []).includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`admin-cat-pill ${active ? 'active' : ''}`}
                      onClick={() => toggleCategory(idx, cat.id)}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="admin-field full">
              <label>Summary Description</label>
              <textarea
                className="admin-textarea"
                value={proj.description || ''}
                onChange={(e) => updateProj(idx, 'description', e.target.value)}
              />
            </div>

            <div className="admin-field full">
              <label>Achievement Bullets (1 per line)</label>
              <textarea
                className="admin-textarea"
                value={(proj.bullets || []).join('\n')}
                onChange={(e) =>
                  updateProj(
                    idx,
                    'bullets',
                    e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  )
                }
              />
            </div>

            <div className="admin-field full">
              <label>Tech Stack Tags (comma-separated)</label>
              <input
                className="admin-input"
                value={(proj.stack || []).join(', ')}
                onChange={(e) =>
                  updateProj(
                    idx,
                    'stack',
                    e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  )
                }
              />
            </div>

            <div className="admin-field">
              <label>PDF Project Heading</label>
              <input
                className="admin-input"
                value={proj.pdfTitle || ''}
                onChange={(e) => updateProj(idx, 'pdfTitle', e.target.value)}
              />
            </div>

            <div className="admin-field">
              <label>PDF Tech Stack Strip</label>
              <input
                className="admin-input"
                value={proj.pdfTech || ''}
                onChange={(e) => updateProj(idx, 'pdfTech', e.target.value)}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
