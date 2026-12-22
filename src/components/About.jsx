import React from 'react';

export default function About({ profile, about }) {
  const paragraphs = Array.isArray(about.paragraphs) ? about.paragraphs : [];
  const highlights = Array.isArray(about.highlights) ? about.highlights : [];

  return (
    <section className="section" id="about">
      <div className="section-head">
        <h2>
          <span className="icon-box">
            <i className="fas fa-user-astronaut" />
          </span>{' '}
          About Me
        </h2>
        <span className="count">Professional Summary</span>
      </div>

      <div className="about-grid">
        <div className="about-text">
          {paragraphs.map((p, idx) => (
            <p key={idx} style={idx > 0 ? { marginTop: 14 } : undefined}>
              {p}
            </p>
          ))}

          <div className="about-highlights">
            {highlights.map((item) => (
              <div key={item.id || item.text} className="about-highlight-item">
                <i className={item.icon || 'fas fa-check'} /> {item.text}
              </div>
            ))}
          </div>
        </div>

        <div className="about-info" id="contact">
          {profile.avatarImage && (
            <div className="info-row" style={{ alignItems: 'center' }}>
              <img
                src={profile.avatarImage}
                alt={profile.fullName}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 14,
                  objectFit: 'cover',
                  border: '2px solid var(--accent-border)'
                }}
              />
              <div>
                <span className="lbl">Profile</span>
                <span className="val">{profile.fullName}</span>
              </div>
            </div>
          )}

          <div className="info-row">
            <i className="fas fa-envelope" />
            <div>
              <span className="lbl">Email</span>
              <span className="val">{profile.email}</span>
            </div>
          </div>

          <div className="info-row">
            <i className="fas fa-phone" />
            <div>
              <span className="lbl">Phone / WhatsApp</span>
              <span className="val">{profile.phone}</span>
            </div>
          </div>

          <div className="info-row">
            <i className="fas fa-location-dot" />
            <div>
              <span className="lbl">Location</span>
              <span className="val">{profile.fullLocation}</span>
            </div>
          </div>

          <div className="info-row">
            <i className="fas fa-briefcase" />
            <div>
              <span className="lbl">Current Engagement</span>
              <span className="val">{profile.currentEngagement}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
