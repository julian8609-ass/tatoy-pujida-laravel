import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Button from './ui/Button';

export default function AddFaculty({ facultyId }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('');
  const [departments, setDepartments] = useState([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [detected, setDetected] = useState('');

  useEffect(() => {
    // fetch department lookup list for the select
    let mounted = true;
    axios.get('/api/departments')
      .then(res => {
        if (!mounted) return;
        if (Array.isArray(res.data)) setDepartments(res.data);
      })
      .catch(() => {
        // ignore - we'll fall back to hardcoded list in the select
      });

    if (facultyId) {
      setLoading(true);
      axios.get(`/api/faculty/${facultyId}`)
        .then(res => {
          const f = res.data;
          setName(f.name || '');
          setRole(f.role || '');
          setEmail(f.email || '');
          // set department whether it's stored as an object or a string
          let dept = '';
          if (f.department) {
            if (typeof f.department === 'object') {
              dept = f.department.code || f.department.name || f.department.id || '';
            } else {
              dept = f.department || f.department_code || '';
            }
          } else if (f.department_code) {
            dept = f.department_code;
          }
          setDepartment(dept);
        })
        .catch(err => {
          console.error(err);
          setError('Failed to load faculty data');
        })
        .finally(() => setLoading(false));
    }
  }, [facultyId]);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Name is required');
    if (!role.trim()) return setError('Role is required');
    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        role: role.trim(),
        department: department || '',
        email: email.trim(),
      };
      if (facultyId) {
        await axios.put(`/api/faculty/${facultyId}`, payload);
      } else {
        await axios.post('/api/faculty', payload);
      }
      try { window.dispatchEvent(new CustomEvent('app:dataChanged', { detail: { resource: 'faculty' } })); } catch (e) {}
      window.location.hash = '#/faculty';
    } catch (err) {
      console.error(err);
      // Prefer detailed validation errors when available (Laravel returns 422 with errors obj)
      let msg = 'Request failed';
      if (err.response && err.response.data) {
        const data = err.response.data;
        if (data.errors) {
          // join field errors
          const parts = [];
          Object.keys(data.errors).forEach(k => {
            if (Array.isArray(data.errors[k])) parts.push(...data.errors[k]);
            else parts.push(data.errors[k]);
          });
          if (parts.length) msg = parts.join(' ');
        } else if (data.message) {
          msg = data.message;
        } else {
          msg = JSON.stringify(data);
        }
      } else if (err.message) {
        msg = err.message;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  function detectProgram() {
    setDetected('');
    const fallback = ['AP','ASP','BAP','CSP','CJEP','ETP','NP','THMP','TEP'];
    const codes = (departments && departments.length) ? departments.map(d => (d.code || d.id || '').toString().toUpperCase()) : fallback;
  // include email in detection heuristics as additional context
  const text = ((name || '') + ' ' + (role || '') + ' ' + (email || '')).toUpperCase();

    // 1) direct code match
    for (const c of codes) {
      const re = new RegExp(`\\b${c}\\b`, 'i');
      if (re.test(text)) {
        setDepartment(c);
        setDetected(c);
        return;
      }
    }

    // 2) simple keyword heuristics
    const map = [
      { keys: ['COMPUTER','PROGRAM','SOFTWARE','CODING','CS'], code: 'CSP' },
      { keys: ['NURS','NURSE','HEALTH'], code: 'NP' },
      { keys: ['TEACH','EDUCAT','PEDAGOG'], code: 'TEP' },
      { keys: ['THEATRE','THEATER','PERFORM'], code: 'THMP' },
      { keys: ['BUSINESS','BIZ','MANAGE','ACCOUNT'], code: 'BAP' },
      { keys: ['ART','DRAW','DESIGN','AP'], code: 'AP' },
      { keys: ['SCIENCE','SCI','LAB','CHEM','PHYS','BIO'], code: 'CSP' },
    ];

    for (const m of map) {
      for (const k of m.keys) {
        if (text.includes(k)) {
          setDepartment(m.code);
          setDetected(m.code);
          return;
        }
      }
    }

    // 3) no match
    setDetected('none');
    alert('No program detected automatically. Please choose from the Department dropdown.');
  }

  return (
    <div style={{ maxWidth: 720, margin: '20px auto', background: 'white', borderRadius: 8, padding: 18, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e9eef2' }}>
      <h3 style={{ marginTop: 0 }}>{facultyId ? 'Edit Teacher' : 'Add Teacher'}</h3>
      <form onSubmit={submit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, color: '#6c757d', marginBottom: 6 }}>Name</label>
            <input value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #e3e7eb' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, color: '#6c757d', marginBottom: 6 }}>Role</label>
            <input value={role} onChange={e => setRole(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #e3e7eb' }} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: 13, color: '#6c757d', marginBottom: 6 }}>Department</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select value={department} onChange={e => { setDepartment(e.target.value); setDetected(''); }} style={{ width: 300, padding: 10, borderRadius: 6, border: '1px solid #e3e7eb' }}>
                <option value="">-- Select Department --</option>
                {departments && departments.length ? (
                  departments.map(d => (
                    <option key={d.id || d.code || d.name} value={(d.code || d.name || d.id)}>{d.code ? `${d.code} — ${d.name || ''}` : (d.name || d.id)}</option>
                  ))
                ) : (
                  // fallback list when the API isn't available
                  ["AP","ASP","BAP","CSP","CJEP","ETP","NP","THMP","TEP"].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))
                )}
              </select>
              <Button type="button" variant="secondary" onClick={() => detectProgram()} style={{ padding: '8px 10px' }}>Detect Program</Button>
              {detected && <div style={{ marginLeft: 8, color: '#28a745' }}>Detected: {detected}</div>}
            </div>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: 13, color: '#6c757d', marginBottom: 6 }}>Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #e3e7eb' }} />
          </div>
        </div>

        {error && <div style={{ marginTop: 12, color: '#dc3545' }}>{error}</div>}

        <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
          <Button type="submit" disabled={loading} variant="primary">{loading ? 'Saving...' : (facultyId ? 'Save Changes' : 'Create Teacher')}</Button>
          <Button type="button" variant="secondary" onClick={() => { window.location.hash = '#/faculty'; }}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
