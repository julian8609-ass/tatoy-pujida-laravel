import React, { useEffect, useState } from 'react';

// Global toast container. Emit toasts by dispatching a CustomEvent:
// window.dispatchEvent(new CustomEvent('app:toast', { detail: { id: 'x', message: 'Saved', actionLabel: 'Undo', action: ()=>{} } }))

export function ToastContainer({ max = 4 }) {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    function onToast(e) {
      const t = { id: Date.now().toString() + Math.random().toString(36).slice(2), ...e.detail };
      setToasts((s) => {
        const next = [t, ...s];
        return next.slice(0, max);
      });
      // auto remove after timeout if not persistent
      if (!t.persistent) {
        const ttl = t.ttl || 6000;
        setTimeout(() => {
          setToasts((s) => s.filter(x => x.id !== t.id));
        }, ttl);
      }
    }
    window.addEventListener('app:toast', onToast);
    return () => window.removeEventListener('app:toast', onToast);
  }, [max]);

  function dismiss(id) {
    setToasts((s) => s.filter(x => x.id !== id));
  }

  return (
    <div style={{ position: 'fixed', right: 18, bottom: 18, width: 360, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} style={{ background: '#fff', borderRadius: 8, padding: 12, boxShadow: '0 6px 20px rgba(2,6,23,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700 }}>{t.title || ''}</div>
            <div style={{ color: '#546E7A', fontSize: 13 }}>{t.message}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginLeft: 12 }}>
            {t.actionLabel && <button onClick={() => { try { t.action && t.action(); } catch(e){} dismiss(t.id); }} style={{ background: 'transparent', border: 'none', color: '#ff7a1a', fontWeight:700, cursor: 'pointer' }}>{t.actionLabel}</button>}
            <button onClick={() => dismiss(t.id)} style={{ background: 'transparent', border: 'none', color: '#9aa9b0', cursor: 'pointer' }}>✕</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;
