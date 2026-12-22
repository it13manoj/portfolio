import React from 'react';

export default function Timeline({ experience, experienceYears }) {
  const items = Array.isArray(experience) ? experience : [];

  return (
    <section className="section" id="experience">
      <div className="section-head">
        <h2>
          <span className="icon-box">
            <i className="fas fa-briefcase" />
          </span>{' '}
          Career Timeline
        </h2>
        <span className="count">2017 – Present ({experienceYears || '9.6+'} Years)</span>
      </div>

      <div className="timeline">
        {items.map((item) => (
          <div key={item.id || item.company} className={`tl-item ${item.current ? 'current' : ''}`}>
            <div className="tl-year">{item.year}</div>
            <div>
              <div className="tl-company">{item.company}</div>
              <div className="tl-role">{item.role}</div>
            </div>
            <span className={`tl-tag ${item.current ? '' : 'old'}`}>{item.tag}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
