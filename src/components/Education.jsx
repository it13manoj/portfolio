import React from 'react';
import { getTiltHandlers } from '../utils/tilt';

export default function Education({ education }) {
  const items = Array.isArray(education) ? education : [];
  const tilt = getTiltHandlers();

  return (
    <section className="section" id="education">
      <div className="section-head">
        <h2>
          <span className="icon-box">
            <i className="fas fa-graduation-cap" />
          </span>{' '}
          Education
        </h2>
        <span className="count">Academic Credentials</span>
      </div>

      <div className="edu-grid">
        {items.map((edu) => (
          <div key={edu.id || edu.degree} className="edu-item" {...tilt}>
            <div className="edu-icon">
              <i className={edu.icon || 'fas fa-graduation-cap'} />
            </div>
            <div>
              <h4>{edu.degree}</h4>
              <div className="edu-inst">{edu.institution}</div>
              <span className="edu-year">
                Year: {edu.year} · Score: {edu.score}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
