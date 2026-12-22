import React from 'react';

export default function Footer({ profile, onCopy, onOpenAdmin }) {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <span className="mark">{profile.brandMark || 'MK'}</span>
        <span>
          {profile.fullName} · {profile.title}
        </span>
      </div>
      <div className="footer-meta">
        <span>
          <i className="fas fa-location-dot" /> {profile.shortLocation}
        </span>
        <span
          style={{ cursor: 'pointer' }}
          onClick={() => onCopy(profile.email, 'Email copied!')}
        >
          <i className="fas fa-envelope" /> {profile.email}
        </span>
        <span
          style={{ cursor: 'pointer' }}
          onClick={() => onCopy(profile.phoneRaw || profile.phone, 'Phone copied!')}
        >
          <i className="fas fa-phone" /> {profile.phone}
        </span>
        <span
          style={{ cursor: 'pointer', color: 'var(--accent)', fontWeight: 700 }}
          onClick={onOpenAdmin}
        >
          <i className="fas fa-shield-halved" /> Admin CMS
        </span>
      </div>
    </footer>
  );
}
