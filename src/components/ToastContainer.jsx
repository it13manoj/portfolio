import React from 'react';

export default function ToastContainer({ toasts }) {
  return (
    <div id="toastContainer">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type} active`}>
          <i className={`fas ${t.type === 'success' ? 'fa-circle-check' : t.type === 'error' ? 'fa-triangle-exclamation' : 'fa-info-circle'}`} />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
