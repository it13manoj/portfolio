import React from 'react';

export default function AboutSkillsEditor({ db, onUpdateDb }) {
  const about = db.about || {};
  const skills = db.skills || {};

  const paragraphs = Array.isArray(about.paragraphs) ? about.paragraphs : [];
  const highlights = Array.isArray(about.highlights) ? about.highlights : [];
  const cards = Array.isArray(skills.cards) ? skills.cards : [];
  const gauges = Array.isArray(skills.gauges) ? skills.gauges : [];
  const techCloud = Array.isArray(skills.techCloud) ? skills.techCloud : [];
  const pdfSkills = Array.isArray(skills.pdfSkills) ? skills.pdfSkills : [];

  const updateAbout = (field, val) => {
    onUpdateDb({ ...db, about: { ...about, [field]: val } });
  };

  const updateSkills = (field, val) => {
    onUpdateDb({ ...db, skills: { ...skills, [field]: val } });
  };

  return (
    <div>
      <div className="admin-panel-head">
        <h3>
          <i className="fas fa-layer-group" /> About, Skills &amp; Competencies
        </h3>
      </div>

      {/* About Paragraphs */}
      <div className="admin-card">
        <div className="admin-card-title">
          <span>About Me Paragraphs</span>
          <button
            type="button"
            className="admin-btn sm primary"
            onClick={() => updateAbout('paragraphs', [...paragraphs, 'New summary paragraph...'])}
          >
            <i className="fas fa-plus" /> Add Paragraph
          </button>
        </div>

        {paragraphs.map((p, idx) => (
          <div key={idx} className="admin-item-row">
            <div className="admin-item-header">
              <strong>Paragraph {idx + 1}</strong>
              <button
                type="button"
                className="admin-btn danger sm"
                onClick={() => updateAbout('paragraphs', paragraphs.filter((_, i) => i !== idx))}
              >
                <i className="fas fa-trash" /> Remove
              </button>
            </div>
            <textarea
              className="admin-textarea"
              value={p}
              onChange={(e) => {
                const next = paragraphs.map((item, i) => (i === idx ? e.target.value : item));
                updateAbout('paragraphs', next);
              }}
            />
          </div>
        ))}

        <div className="admin-field full" style={{ marginTop: 12 }}>
          <label>PDF Resume Executive Summary</label>
          <textarea
            className="admin-textarea"
            value={about.pdfSummary || ''}
            onChange={(e) => updateAbout('pdfSummary', e.target.value)}
          />
        </div>
      </div>

      {/* About Highlights */}
      <div className="admin-card">
        <div className="admin-card-title">
          <span>About Highlights Grid</span>
          <button
            type="button"
            className="admin-btn sm primary"
            onClick={() =>
              updateAbout('highlights', [
                ...highlights,
                { id: 'hl-' + Date.now(), icon: 'fas fa-check', text: 'New Highlight' }
              ])
            }
          >
            <i className="fas fa-plus" /> Add Highlight
          </button>
        </div>
        {highlights.map((hl, idx) => (
          <div key={hl.id || idx} className="admin-item-row">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Icon Class</label>
                <input
                  className="admin-input mono"
                  value={hl.icon || ''}
                  onChange={(e) =>
                    updateAbout(
                      'highlights',
                      highlights.map((item, i) => (i === idx ? { ...item, icon: e.target.value } : item))
                    )
                  }
                />
              </div>
              <div className="admin-field">
                <label>Highlight Text</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="admin-input"
                    value={hl.text || ''}
                    onChange={(e) =>
                      updateAbout(
                        'highlights',
                        highlights.map((item, i) => (i === idx ? { ...item, text: e.target.value } : item))
                      )
                    }
                  />
                  <button
                    type="button"
                    className="admin-btn danger sm"
                    onClick={() => updateAbout('highlights', highlights.filter((_, i) => i !== idx))}
                  >
                    <i className="fas fa-trash" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Core Skill Cards */}
      <div className="admin-card">
        <div className="admin-card-title">
          <span>Core Expertise Cards</span>
          <button
            type="button"
            className="admin-btn sm primary"
            onClick={() =>
              updateSkills('cards', [
                ...cards,
                {
                  id: 'sk-' + Date.now(),
                  icon: 'fas fa-code',
                  years: '3+ yrs',
                  title: 'New Skill Domain',
                  description: 'Key capabilities and architectural tooling.'
                }
              ])
            }
          >
            <i className="fas fa-plus" /> Add Skill Card
          </button>
        </div>

        {cards.map((card, idx) => (
          <div key={card.id || idx} className="admin-item-row">
            <div className="admin-item-header">
              <strong>{card.title || `Skill ${idx + 1}`}</strong>
              <button
                type="button"
                className="admin-btn danger sm"
                onClick={() => updateSkills('cards', cards.filter((_, i) => i !== idx))}
              >
                <i className="fas fa-trash" /> Delete
              </button>
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Title</label>
                <input
                  className="admin-input"
                  value={card.title || ''}
                  onChange={(e) =>
                    updateSkills(
                      'cards',
                      cards.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c))
                    )
                  }
                />
              </div>
              <div className="admin-field">
                <label>Years Pill</label>
                <input
                  className="admin-input"
                  value={card.years || ''}
                  onChange={(e) =>
                    updateSkills(
                      'cards',
                      cards.map((c, i) => (i === idx ? { ...c, years: e.target.value } : c))
                    )
                  }
                />
              </div>
              <div className="admin-field full">
                <label>Icon Class</label>
                <input
                  className="admin-input mono"
                  value={card.icon || ''}
                  onChange={(e) =>
                    updateSkills(
                      'cards',
                      cards.map((c, i) => (i === idx ? { ...c, icon: e.target.value } : c))
                    )
                  }
                />
              </div>
              <div className="admin-field full">
                <label>Description</label>
                <textarea
                  className="admin-textarea"
                  value={card.description || ''}
                  onChange={(e) =>
                    updateSkills(
                      'cards',
                      cards.map((c, i) => (i === idx ? { ...c, description: e.target.value } : c))
                    )
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Competency Gauges */}
      <div className="admin-card">
        <div className="admin-card-title">
          <span>Competency Progress Gauges</span>
          <button
            type="button"
            className="admin-btn sm primary"
            onClick={() =>
              updateSkills('gauges', [
                ...gauges,
                { id: 'g-' + Date.now(), label: 'New Competency', percentage: 85 }
              ])
            }
          >
            <i className="fas fa-plus" /> Add Gauge
          </button>
        </div>

        {gauges.map((g, idx) => (
          <div key={g.id || idx} className="admin-item-row">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Skill Area</label>
                <input
                  className="admin-input"
                  value={g.label || ''}
                  onChange={(e) =>
                    updateSkills(
                      'gauges',
                      gauges.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                    )
                  }
                />
              </div>
              <div className="admin-field">
                <label>Proficiency ({g.percentage}%)</label>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    style={{ flex: 1 }}
                    value={g.percentage}
                    onChange={(e) =>
                      updateSkills(
                        'gauges',
                        gauges.map((item, i) =>
                          i === idx ? { ...item, percentage: parseInt(e.target.value, 10) } : item
                        )
                      )
                    }
                  />
                  <button
                    type="button"
                    className="admin-btn danger sm"
                    onClick={() => updateSkills('gauges', gauges.filter((_, i) => i !== idx))}
                  >
                    <i className="fas fa-trash" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tech Cloud */}
      <div className="admin-card">
        <div className="admin-card-title">
          <span>Interactive Tech Cloud Tags</span>
          <button
            type="button"
            className="admin-btn sm primary"
            onClick={() =>
              updateSkills('techCloud', [
                ...techCloud,
                { id: 't-' + Date.now(), icon: '', label: 'New Tech' }
              ])
            }
          >
            <i className="fas fa-plus" /> Add Tag
          </button>
        </div>

        <div className="admin-form-grid">
          {techCloud.map((tag, idx) => (
            <div key={tag.id || idx} className="admin-item-row" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="admin-input"
                  placeholder="Label"
                  value={tag.label || ''}
                  onChange={(e) =>
                    updateSkills(
                      'techCloud',
                      techCloud.map((t, i) => (i === idx ? { ...t, label: e.target.value } : t))
                    )
                  }
                />
                <input
                  className="admin-input mono"
                  style={{ maxWidth: 140 }}
                  placeholder="Icon class"
                  value={tag.icon || ''}
                  onChange={(e) =>
                    updateSkills(
                      'techCloud',
                      techCloud.map((t, i) => (i === idx ? { ...t, icon: e.target.value } : t))
                    )
                  }
                />
                <button
                  type="button"
                  className="admin-btn danger sm"
                  onClick={() => updateSkills('techCloud', techCloud.filter((_, i) => i !== idx))}
                >
                  <i className="fas fa-trash" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PDF Categorized Skills */}
      <div className="admin-card">
        <div className="admin-card-title">
          <span>PDF Resume Skills Categories</span>
          <button
            type="button"
            className="admin-btn sm primary"
            onClick={() =>
              updateSkills('pdfSkills', [
                ...pdfSkills,
                { id: 'ps-' + Date.now(), category: 'Category:', list: 'Skill 1, Skill 2' }
              ])
            }
          >
            <i className="fas fa-plus" /> Add Row
          </button>
        </div>

        {pdfSkills.map((ps, idx) => (
          <div key={ps.id || idx} className="admin-item-row">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Category</label>
                <input
                  className="admin-input"
                  value={ps.category || ''}
                  onChange={(e) =>
                    updateSkills(
                      'pdfSkills',
                      pdfSkills.map((item, i) => (i === idx ? { ...item, category: e.target.value } : item))
                    )
                  }
                />
              </div>
              <div className="admin-field">
                <label>Comma-Separated Skills</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="admin-input"
                    value={ps.list || ''}
                    onChange={(e) =>
                      updateSkills(
                        'pdfSkills',
                        pdfSkills.map((item, i) => (i === idx ? { ...item, list: e.target.value } : item))
                      )
                    }
                  />
                  <button
                    type="button"
                    className="admin-btn danger sm"
                    onClick={() => updateSkills('pdfSkills', pdfSkills.filter((_, i) => i !== idx))}
                  >
                    <i className="fas fa-trash" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
