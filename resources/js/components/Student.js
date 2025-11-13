import React, { useState, useMemo, useEffect } from "react";
import axios from "axios";
import ArchivedFiles from "../ArchivedFiles";
import Button from './ui/Button';
import { archiveItem, unarchiveItem } from '../archive';

function ActionIcons() {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <button title="View" style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 16 }}>👁</button>
      <button title="Edit" style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 16 }}>✏️</button>
      <button title="Delete" style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 16 }}>🗑</button>
    </div>
  );
}

export default function StudentList() {
  const ACCENT = '#ff8a2b';
  const TEAL = '#9be7ff';
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchStudents() {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get('/api/students');
      setStudents(res.data || []);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  useEffect(() => { fetchStudents(); }, []);

  const [query, setQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [programFilter, setProgramFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const [detected, setDetected] = useState({});
  const [toast, setToast] = useState({ visible: false, id: null, name: '', resource: '' });
  // compute list of programs (class values) from students
  const programs = useMemo(() => {
    try {
      return Array.from(new Set(students.map(s => (s.class || '').toString()).filter(Boolean))).sort();
    } catch (e) { return []; }
  }, [students]);
  // compute list of years (distinct) from students
  const years = useMemo(() => {
    try {
      return Array.from(new Set(students.map(s => (s.year || '').toString()).filter(Boolean))).sort();
    } catch (e) { return []; }
  }, [students]);
  // auto-hide toast after timeout
  useEffect(() => {
    if (!toast.visible) return;
    const t = setTimeout(() => setToast({ visible: false, id: null, name: '', resource: '' }), 6000);
    return () => clearTimeout(t);
  }, [toast.visible]);

  async function handleUndoToast(t) {
    if (!t || !t.id) return;
    try {
      await unarchiveItem(t.resource, t.id);
      // reload list
      await fetchStudents();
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

  function Switch({ checked, onChange, ariaLabel }) {
    // small inline switch component (no external CSS)
    const track = {
      width: 42,
      height: 24,
      borderRadius: 12,
      background: checked ? ACCENT : '#d6d6d6',
      position: 'relative',
      cursor: 'pointer',
      display: 'inline-block',
      verticalAlign: 'middle'
    };
    const knob = {
      position: 'absolute',
      top: 3,
      left: checked ? 21 : 3,
      width: 18,
      height: 18,
      borderRadius: 9,
      background: '#fff',
      boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
      transition: 'left 0.15s ease'
    };
    return (
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <input aria-label={ariaLabel} type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} style={{ display: 'none' }} />
        <div role="switch" aria-checked={!!checked} tabIndex={0} onKeyDown={(e)=>{ if(e.key === 'Enter' || e.key === ' ') { onChange(!checked); e.preventDefault(); } }} onClick={() => onChange(!checked)} style={track}>
          <div style={knob} />
        </div>
      </label>
    );
  }

  // editing handled via separate page/modal in future; keep stub for edit button
  function startEdit(s){
    // navigate to edit page which reuses AddStudent in edit mode
    if (s && s.id) {
      window.location.hash = `#/students/${s.id}/edit`;
    }
  }

  function detectActive(s) {
    if (!s) return false;
    if (s.deleted_at) return false;

    // 1) attendance percent (>=50 considered active)
    const att = parseFloat(s.attendance_percent || s.attendance || 0);
    if (!Number.isNaN(att) && att > 0) {
      return att >= 50;
    }

    // 2) last_login_at within 365 days
    if (s.last_login_at) {
      const last = new Date(s.last_login_at);
      if (!isNaN(last.getTime())) {
        const days = (Date.now() - last.getTime()) / (1000 * 60 * 60 * 24);
        if (days <= 365) return true;
        return false;
      }
    }

    // 3) enrolled_at within 4 years => active
    if (s.enrolled_at) {
      const enrolled = new Date(s.enrolled_at);
      if (!isNaN(enrolled.getTime())) {
        const years = (Date.now() - enrolled.getTime()) / (1000 * 60 * 60 * 24 * 365);
        if (years <= 4) return true;
        return false;
      }
    }

    // 4) if class/year/semester/batch/roll present -> likely active
    const hasClass = !!(s.class || s.year || s.semester || s.batch || s.roll);
    if (hasClass) return true;

    // 5) fallback: name/email existence
    if ((s.name || s.first_name || s.last_name || s.email)) return true;

    return false;
  }

  async function handleDetect(s) {
    try {
      const isActive = detectActive(s);
      // persist to server
      try {
        await axios.post(`/api/students/${s.id}/active`, { active: !!isActive });
        // update UI state
        setDetected(prev => ({ ...prev, [s.id]: isActive }));
        setStudents(prev => prev.map(p => p.id === s.id ? { ...p, active: isActive } : p));
        if (isActive) {
          alert(`${s.name || s.first_name || ''} marked ACTIVE`);
        } else {
          alert(`${s.name || s.first_name || ''} marked INACTIVE`);
        }
      } catch (e) {
        console.error('Failed to persist active status', e);
        alert('Detection succeeded locally but saving failed');
      }
    } catch (e) {
      console.error(e);
      alert('Detection failed');
    }
  }

  async function toggleActive(s, newVal) {
    try {
      await axios.post(`/api/students/${s.id}/active`, { active: !!newVal });
      setDetected(prev => ({ ...prev, [s.id]: !!newVal }));
      setStudents(prev => prev.map(p => p.id === s.id ? { ...p, active: !!newVal } : p));
    } catch (e) {
      console.error('Failed to toggle active', e);
      alert('Failed to update active status');
    }
  }

  async function bulkMarkActive(markActive) {
    try {
      const selected = students.filter(s => ArchivedFiles.isSelected('students', s.id));
      if (!selected.length) return alert('No students selected');
      await Promise.all(selected.map(s => axios.post(`/api/students/${s.id}/active`, { active: !!markActive })));
      // update state
      setStudents(prev => prev.map(p => selected.find(s=>s.id===p.id) ? { ...p, active: !!markActive } : p));
      alert(`Marked ${selected.length} student(s) ${markActive ? 'ACTIVE' : 'INACTIVE'}`);
    } catch (e) {
      console.error('Bulk mark failed', e);
      alert('Bulk update failed');
    }
  }

  const filtered = useMemo(() => {
    let data = students.slice();
  if (yearFilter) data = data.filter((d) => d.year === yearFilter || d.class === yearFilter);
  if (programFilter) data = data.filter((d) => (d.class || '') === programFilter);
    if (query) {
      const q = query.toLowerCase();
      data = data.filter((d) => (d.name || '').toLowerCase().includes(q) || (d.roll || '').toLowerCase().includes(q));
    }
    return data;
  }, [students, query, yearFilter, programFilter]);

  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  function goto(p) {
    setPage(Math.max(1, Math.min(p, pages)));
  }

  // NOTE: ProgramSelect removed — the top-left select is now used for Department filtering.

  return (
    <div style={{ maxWidth: 980, margin: "20px auto", background: "white", borderRadius: 8, padding: 18, border: '1px solid #e6e9ee' }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h3 style={{ margin: 0, color: '#22343a' }}>Students</h3>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <select value={yearFilter} onChange={(e) => { setYearFilter(e.target.value); setPage(1); }} style={{ padding: 8, borderRadius: 6, border: '1px solid #e6eef2' }}>
            <option value="">All Years</option>
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select value={programFilter} onChange={(e) => { setProgramFilter(e.target.value); setPage(1); }} style={{ padding: 8, borderRadius: 6, border: '1px solid #e6eef2' }}>
            <option value="">All Programs</option>
            {programs.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <input placeholder="Search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} style={{ padding: 8, borderRadius: 6, border: "1px solid #e6eef2" }} />
          <Button onClick={()=>{ window.location.hash = '#/students/add'; }} variant="primary">Add</Button>
        </div>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", color: "#627985" }}>
            <th style={{ padding: "12px 8px", borderBottom: '1px solid #e6e9ee' }}>Name</th>
              <th style={{ padding: "12px 8px", borderBottom: '1px solid #e6e9ee' }}>Student ID</th>
            <th style={{ padding: "12px 8px", borderBottom: '1px solid #e6e9ee' }}>Year</th>
            <th style={{ padding: "12px 8px", borderBottom: '1px solid #e6e9ee' }}>Program</th>
            <th style={{ padding: "12px 8px", borderBottom: '1px solid #e6e9ee' }}>Semester</th>
            <th style={{ padding: "12px 8px", borderBottom: '1px solid #e6e9ee' }}>Batch</th>
            <th style={{ padding: "12px 8px", borderBottom: '1px solid #e6e9ee' }}>Status</th>
            <th style={{ padding: "12px 8px", borderBottom: '1px solid #e6e9ee' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((s) => (
            <tr key={s.id}>
              <td style={{ padding: "12px 8px", borderBottom: '1px solid #f1f3f5' }}>{s.name || `${s.first_name || ''} ${s.last_name || ''}`}</td>
              <td style={{ padding: "12px 8px", borderBottom: '1px solid #f1f3f5' }}>{s.roll}</td>
              <td style={{ padding: "12px 8px", borderBottom: '1px solid #f1f3f5' }}>{s.year || ''}</td>
              <td style={{ padding: "12px 8px", borderBottom: '1px solid #f1f3f5' }}>{s.class || ''}</td>
              <td style={{ padding: "12px 8px", borderBottom: '1px solid #f1f3f5' }}>{s.semester}</td>
              <td style={{ padding: "12px 8px", borderBottom: '1px solid #f1f3f5' }}>{s.batch}</td>
              <td style={{ padding: "12px 8px", borderBottom: '1px solid #f1f3f5' }}>
                {/* prefer persisted `s.active` when available, otherwise show detected */}
                {(() => {
                  const status = (s.active !== undefined && s.active !== null) ? s.active : (detected[s.id] !== undefined ? detected[s.id] : null);
                  if (status === null) {
                    return (
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ color: '#6c757d' }}>Unknown</span>
                        <Button size="small" variant="secondary" onClick={()=>handleDetect(s)}>Detect</Button>
                      </div>
                    );
                  }
                  return (
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      {status ? (
                        <span style={{ color: '#28a745', fontWeight: 600 }}>Active</span>
                      ) : (
                        <span style={{ color: '#dc3545', fontWeight: 600 }}>Inactive</span>
                      )}
                      <Switch checked={!!status} onChange={(v)=>toggleActive(s, v)} ariaLabel={`Toggle active for ${s.name || s.first_name || ''}`} />
                    </div>
                  );
                })()}
              </td>

              <td style={{ padding: "12px 8px", borderBottom: '1px solid #f1f3f5' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                    <Button title="Edit" size="icon" variant="icon" onClick={()=>startEdit(s)}>✏️</Button>
                    <Button title="Archive" size="icon" variant="secondary" onClick={async ()=>{
                      if(!confirm('Archive this student?')) return;
                      try{
                        await archiveItem('students', s.id);
                        // optimistic UI: remove from list immediately
                        setStudents(prev => prev.filter(p => p.id !== s.id));
                        // show undo toast
                        setToast({ id: s.id, name: s.name || s.first_name || '', resource: 'students', visible: true });
                        // dispatch global change event
                        try { window.dispatchEvent(new CustomEvent('app:dataChanged', { detail: { resource: 'students' } })); } catch(e){}
                      } catch(e){ console.error(e); alert('Archive failed'); }
                    }} style={{ marginLeft: 4, background: '#f7f3e8', border: '1px solid #ffd89b' }}>📦</Button>
                    <Button title="Delete" size="icon" variant="danger" onClick={async ()=>{ if(confirm('Delete permanently?')){ try{ await axios.delete(`/api/students/${s.id}`); try { window.dispatchEvent(new CustomEvent('app:dataChanged', { detail: { resource: 'students' } })); } catch(e){} await fetchStudents(); } catch(e){ alert('Delete failed'); } } }} style={{ marginLeft: 4 }}>🗑</Button>
                  </div>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

  {/* Add/Edit form moved to separate page: #/students/add */}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
        <div>
          <Button onClick={() => goto(page - 1)} disabled={page <= 1} variant="secondary">{"<"}</Button>
          <span style={{ margin: "0 8px", color: "#6c757d" }}>Page {page} of {pages}</span>
          <Button onClick={() => goto(page + 1)} disabled={page >= pages} variant="secondary">{">"}</Button>
        </div>

        <div style={{ color: "#6c757d" }}>Total Students: {students.length}</div>
      </div>
      <ArchiveToast toast={toast} onUndo={handleUndoToast} onClose={handleCloseToast} />
    </div>
  );
}

// render toast at bottom-right of viewport
function ArchiveToast({ toast, onUndo, onClose }) {
  if (!toast || !toast.visible) return null;
  return (
    <div style={{ position: 'fixed', right: 18, bottom: 18, background: 'white', border: '1px solid #e6eef2', padding: 12, borderRadius: 8, boxShadow: '0 6px 24px rgba(14,20,24,0.08)' }}>
      <div style={{ fontSize: 14 }}><strong>Archived</strong> {toast.name || ''}</div>
      <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
        <button onClick={() => onUndo(toast)} style={{ padding: '6px 10px' }}>Undo</button>
        <button onClick={() => onClose()} style={{ padding: '6px 10px', background: '#f1f5f9' }}>Dismiss</button>
      </div>
    </div>
  );
}
