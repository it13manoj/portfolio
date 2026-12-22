import React from 'react';
import { RESUME_TEMPLATES } from '../utils/resumeTemplates';

export default function ResumeTemplatePicker({
  selectedTemplateId,
  onSelectTemplate,
  compact = false
}) {
  return (
    <div className="tpl-picker-wrap" style={compact ? { margin: '0 0 14px 0' } : undefined}>
      <div className="tpl-picker-head">
        <h4>
          <i className="fas fa-palette" /> Choose Resume PDF Template ({RESUME_TEMPLATES.length} Styles)
        </h4>
        <span style={{ fontSize: '.78rem', color: 'var(--text-soft)' }}>
          Applied automatically to Open PDF, Download PDF &amp; Preview
        </span>
      </div>

      <div className="tpl-grid">
        {RESUME_TEMPLATES.map((tpl) => {
          const isActive = selectedTemplateId === tpl.id;
          const [c1, c2, c3] = tpl.previewColors;
          return (
            <button
              key={tpl.id}
              type="button"
              className={`tpl-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelectTemplate(tpl.id)}
              title={tpl.description}
            >
              <div
                className="tpl-mini-thumb"
                style={
                  tpl.layout === 'sidebar'
                    ? { flexDirection: 'row' }
                    : undefined
                }
              >
                {tpl.layout === 'sidebar' ? (
                  <>
                    <div style={{ width: '32%', height: '100%', background: c1, borderRight: `2px solid ${c2}` }} />
                    <div className="tpl-mini-body">
                      <div className="tpl-mini-line" style={{ background: c2 }} />
                      <div className="tpl-mini-line short" style={{ background: '#64748b' }} />
                      <div className="tpl-mini-line" style={{ background: '#94a3b8' }} />
                    </div>
                  </>
                ) : (
                  <>
                    <div
                      className="tpl-mini-bar"
                      style={{
                        background: c1,
                        borderBottom: `2px solid ${c2}`
                      }}
                    />
                    <div className="tpl-mini-body">
                      <div className="tpl-mini-line" style={{ background: c2 }} />
                      <div className="tpl-mini-line short" style={{ background: c3 === '#ffffff' ? '#64748b' : c2 }} />
                      <div className="tpl-mini-line" style={{ background: '#94a3b8' }} />
                    </div>
                  </>
                )}
              </div>

              <div className="tpl-card-top">
                <span className="tpl-card-name">{tpl.name}</span>
                <span className="tpl-card-badge">{tpl.badge}</span>
              </div>
              <div className="tpl-card-desc">{tpl.description}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
