import React from 'react';
import ImageUploader from '../ImageUploader';

export default function ProfileHeroEditor({ db, onUpdateDb }) {
  const profile = db.profile || {};
  const heroStats = Array.isArray(profile.heroStats) ? profile.heroStats : [];
  const orbitTags = Array.isArray(profile.orbitTags) ? profile.orbitTags : [];

  const updateProfile = (field, value) => {
    onUpdateDb({
      ...db,
      profile: {
        ...profile,
        [field]: value
      }
    });
  };

  const updateStat = (idx, field, val) => {
    const next = heroStats.map((item, i) => (i === idx ? { ...item, [field]: val } : item));
    updateProfile('heroStats', next);
  };

  const addStat = () => {
    updateProfile('heroStats', [
      ...heroStats,
      { id: 'stat-' + Date.now(), target: 100, decimal: 0, suffix: '%', label: 'New Metric' }
    ]);
  };

  const removeStat = (idx) => {
    updateProfile(
      'heroStats',
      heroStats.filter((_, i) => i !== idx)
    );
  };

  const updateOrbit = (idx, field, val) => {
    const next = orbitTags.map((item, i) => (i === idx ? { ...item, [field]: val } : item));
    updateProfile('orbitTags', next);
  };

  const addOrbit = () => {
    updateProfile('orbitTags', [
      ...orbitTags,
      { id: 'orb-' + Date.now(), icon: 'fas fa-code', label: 'New Tech' }
    ]);
  };

  const removeOrbit = (idx) => {
    updateProfile(
      'orbitTags',
      orbitTags.filter((_, i) => i !== idx)
    );
  };

  return (
    <div>
      <div className="admin-panel-head">
        <h3>
          <i className="fas fa-id-card" /> Profile, Hero &amp; Photo
        </h3>
      </div>

      <div className="admin-card">
        <div className="admin-card-title">Profile Identity &amp; Contact Information</div>
        <div className="admin-form-grid">
          <ImageUploader
            label="Profile Avatar / Photo (Navbar, Hero, About & PDF)"
            value={profile.avatarImage}
            onChange={(val) => updateProfile('avatarImage', val)}
            maxDimension={512}
            placeholderText="Resized automatically up to 512px and saved cleanly in JSON DB."
          />

          <div className="admin-field">
            <label>Full Name</label>
            <input
              className="admin-input"
              value={profile.fullName || ''}
              onChange={(e) => updateProfile('fullName', e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Brand Monogram / Initials</label>
            <input
              className="admin-input"
              maxLength={4}
              value={profile.brandMark || ''}
              onChange={(e) => updateProfile('brandMark', e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Headline Role / Designation</label>
            <input
              className="admin-input"
              value={profile.title || ''}
              onChange={(e) => updateProfile('title', e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Years of Experience Label</label>
            <input
              className="admin-input"
              value={profile.experienceYears || ''}
              onChange={(e) => updateProfile('experienceYears', e.target.value)}
            />
          </div>

          <div className="admin-field full">
            <label>Availability Status Pill</label>
            <input
              className="admin-input"
              value={profile.availabilityBadge || ''}
              onChange={(e) => updateProfile('availabilityBadge', e.target.value)}
            />
          </div>

          <div className="admin-field full">
            <label>Hero Introduction Bio</label>
            <textarea
              className="admin-textarea"
              value={profile.heroSubtitle || ''}
              onChange={(e) => updateProfile('heroSubtitle', e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Email Address</label>
            <input
              className="admin-input"
              value={profile.email || ''}
              onChange={(e) => updateProfile('email', e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Display Phone</label>
            <input
              className="admin-input"
              value={profile.phone || ''}
              onChange={(e) => updateProfile('phone', e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Raw Phone (for copy/tel)</label>
            <input
              className="admin-input"
              value={profile.phoneRaw || ''}
              onChange={(e) => updateProfile('phoneRaw', e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label>Short Location (Hero/Footer)</label>
            <input
              className="admin-input"
              value={profile.shortLocation || ''}
              onChange={(e) => updateProfile('shortLocation', e.target.value)}
            />
          </div>

          <div className="admin-field full">
            <label>Full Address (About &amp; Resume PDF)</label>
            <input
              className="admin-input"
              value={profile.fullLocation || ''}
              onChange={(e) => updateProfile('fullLocation', e.target.value)}
            />
          </div>

          <div className="admin-field full">
            <label>Current Engagement</label>
            <input
              className="admin-input"
              value={profile.currentEngagement || ''}
              onChange={(e) => updateProfile('currentEngagement', e.target.value)}
            />
          </div>

          <div className="admin-field full">
            <label>Core Stack Summary Line (PDF Banner &amp; Modal)</label>
            <input
              className="admin-input"
              value={profile.coreStackSummary || ''}
              onChange={(e) => updateProfile('coreStackSummary', e.target.value)}
            />
          </div>

          <div className="admin-field full">
            <label>Downloaded PDF Filename</label>
            <input
              className="admin-input mono"
              value={profile.resumeFileName || ''}
              onChange={(e) => updateProfile('resumeFileName', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-title">
          <span>Hero Metric Counters (2x2 Grid)</span>
          <button type="button" className="admin-btn sm primary" onClick={addStat}>
            <i className="fas fa-plus" /> Add Counter
          </button>
        </div>

        {heroStats.map((st, idx) => (
          <div key={st.id || idx} className="admin-item-row">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Number Target</label>
                <input
                  type="number"
                  step="0.1"
                  className="admin-input"
                  value={st.target}
                  onChange={(e) => updateStat(idx, 'target', parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="admin-field">
                <label>Decimals (0 or 1)</label>
                <input
                  type="number"
                  min={0}
                  max={2}
                  className="admin-input"
                  value={st.decimal}
                  onChange={(e) => updateStat(idx, 'decimal', parseInt(e.target.value, 10) || 0)}
                />
              </div>
              <div className="admin-field">
                <label>Suffix (+, y, %)</label>
                <input
                  className="admin-input"
                  value={st.suffix || ''}
                  onChange={(e) => updateStat(idx, 'suffix', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Metric Label</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="admin-input"
                    value={st.label || ''}
                    onChange={(e) => updateStat(idx, 'label', e.target.value)}
                  />
                  <button
                    type="button"
                    className="admin-btn danger sm"
                    onClick={() => removeStat(idx)}
                    title="Delete metric"
                  >
                    <i className="fas fa-trash" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-card">
        <div className="admin-card-title">
          <span>Developer Terminal Orbit Badges</span>
          <button type="button" className="admin-btn sm primary" onClick={addOrbit}>
            <i className="fas fa-plus" /> Add Badge
          </button>
        </div>

        {orbitTags.map((tag, idx) => (
          <div key={tag.id || idx} className="admin-item-row">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>FontAwesome Icon Class</label>
                <input
                  className="admin-input mono"
                  value={tag.icon || ''}
                  onChange={(e) => updateOrbit(idx, 'icon', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Label</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="admin-input"
                    value={tag.label || ''}
                    onChange={(e) => updateOrbit(idx, 'label', e.target.value)}
                  />
                  <button
                    type="button"
                    className="admin-btn danger sm"
                    onClick={() => removeOrbit(idx)}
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
