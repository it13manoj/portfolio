import React, { useEffect, useRef, useState } from 'react';
import { getTiltHandlers } from '../utils/tilt';

export default function Skills({ skills }) {
  const [animateGauges, setAnimateGauges] = useState(false);
  const compRef = useRef(null);
  const tilt = getTiltHandlers();

  const cards = Array.isArray(skills.cards) ? skills.cards : [];
  const gauges = Array.isArray(skills.gauges) ? skills.gauges : [];
  const techCloud = Array.isArray(skills.techCloud) ? skills.techCloud : [];

  useEffect(() => {
    const el = compRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setAnimateGauges(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setAnimateGauges(true);
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="section" id="skills">
      <div className="section-head">
        <h2>
          <span className="icon-box">
            <i className="fas fa-layer-group" />
          </span>{' '}
          Core Expertise
        </h2>
        <span className="count">Full-Stack · Cloud · Architecture</span>
      </div>

      <div className="skills-grid">
        {cards.map((card) => (
          <div key={card.id || card.title} className="skill" {...tilt}>
            <div className="skill-top">
              <span className="skill-icon">
                <i className={card.icon || 'fas fa-code'} />
              </span>
              <span className="skill-years">{card.years}</span>
            </div>
            <h3>{card.title}</h3>
            <p>{card.description}</p>
          </div>
        ))}
      </div>

      <div className="competency-box" ref={compRef}>
        <div className="competency-title">
          <i className="fas fa-chart-line" /> Architectural &amp; Engineering Competencies
        </div>
        <div className="gauge-grid">
          {gauges.map((g) => (
            <div key={g.id || g.label} className="gauge-item">
              <div className="gauge-info">
                <span>{g.label}</span>
                <span>{g.percentage}%</span>
              </div>
              <div className="gauge-bar-bg">
                <div
                  className="gauge-fill"
                  style={{ width: animateGauges ? `${g.percentage}%` : '0%' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="tech-cloud">
        {techCloud.map((tag) => (
          <span key={tag.id || tag.label} className="tag">
            {tag.icon && <i className={tag.icon} style={{ marginRight: 6 }} />}
            {tag.label}
          </span>
        ))}
      </div>
    </section>
  );
}
