import React, { useRef, useState } from 'react';
import { compressImageFile } from '../../utils/crypto';

export default function ImageUploader({
  label,
  value,
  onChange,
  maxDimension = 640,
  placeholderText = 'Upload image (auto-compressed & stored inside JSON DB)'
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const compressed = await compressImageFile(file, maxDimension, 0.82);
      onChange(compressed);
    } catch (err) {
      setError(err.message || 'Image processing failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-field full">
      {label && <label>{label}</label>}
      <div
        className={`img-uploader ${dragging ? 'dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
      >
        <div className="img-uploader-preview">
          {value ? (
            <img src={value} alt="Preview" />
          ) : (
            <i className="fas fa-image" />
          )}
        </div>

        <div className="img-uploader-controls">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              className="admin-btn primary sm"
              onClick={() => inputRef.current?.click()}
              disabled={loading}
            >
              <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-upload'}`} />{' '}
              {loading ? 'Compressing...' : 'Choose / Drop Image'}
            </button>
            {value && (
              <button
                type="button"
                className="admin-btn danger sm"
                onClick={() => onChange('')}
              >
                <i className="fas fa-trash" /> Remove Image
              </button>
            )}
          </div>

          <input
            type="text"
            className="admin-input mono"
            placeholder="Or paste image URL / Base64 data URI..."
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
          />
          <span style={{ fontSize: '.74rem', color: 'var(--text-soft)' }}>
            {placeholderText}
          </span>
          {error && (
            <span style={{ fontSize: '.76rem', color: '#ef4444', fontWeight: 600 }}>
              {error}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
