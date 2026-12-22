import React, { useEffect, useRef, useState } from 'react';
import {
  getStorageUsageInfo,
  hasLinkedFile,
  supportsFileSystemAccess
} from '../../../services/dbService';

export default function JsonDatabaseEditor({
  db,
  isDirty,
  onUpdateDb,
  onExportJson,
  onImportJsonFile,
  onLinkSaveJson,
  onLinkOpenJson,
  onResetToStatic,
  onToast
}) {
  const fileInputRef = useRef(null);
  const [rawJson, setRawJson] = useState('');
  const [jsonError, setJsonError] = useState('');

  useEffect(() => {
    setRawJson(JSON.stringify(db, null, 2));
    setJsonError('');
  }, [db]);

  const usage = getStorageUsageInfo(db);
  const fsApiSupported = supportsFileSystemAccess();
  const linked = hasLinkedFile();

  const applyRawJson = () => {
    setJsonError('');
    try {
      const parsed = JSON.parse(rawJson);
      if (!parsed.profile || !Array.isArray(parsed.projects)) {
        setJsonError('JSON must contain "profile" object and "projects" array.');
        return;
      }
      onUpdateDb(parsed);
      onToast('Raw JSON applied and saved to browser database!', 'success');
    } catch (err) {
      setJsonError('Invalid JSON: ' + err.message);
    }
  };

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(rawJson);
      onToast('Copied entire JSON database to clipboard!', 'success');
    } catch {
      onToast('Clipboard unavailable; use Export JSON instead.', 'info');
    }
  };

  return (
    <div>
      <div className="admin-panel-head">
        <h3>
          <i className="fas fa-database" /> JSON File Database Manager
        </h3>
      </div>

      <div className="admin-alert">
        <i className="fas fa-circle-info" style={{ marginRight: 8 }} />
        <strong>100% Serverless Frontend Database:</strong> All updates save automatically in browser
        storage (<code>{usage.kb} KB</code>). To publish changes permanently to your static build / GitHub
        Pages repo, click <strong>Export portfolio-db.json</strong> (or save directly to your local JSON
        file below) and place it at <code>data/portfolio-db.json</code>.
      </div>

      <div className="admin-stat-grid">
        <div className="admin-stat-box">
          <div className="num">{usage.kb} KB</div>
          <div className="lbl">JSON Database Size</div>
        </div>
        <div className="admin-stat-box">
          <div className="num">{(db.projects || []).length}</div>
          <div className="lbl">Projects Stored</div>
        </div>
        <div className="admin-stat-box">
          <div className="num">{(db.experience || []).length}</div>
          <div className="lbl">Companies Stored</div>
        </div>
        <div className="admin-stat-box">
          <div className="num">{isDirty ? 'Draft' : 'Synced'}</div>
          <div className="lbl">Static File Status</div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-title">JSON File Sync Actions</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="admin-btn primary" onClick={onExportJson}>
            <i className="fas fa-download" /> Export portfolio-db.json
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportJsonFile(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            className="admin-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <i className="fas fa-file-import" /> Import JSON File
          </button>

          {fsApiSupported && (
            <>
              <button type="button" className="admin-btn success" onClick={onLinkSaveJson}>
                <i className="fas fa-floppy-disk" />{' '}
                {linked ? 'Write Directly to Linked JSON' : 'Save Directly to Local JSON File'}
              </button>
              <button type="button" className="admin-btn" onClick={onLinkOpenJson}>
                <i className="fas fa-folder-open" /> Open &amp; Link Local JSON
              </button>
            </>
          )}

          <button type="button" className="admin-btn danger" onClick={onResetToStatic}>
            <i className="fas fa-rotate-left" /> Reset to Deployed JSON
          </button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-title">
          <span>Live JSON Inspector &amp; Editor</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="admin-btn sm" onClick={copyJson}>
              <i className="fas fa-copy" /> Copy JSON
            </button>
            <button type="button" className="admin-btn sm primary" onClick={applyRawJson}>
              <i className="fas fa-check" /> Apply Raw JSON
            </button>
          </div>
        </div>

        {jsonError && (
          <div
            style={{
              padding: '10px 12px',
              marginBottom: 12,
              borderRadius: 10,
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              fontSize: '.82rem',
              fontWeight: 600
            }}
          >
            {jsonError}
          </div>
        )}

        <textarea
          className="admin-textarea mono"
          style={{ minHeight: 420 }}
          value={rawJson}
          onChange={(e) => setRawJson(e.target.value)}
        />
      </div>
    </div>
  );
}
