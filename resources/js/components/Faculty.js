import React, { useState, useMemo, useEffect } from "react";
import axios from "axios";
import Button from './ui/Button';
import { archiveItem, unarchiveItem } from '../archive';

function ActionIcons() {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      {/* View removed per UI request */}
      <button title="Edit" style={{ background: "none", border: "none", cursor: "pointer", color: '#ff8a2b' }}>Edit</button>
      <button title="Delete" style={{ background: "none", border: "none", cursor: "pointer", color: '#dc3545' }}>Delete</button>
    </div>
  );
}


export default function FacultyList() {
  const ACCENT = '#ff8a2b';
  const TEAL = '#9be7ff';
  const [faculty, setFaculty] = useState([]);
  const [toast, setToast] = useState({ visible: false, id: null, name: '', resource: '' });
  const [query, setQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  async function fetchFaculty(){
    try{
      const res = await axios.get('/api/faculty');
      setFaculty(res.data || []);
    } catch(e) { console.error(e); }
  }

  useEffect(()=>{ fetchFaculty(); }, []);

  // compute departments from faculty records (department name or code)
  const departments = useMemo(() => {
    try {
      return Array.from(new Set(faculty.map(f => (f.department && f.department.name) || f.department || f.department_code || '').filter(Boolean))).sort();
    } catch (e) { return []; }
  }, [faculty]);

  useEffect(() => {
    if (!toast.visible) return;
    const t = setTimeout(() => setToast({ visible: false, id: null, name: '', resource: '' }), 6000);
    return () => clearTimeout(t);
  }, [toast.visible]);

  async function handleUndoToast(t) {
    if (!t || !t.id) return;
    try {
      await unarchiveItem(t.resource, t.id);
      await fetchFaculty();
    } catch (e) {
      console.error('Undo failed', e);
      alert('Undo failed');
    } finally {
      setToast({ visible: false, id: null, name: '', resource: '' });
    }
  }

  function handleCloseToast() {
    setToast({ visible: false, id: null, name: '', resource: '' });
  }

  const filtered = useMemo(() => {
    let data = faculty.slice();
    if (departmentFilter) data = data.filter((d) => {
      const dept = (d.department && d.department.name) || d.department || d.department_code || '';
      return dept === departmentFilter;
    });
    if (query) {
      const q = query.toLowerCase();
      data = data.filter((d) => (d.name||'').toLowerCase().includes(q) || (d.role||'').toLowerCase().includes(q));
    }
    return data;
  }, [faculty, query, departmentFilter]);

  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  function goto(p) {
    setPage(Math.max(1, Math.min(p, pages)));
  }

  return (
    <div style={{ maxWidth: 980, margin: "20px auto", background: "white", borderRadius: 8, padding: 18, boxShadow: "0 2px 8px rgba(0,0,0,0.06)", border: "1px solid #e9eef2" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h3 style={{ margin: 0 }}>Faculty</h3>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <select value={departmentFilter} onChange={(e) => { setDepartmentFilter(e.target.value); setPage(1); }} style={{ padding: 8, borderRadius: 6, border: '1px solid #e6eef2' }}>
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <input placeholder="Search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} style={{ padding: 8, borderRadius: 6, border: "1px solid #e3e7eb" }} />
          <a href="#/faculty/add" style={{ textDecoration: 'none' }}>
            <Button style={{ textDecoration: 'none' }} variant="primary">+ Add Teacher</Button>
          </a>
        </div>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", borderRadius: 6 }}>
        <thead>
          <tr style={{ textAlign: "left", color: "#627985", borderBottom: "1px solid #eef3f6" }}>
            <th style={{ padding: "12px 8px" }}>Name</th>
            <th style={{ padding: "12px 8px" }}>Role</th>
            <th style={{ padding: "12px 8px" }}>Department</th>
            <th style={{ padding: "12px 8px" }}>Email</th>
            <th style={{ padding: "12px 8px" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((s) => (
            <tr key={s.id} style={{ borderBottom: "1px solid #f1f3f5" }}>
              <td style={{ padding: "12px 8px" }}>{s.name}</td>
              <td style={{ padding: "12px 8px", color: ACCENT }}>{s.role}</td>
              <td style={{ padding: "12px 8px" }}>{(s.department && s.department.name) || s.department || s.department_code || ''}</td>
              <td style={{ padding: "12px 8px" }}>{s.email || ''}</td>
              <td style={{ padding: "12px 8px", display: 'flex', alignItems: 'center' }}>
                {/* view removed */}
                <Button title="Edit" variant="ghost" onClick={()=>{ window.location.hash = `#/faculty/${s.id}/edit` }} style={{ marginLeft: 8 }}>Edit</Button>
                <Button title="Archive" variant="secondary" onClick={async ()=>{ if(!confirm('Archive this teacher?')) return; try{ await archiveItem('faculty', s.id); setFaculty(prev => prev.filter(p => p.id !== s.id)); setToast({ visible: true, id: s.id, name: s.name || '', resource: 'faculty' }); try { window.dispatchEvent(new CustomEvent('app:dataChanged', { detail: { resource: 'faculty' } })); } catch(e){} } catch(e){ console.error(e); alert('Archive failed'); } }} style={{ marginLeft: 8, background: '#f7f3e8', border: '1px solid #ffd89b' }}>📦</Button>
                <Button onClick={async ()=>{ try{ await axios.delete(`/api/faculty/${s.id}`); try{ window.dispatchEvent(new CustomEvent('app:dataChanged', { detail: { resource: 'faculty' } })); }catch(e){} await fetchFaculty(); }catch(e){ alert('Delete failed'); } }} variant="danger" style={{ marginLeft: 8 }}>Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
        <div>
          <Button onClick={() => goto(page - 1)} disabled={page <= 1} variant="secondary">{"<"}</Button>
          <span style={{ margin: "0 8px", color: "#6c757d" }}>Page {page} of {pages}</span>
          <Button onClick={() => goto(page + 1)} disabled={page >= pages} variant="secondary">{">"}</Button>
        </div>

        <div style={{ color: "#6c757d" }}>Total Faculty: {faculty.length}</div>
      </div>
      {toast.visible && (
        <div style={{ position: 'fixed', right: 18, bottom: 18, background: 'white', border: '1px solid #e6eef2', padding: 12, borderRadius: 8, boxShadow: '0 6px 24px rgba(14,20,24,0.08)' }}>
          <div style={{ fontSize: 14 }}><strong>Archived</strong> {toast.name || ''}</div>
          <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
            <button onClick={() => handleUndoToast(toast)} style={{ padding: '6px 10px' }}>Undo</button>
            <button onClick={() => handleCloseToast()} style={{ padding: '6px 10px', background: '#f1f5f9' }}>Dismiss</button>
          </div>
        </div>
      )}
    </div>
  );
}
