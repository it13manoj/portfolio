import React, { useMemo, useState } from 'react';
import { getTiltHandlers } from '../utils/tilt';

export default function Projects({ projects }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const tilt = getTiltHandlers();

  const items = Array.isArray(projects) ? projects : [];

  const filteredProjects = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return items.filter((proj) => {
      const cats = Array.isArray(proj.categories) ? proj.categories : [];
      const matchesCat = activeCategory === 'all' || cats.includes(activeCategory);
      if (!matchesCat) return false;
      if (!q) return true;

      const haystack = [
        proj.title,
        proj.role,
        proj.period,
        proj.description,
        ...(proj.bullets || []),
        ...(proj.stack || [])
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [items, activeCategory, searchQuery]);

  const filters = [
    { id: 'all', label: `All (${items.length})`, icon: 'fas fa-border-all' },
    { id: 'java', label: 'Java & Spring', icon: 'fab fa-java' },
    { id: 'aws', label: 'AWS Cloud', icon: 'fab fa-aws' },
    { id: 'frontend', label: 'React & Vue', icon: 'fab fa-react' },
    { id: 'enterprise', label: 'Enterprise', icon: 'fas fa-building' }
  ];

  return (
    <section className="section" id="projects">
      <div className="section-head">
        <h2>
          <span className="icon-box">
            <i className="fas fa-diagram-project" />
          </span>{' '}
          Key Projects
        </h2>
        <span className="count">{items.length} Production Deliveries</span>
      </div>

      <div className="project-toolbar">
        <div className="project-search-box">
          <i className="fas fa-search" />
          <input
            type="text"
            className="project-search-input"
            placeholder="Search projects by keyword, tech, or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="project-filters">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`filter-btn ${activeCategory === f.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(f.id)}
            >
              <i className={f.icon} /> {f.label}
            </button>
          ))}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="admin-card" style={{ textAlign: 'center', padding: 32 }}>
          <i className="fas fa-folder-open" style={{ fontSize: '2rem', color: 'var(--accent)', marginBottom: 10 }} />
          <p style={{ color: 'var(--text-muted)' }}>No matching projects found for your search/filter.</p>
        </div>
      ) : (
        <div className="projects-grid">
          {filteredProjects.map((proj, idx) => (
            <article key={proj.id || idx} className="project" {...tilt}>
              {proj.image && (
                <div className="project-cover-wrap">
                  <img src={proj.image} alt={proj.title} className="project-cover-img" />
                </div>
              )}

              <div className="project-head">
                <h4>{proj.title}</h4>
                <span className="project-num">{proj.num || String(idx + 1).padStart(2, '0')}</span>
              </div>

              <div className="project-meta">
                <span>
                  <i className="fas fa-user-tie" /> {proj.role}
                </span>
                <span>
                  <i className={proj.team?.toLowerCase().includes('individual') ? 'fas fa-user' : 'fas fa-users'} />{' '}
                  {proj.team}
                </span>
                <span>
                  <i className="fas fa-calendar" /> {proj.period}
                </span>
              </div>

              <p className="project-desc">{proj.description}</p>

              <ul className="project-bullets">
                {(proj.bullets || []).map((b, bIdx) => (
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>

              <div className="project-stack">
                {(proj.stack || []).map((tech, tIdx) => (
                  <span key={tIdx} className="tag">
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
