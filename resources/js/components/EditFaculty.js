import React, { useState, useEffect } from 'react';
import AddFaculty from './AddFaculty';
import Button from './ui/Button';
import Router from '../Router';

// Simple wrapper that reads the faculty id from the URL and renders AddFaculty
export default function EditFaculty() {
  // Expect URL like: #/faculty/edit/123 or #/faculty/edit/uuid-or-slug
  const parseIdFromHash = () => {
    const match = (window.location.hash || '').match(/#\/faculty\/edit\/([^\/]+)/);
    if (!match) return null;
    // take the first path segment and strip query/hash and trailing slashes
    const raw = decodeURIComponent(match[1] || '').split(/[?#]/)[0];
    return raw.replace(/\/+$/, '') || null;
  };

  const [id, setId] = useState(parseIdFromHash());

  useEffect(() => {
    const onHash = () => setId(parseIdFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (!id) {
    return (
      <div style={{ maxWidth: 720, margin: '20px auto', background: 'white', borderRadius: 8, padding: 18, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e9eef2' }}>
        <h3 style={{ marginTop: 0 }}>Edit Teacher</h3>
        <div style={{ color: '#6c757d' }}>No faculty id found in the URL. Please open this page via the Faculty list Edit action.</div>
        <div style={{ marginTop: 12 }}>
          <Button variant="secondary" onClick={() => { window.location.hash = '#/faculty'; }}>Back to Faculty</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ maxWidth: 980, margin: '20px auto 6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ color: '#6c757d' }}>Editing faculty: <strong>{id}</strong></div>
        <div>
          <Button variant="secondary" onClick={() => { window.location.hash = '#/faculty'; }}>Back to Faculty</Button>
        </div>
      </div>
      {/* key forces AddFaculty to remount when id changes */}
      <AddFaculty key={id} facultyId={id} />
    </div>
  );
}
