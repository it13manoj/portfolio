import React, { useState } from 'react';
import {
  ACCENT_PRESETS,
  RESUME_TEMPLATES,
  SECTION_ORDER_OPTIONS
} from '../utils/resumeTemplates';

const CATEGORY_TABS = [
  { id: 'all', label: `All (${RESUME_TEMPLATES.length})` },
  { id: 'classic', label: 'ATS Classic & Clean' },
  { id: 'executive', label: 'Executive Banners' },
  { id: 'modern', label: 'Tech & Left-Rail' }
];

export default function ResumeTemplatePicker({
  selectedTemplateId,
  pdfSettings = {},
  onSelectTemplate,
  onUpdatePdfSettings,
  compact = false
}) {
  const [catFilter, setCatFilter] = useState('all');
  const [showCustomizer, setShowCustomizer] = useState(false);

  const visibleTemplates =
    catFilter === 'all'
      ? RESUME_TEMPLATES
      : RESUME_TEMPLATES.filter((t) => t.category === catFilter);

  const updateSetting = (field, val) => {
    if (onUpdatePdfSettings) {
      onUpdatePdfSettings({ [field]: val });
    }
  };

  return (
    <div className="tpl-picker-wrap" style={compact ? { margin: '0 0 14px 0' } : undefined}>
      <div className="tpl-picker-head">
        <h4>
          <i className="fas fa-palette" /> Choose Resume PDF Template ({RESUME_TEMPLATES.length} ATS-100% Styles)
        </h4>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="ats-verified-badge">
            <i className="fas fa-circle-check" /> 100% ATS Parseable Stream
          </span>
          {onUpdatePdfSettings && (
            <button
              type="button"
              className={`admin-btn sm ${showCustomizer ? 'primary' : ''}`}
              onClick={() => setShowCustomizer((p) => !p)}
            >
              <i className="fas fa-sliders" /> {showCustomizer ? 'Hide Customizer' : 'Customize As Required'}
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="tpl-filter-row">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tpl-filter-pill ${catFilter === tab.id ? 'active' : ''}`}
            onClick={() => setCatFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* On-Demand Template & ATS Layout Customizer */}
      {showCustomizer && onUpdatePdfSettings && (
        <div className="tpl-customizer-panel">
          <div className="tpl-customizer-grid">
            <div className="admin-field">
              <label>Font Family</label>
              <select
                className="admin-select"
                value={pdfSettings.fontFamily || 'auto'}
                onChange={(e) => updateSetting('fontFamily', e.target.value)}
              >
                <option value="auto">Template Default</option>
                <option value="helvetica">Helvetica (Modern Sans)</option>
                <option value="times">Times New Roman (Classic Serif)</option>
                <option value="courier">Courier (Tech Mono)</option>
              </select>
            </div>

            <div className="admin-field">
              <label>Layout Density / Spacing</label>
              <select
                className="admin-select"
                value={pdfSettings.density || 'standard'}
                onChange={(e) => updateSetting('density', e.target.value)}
              >
                <option value="compact">Compact (Fits More Content)</option>
                <option value="standard">Standard (Balanced 2 Pages)</option>
                <option value="spacious">Spacious (Relaxed Reading)</option>
              </select>
            </div>

            <div className="admin-field full">
              <label>Section Order (ATS Linear Flow)</label>
              <select
                className="admin-select"
                value={pdfSettings.sectionOrder || 'summary-skills-experience-education'}
                onChange={(e) => updateSetting('sectionOrder', e.target.value)}
              >
                {SECTION_ORDER_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field full">
              <label>Accent Color Override</label>
              <div className="tpl-color-swatches">
                {ACCENT_PRESETS.map((preset) => {
                  const val = preset.id === 'auto' ? 'auto' : preset.hex;
                  const active = (pdfSettings.accentColor || 'auto') === val;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`tpl-color-btn ${active ? 'active' : ''}`}
                      onClick={() => updateSetting('accentColor', val)}
                      title={preset.label}
                    >
                      {preset.hex ? (
                        <span className="tpl-swatch-dot" style={{ background: preset.hex }} />
                      ) : (
                        <i className="fas fa-wand-magic-sparkles" style={{ fontSize: '.7rem' }} />
                      )}
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="admin-field full">
              <label>Included Sections</label>
              <div className="tpl-toggle-row">
                {[
                  { key: 'showSummary', label: 'Summary' },
                  { key: 'showSkills', label: 'Skills' },
                  { key: 'showExperience', label: 'Experience & Projects' },
                  { key: 'showEducation', label: 'Education' },
                  { key: 'includeAvatar', label: 'Profile Photo' }
                ].map((item) => {
                  const checked = pdfSettings[item.key] !== false;
                  return (
                    <label key={item.key} className="tpl-check-pill">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => updateSetting(item.key, e.target.checked)}
                      />
                      <span>{item.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 20-Template Visual Grid */}
      <div className="tpl-grid">
        {visibleTemplates.map((tpl) => {
          const isActive = selectedTemplateId === tpl.id;
          const [c1, c2, c3] = tpl.previewColors;
          const isRail = tpl.layout === 'left-rail' || tpl.layout === 'timeline-rail';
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
                style={isRail ? { flexDirection: 'row' } : undefined}
              >
                {isRail ? (
                  <>
                    <div style={{ width: '16%', height: '100%', background: c1, borderRight: `2px solid ${c2}` }} />
                    <div className="tpl-mini-body">
                      <div className="tpl-mini-line" style={{ background: c1 }} />
                      <div className="tpl-mini-line short" style={{ background: c2 }} />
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
