import React from 'react';

export default function TerminalArchEditor({ db, onUpdateDb }) {
  const terminal = db.terminal || {};
  const architecture = db.architecture || {};
  const nodes = Array.isArray(architecture.nodes) ? architecture.nodes : [];

  const updateTermTab = (tabKey, field, val) => {
    onUpdateDb({
      ...db,
      terminal: {
        ...terminal,
        [tabKey]: {
          ...(terminal[tabKey] || {}),
          [field]: val
        }
      }
    });
  };

  const updateArchField = (field, val) => {
    onUpdateDb({
      ...db,
      architecture: {
        ...architecture,
        [field]: val
      }
    });
  };

  const updateArchNode = (idx, field, val) => {
    const nextNodes = nodes.map((n, i) => (i === idx ? { ...n, [field]: val } : n));
    updateArchField('nodes', nextNodes);
  };

  return (
    <div>
      <div className="admin-panel-head">
        <h3>
          <i className="fas fa-network-wired" /> Terminal &amp; Architecture Blueprint
        </h3>
      </div>

      {/* Hero Developer Terminal Tabs */}
      <div className="admin-card">
        <div className="admin-card-title">Hero Developer Terminal Tabs</div>
        {['java', 'yml', 'json'].map((tabKey) => {
          const tab = terminal[tabKey] || {};
          return (
            <div key={tabKey} className="admin-item-row">
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label>Tab Filename ({tabKey.toUpperCase()})</label>
                  <input
                    className="admin-input"
                    value={tab.label || ''}
                    onChange={(e) => updateTermTab(tabKey, 'label', e.target.value)}
                  />
                </div>
                <div className="admin-field">
                  <label>Icon Class</label>
                  <input
                    className="admin-input mono"
                    value={tab.icon || ''}
                    onChange={(e) => updateTermTab(tabKey, 'icon', e.target.value)}
                  />
                </div>
                <div className="admin-field full">
                  <label>Source Code Content</label>
                  <textarea
                    className="admin-textarea mono"
                    style={{ minHeight: 150 }}
                    value={tab.code || ''}
                    onChange={(e) => updateTermTab(tabKey, 'code', e.target.value)}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* System Architecture Blueprint */}
      <div className="admin-card">
        <div className="admin-card-title">System Architecture Blueprint Header</div>
        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Live Status Pill</label>
            <input
              className="admin-input"
              value={architecture.statusText || ''}
              onChange={(e) => updateArchField('statusText', e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>Interaction Hint</label>
            <input
              className="admin-input"
              value={architecture.hintText || ''}
              onChange={(e) => updateArchField('hintText', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-title">Architecture Tier Nodes ({nodes.length})</div>
        {nodes.map((node, idx) => (
          <div key={node.id || idx} className="admin-item-row">
            <div className="admin-item-header">
              <strong>
                Node {idx + 1}: {node.title}
              </strong>
              <span className="tag">{node.badge}</span>
            </div>

            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Badge</label>
                <input
                  className="admin-input"
                  value={node.badge || ''}
                  onChange={(e) => updateArchNode(idx, 'badge', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Card Title</label>
                <input
                  className="admin-input"
                  value={node.title || ''}
                  onChange={(e) => updateArchNode(idx, 'title', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Subtitle</label>
                <input
                  className="admin-input"
                  value={node.subtitle || ''}
                  onChange={(e) => updateArchNode(idx, 'subtitle', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Metric Pill</label>
                <input
                  className="admin-input"
                  value={node.metric || ''}
                  onChange={(e) => updateArchNode(idx, 'metric', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Node Icon Class</label>
                <input
                  className="admin-input mono"
                  value={node.icon || ''}
                  onChange={(e) => updateArchNode(idx, 'icon', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Code Snippet Filename</label>
                <input
                  className="admin-input mono"
                  value={node.filename || ''}
                  onChange={(e) => updateArchNode(idx, 'filename', e.target.value)}
                />
              </div>
              <div className="admin-field full">
                <label>Inspector Headline</label>
                <input
                  className="admin-input"
                  value={node.inspectorTitle || ''}
                  onChange={(e) => updateArchNode(idx, 'inspectorTitle', e.target.value)}
                />
              </div>
              <div className="admin-field full">
                <label>Architectural Specifications (1 per line)</label>
                <textarea
                  className="admin-textarea"
                  value={(node.specs || []).join('\n')}
                  onChange={(e) =>
                    updateArchNode(
                      idx,
                      'specs',
                      e.target.value.split('\n').filter((line) => line.trim() !== '')
                    )
                  }
                />
              </div>
              <div className="admin-field full">
                <label>Production Code Pattern</label>
                <textarea
                  className="admin-textarea mono"
                  style={{ minHeight: 130 }}
                  value={node.code || ''}
                  onChange={(e) => updateArchNode(idx, 'code', e.target.value)}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
