import React, { useEffect, useRef, useState } from 'react';
import { getTiltHandlers } from '../utils/tilt';
import { RESUME_TEMPLATES } from '../utils/resumeTemplates';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Single-pass syntax highlighter so replacement <span> attributes
 * are never matched or corrupted by subsequent regex rules.
 */
function highlightSnippet(rawCode, lang) {
  const code = String(rawCode || '');

  if (lang === 'java') {
    const tokenRe =
      /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b(?:public|class|implements|return|new|true|false|boolean|double|void|private|static|final)\b|\b(?:ManojSharma|CloudArchitect|SystemArchitecture|Microservices|Enterprise|OAuth2|String)\b|\b\d+(?:\.\d+)?\b)/g;
    return code.replace(tokenRe, (m) => {
      const esc = escapeHtml(m);
      if (m.startsWith('//')) return `<span class="c-comment">${esc}</span>`;
      if (m.startsWith('"')) return `<span class="c-str">${esc}</span>`;
      if (/^(public|class|implements|return|new|true|false|boolean|double|void|private|static|final)$/.test(m)) {
        return `<span class="c-kw">${esc}</span>`;
      }
      if (/^\d/.test(m)) return `<span class="c-num">${esc}</span>`;
      return `<span class="c-type">${esc}</span>`;
    });
  }

  if (lang === 'yml') {
    return code
      .split('\n')
      .map((line) => {
        const keyMatch = line.match(/^(\s*-?\s*)([a-zA-Z0-9_-]+)(:)(.*)$/);
        if (!keyMatch) {
          return escapeHtml(line).replace(/"([^"]*)"/g, '<span class="c-str">"$1"</span>');
        }
        const [, indent, key, colon, rest] = keyMatch;
        const restHighlighted = rest.replace(
          /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+\b)/g,
          (m) => {
            const esc = escapeHtml(m);
            if (m.startsWith('"') || m.startsWith("'")) return `<span class="c-str">${esc}</span>`;
            return `<span class="c-num">${esc}</span>`;
          }
        );
        return `${escapeHtml(indent)}<span class="c-prop">${escapeHtml(key)}${colon}</span>${restHighlighted}`;
      })
      .join('\n');
  }

  // JSON single-pass tokenizer
  const jsonRe = /("(?:\\.|[^"\\])*"\s*:|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b(?:true|false|null)\b)/g;
  return code.replace(jsonRe, (m) => {
    if (m.endsWith(':')) {
      const keyPart = m.slice(0, -1).trimEnd();
      return `<span class="c-prop">${escapeHtml(keyPart)}</span>:`;
    }
    const esc = escapeHtml(m);
    if (m.startsWith('"')) return `<span class="c-str">${esc}</span>`;
    if (/^(true|false|null)$/.test(m)) return `<span class="c-kw">${esc}</span>`;
    return `<span class="c-num">${esc}</span>`;
  });
}

