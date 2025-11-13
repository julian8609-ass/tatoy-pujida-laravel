import React, { useState } from 'react';
import axios from 'axios';
import Button from './ui/Button';
import Switch from './ui/Switch';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [remember, setRemember] = useState(false);
  const [show, setShow] = useState(false);
  const [logoError, setLogoError] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      setError(null);
      const res = await axios.post('/api/login', { email: email.trim(), password: password });
      console.log('login response', res.data);
      if (res.data && res.data.token) {
        localStorage.setItem('auth_token', res.data.token);
        // set axios default Authorization header for subsequent requests
        try { window.axios.defaults.headers.common['Authorization'] = 'Bearer ' + res.data.token; } catch (e) {}
        window.location.hash = '#/dashboard';
        return;
      }
      setError('Login failed: no token returned');
    } catch (err) {
      console.error('login error', err.response?.data || err.message || err);
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#eef2f6', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 1200, display: 'flex', gap: 0, borderRadius: 12, overflow: 'hidden', boxShadow: '0 12px 40px rgba(10,20,30,0.08)' }}>

        {/* LEFT - orange decorative area with white brand card */}
        <div style={{ width: '55%', minHeight: 520, position: 'relative', background: 'linear-gradient(180deg,#ff9f40 0%, #ff8a2b 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* white rounded inner card */}
          <div style={{ width: 78 + '%', background: '#f5f7fa', borderRadius: 16, padding: 36, display: 'flex', alignItems: 'center', gap: 18, boxShadow: 'inset 0 0 0 8px rgba(255,255,255,0.6)' }}>
            {!logoError ? (
              <img
                src="/images/admin-logo.png"
                alt="logo"
                onError={() => setLogoError(true)}
                style={{ width: 84, height: 84, borderRadius: 8, objectFit: 'cover', background: '#0e0e0e' }}
              />
            ) : (
              <div style={{ width: 84, height: 84, borderRadius: 8, background: '#0e0e0e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 34, fontWeight: 800 }}>M</div>
            )}
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#102a43' }}>ClassHub</div>
              <div style={{ marginTop: 6, color: '#6b7280' }}>School management simplified</div>
            </div>
          </div>

          {/* subtle corner accents to mimic screenshot */}
          <div style={{ position: 'absolute', left: -80, top: -40, width: 220, height: 220, background: 'rgba(255,184,97,0.17)', borderRadius: 28, transform: 'skewX(-12deg)' }} />
          <div style={{ position: 'absolute', right: -60, bottom: -50, width: 180, height: 180, background: 'rgba(255,138,43,0.12)', borderRadius: 20, transform: 'skewX(8deg)' }} />
        </div>

        {/* RIGHT - form area */}
        <div style={{ width: '45%', background: '#eef2f6', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 56 }}>
          <form onSubmit={submit} style={{ width: '100%', maxWidth: 380, background: 'transparent' }}>
            <div style={{ marginBottom: 8 }} />
            <div style={{ marginBottom: 10, color: '#475569', fontSize: 18, fontWeight: 700, textAlign: 'left' }}>Admin login</div>
            <div style={{ color: '#94a3b8', marginBottom: 22 }}>Sign in to manage the school dashboard</div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 13, color: '#6b7280', marginBottom: 8 }}>Enter your Email</label>
              <div style={{ position: 'relative' }}>
                <input autoFocus aria-label="User ID" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your Email" style={{ width: '100%', padding: '14px 16px', borderRadius: 10, border: '2px solid rgba(255,138,43,0.95)', fontSize: 15, background: '#ffffff', outline: 'none', boxSizing: 'border-box' }} />
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 13, color: '#6b7280', marginBottom: 8 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} type={show ? 'text' : 'password'} placeholder="Password" style={{ width: '100%', padding: '14px 16px', borderRadius: 10, border: '2px solid rgba(255,138,43,0.95)', fontSize: 15, background: '#ffffff', outline: 'none', boxSizing: 'border-box' }} />
                <button type="button" onClick={() => setShow(!show)} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', padding: '6px 8px', borderRadius: 8, cursor: 'pointer', color: '#2563eb' }}>{show ? 'Hide' : 'Show'}</button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, marginBottom: 18 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#6b7280', fontSize: 14 }}>
                <Switch checked={remember} onChange={(v) => setRemember(v)} ariaLabel="Remember me" />
                <span>Remember me</span>
              </label>
              <a href="#/forgot" style={{ color: '#2563eb', fontSize: 14 }}>Forgot?</a>
            </div>

            <div>
              <Button type="submit" variant="primary" disabled={loading} style={{ width: '100%', background: '#ff9f40', color: '#0b2340', fontWeight: 800, height: 44, borderRadius: 8, fontSize: 16 }}>
                {loading && (
                  <svg style={{ animation: 'spin 1s linear infinite', marginRight: 8 }} width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="rgba(16,42,67,0.2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M3 12a9 9 0 0112-8.485" stroke="#102a43" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                )}
                <span>{loading ? 'Logging in...' : 'Login'}</span>
              </Button>
              {error && <div style={{ marginTop: 12, color: '#dc3545', fontSize: 13 }}>{error}</div>}
            </div>

            <div style={{ marginTop: 14, textAlign: 'center' }}>
              <a href="#/student-login" style={{ color: '#2563eb', fontSize: 14 }}>Login as Student ?</a>
            </div>
          </form>
        </div>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }`}</style>
    </div>
  );
}