export default function Hero({
  profile,
  terminal,
  selectedTemplateId,
  onSelectTemplate,
  onCopy,
  onOpenPdf,
  onDownloadPdf,
  onScrollToProjects
}) {
  const [activeTab, setActiveTab] = useState('java');
  const [animatedVals, setAnimatedVals] = useState({});
  const statsRef = useRef(null);
  const animatedDoneRef = useRef(false);
  const tilt = getTiltHandlers();

  const stats = Array.isArray(profile.heroStats) ? profile.heroStats : [];
  const orbitTags = Array.isArray(profile.orbitTags) ? profile.orbitTags : [];
  const currentTabData = (terminal && terminal[activeTab]) || { label: '', code: '' };

  useEffect(() => {
    animatedDoneRef.current = false;
    const initial = {};
    stats.forEach((s) => {
      initial[s.id] = Number(s.target).toFixed(s.decimal || 0);
    });
    setAnimatedVals(initial);

    const el = statsRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !animatedDoneRef.current) {
            animatedDoneRef.current = true;
            const duration = 1200;
            const start = performance.now();

            const step = (now) => {
              const progress = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              const nextVals = {};
              stats.forEach((s) => {
                const val = Number(s.target) * eased;
                nextVals[s.id] = val.toFixed(s.decimal || 0);
              });
              setAnimatedVals(nextVals);
              if (progress < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [profile.heroStats]);

  return (
    <header className="hero" id="top">
      <div className="hero-grid">
        <div>
          <div className="hero-avatar-row">
            {profile.avatarImage && (
              <div className="hero-avatar-frame">
                <img src={profile.avatarImage} alt={profile.fullName} />
              </div>
            )}
            <div className="eyebrow" style={{ marginBottom: 0 }}>
              <span className="dot" /> {profile.availabilityBadge}
            </div>
          </div>

          <h1 style={{ marginTop: 14 }}>
            {profile.fullName}
            <span className="accent-line">{profile.title}</span>
          </h1>

          <p className="hero-subtitle">{profile.heroSubtitle}</p>

          <div className="contact-chips">
            <button
              type="button"
              className="chip"
              onClick={() => onCopy(profile.phoneRaw || profile.phone, 'Phone number copied!')}
              title="Click to copy phone number"
            >
              <i className="fas fa-phone" /> {profile.phone} <span className="copy-badge">Copy</span>
            </button>
            <button
              type="button"
              className="chip"
              onClick={() => onCopy(profile.email, 'Email address copied!')}
              title="Click to copy email address"
            >
              <i className="fas fa-envelope" /> {profile.email} <span className="copy-badge">Copy</span>
            </button>
            <span className="chip">
              <i className="fas fa-location-dot" /> {profile.shortLocation}
            </span>
          </div>

          <div className="hero-actions">
            <button type="button" className="btn-resume btn-hero" onClick={onOpenPdf}>
              <i className="fas fa-file-pdf" /> Open Resume in PDF
            </button>
            <button type="button" className="btn-resume outline btn-hero" onClick={onDownloadPdf}>
              <i className="fas fa-cloud-arrow-down" /> Download PDF
            </button>
            <button type="button" className="btn-resume secondary btn-hero" onClick={onScrollToProjects}>
              <i className="fas fa-diagram-project" /> Explore Projects
            </button>
          </div>

          <div className="hero-template-bar">
            <span className="hero-template-lbl">
              <i className="fas fa-palette" /> PDF Template:
            </span>
            <select
              className="tpl-select-inline"
              value={selectedTemplateId}
              onChange={(e) => onSelectTemplate(e.target.value)}
              aria-label="Choose Resume PDF Template"
            >
              {RESUME_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name} ({tpl.badge})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="dev-terminal-card" {...tilt}>
            <div className="terminal-header">
              <div className="terminal-dots">
                <span className="terminal-dot dot-red" />
                <span className="terminal-dot dot-yellow" />
                <span className="terminal-dot dot-green" />
              </div>
              <div className="terminal-tabs">
                {['java', 'yml', 'json'].map((key) => {
                  const tab = terminal?.[key];
                  if (!tab) return null;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`terminal-tab ${activeTab === key ? 'active' : ''}`}
                      onClick={() => setActiveTab(key)}
                    >
                      <i className={tab.icon} /> {tab.label}
                    </button>
                  );
                })}
              </div>
              <div className="terminal-actions">
                <button
                  type="button"
                  className="terminal-btn-copy"
                  onClick={() =>
                    onCopy(
                      currentTabData.code,
                      `Copied ${activeTab.toUpperCase()} snippet to clipboard!`
                    )
                  }
                >
                  <i className="fas fa-copy" /> Copy
                </button>
              </div>
            </div>

            <div
              className="terminal-body"
              style={{ whiteSpace: 'pre' }}
              dangerouslySetInnerHTML={{
                __html: highlightSnippet(currentTabData.code, activeTab)
              }}
            />

            <div className="orbit-showcase-bar">
              {orbitTags.map((tag) => (
                <span key={tag.id || tag.label} className="orbit-tag">
                  {tag.icon && <i className={tag.icon} />} {tag.label}
                </span>
              ))}
            </div>
          </div>

          <div className="hero-stats" ref={statsRef}>
            {stats.map((st) => (
              <div key={st.id || st.label} className="stat" {...tilt}>
                <div className="num">
                  {animatedVals[st.id] ?? Number(st.target).toFixed(st.decimal || 0)}
                  <span>{st.suffix}</span>
                </div>
                <div className="lbl">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
