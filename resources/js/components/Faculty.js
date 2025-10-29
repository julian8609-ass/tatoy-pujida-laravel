import React, { useState, useMemo, useEffect } from "react";
import axios from "axios";
import ArchivedFiles from "../ArchivedFiles";
import Button from './ui/Button';

function ActionIcons() {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <button title="View" style={{ background: "none", border: "none", cursor: "pointer", color: '#9be7ff' }}>View</button>
      <button title="Edit" style={{ background: "none", border: "none", cursor: "pointer", color: '#ff8a2b' }}>Edit</button>
      <button title="Delete" style={{ background: "none", border: "none", cursor: "pointer", color: '#dc3545' }}>Delete</button>
    </div>
  );
}


export default function FacultyList() {
  const ACCENT = '#ff8a2b';
  const TEAL = '#9be7ff';
  const [faculty, setFaculty] = useState([]);
  const [query, setQuery] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  async function fetchFaculty(){
    try{
      const res = await axios.get('/api/faculty');
      setFaculty(res.data || []);
    } catch(e) { console.error(e); }
  }

  useEffect(()=>{ fetchFaculty(); }, []);

  const filtered = useMemo(() => {
    let data = faculty.slice();
    if (yearFilter) data = data.filter((d) => (d.classes || '').includes(yearFilter));
    if (query) {
      const q = query.toLowerCase();
      data = data.filter((d) => (d.name||'').toLowerCase().includes(q) || (d.role||'').toLowerCase().includes(q));
    }
    return data;
  }, [faculty, query, yearFilter]);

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
          <select value={yearFilter} onChange={(e) => { setYearFilter(e.target.value); setPage(1); }} style={{ padding: 8, borderRadius: 6, border: '1px solid #e6eef2' }}>
            <option value="">All Year</option>
            <option value="I">I Year</option>
            <option value="II">II Year</option>
            <option value="III">III Year</option>
            <option value="IV">IV Year</option>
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
            <th style={{ padding: "12px 8px" }}><input type="checkbox" onChange={(e)=>{ if(e.target.checked){ filtered.forEach(f=>ArchivedFiles.toggle('faculty', f.id)); } else { ArchivedFiles.clear('faculty'); } }} /></th>
            <th style={{ padding: "12px 8px" }}>Name</th>
            <th style={{ padding: "12px 8px" }}>Role</th>
            <th style={{ padding: "12px 8px" }}>Total Subjects</th>
            <th style={{ padding: "12px 8px" }}>Total Classes</th>
            <th style={{ padding: "12px 8px" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((s) => (
            <tr key={s.id} style={{ borderBottom: "1px solid #f1f3f5" }}>
              <td style={{ padding: "12px 8px" }}><input type="checkbox" checked={ArchivedFiles.isSelected('faculty', s.id)} onChange={()=>ArchivedFiles.toggle('faculty', s.id)} /></td>
              <td style={{ padding: "12px 8px" }}>{s.name}</td>
              <td style={{ padding: "12px 8px", color: ACCENT }}>{s.role}</td>
              <td style={{ padding: "12px 8px" }}>{s.subjects}</td>
              <td style={{ padding: "12px 8px" }}>{s.classes}</td>
              <td style={{ padding: "12px 8px", display: 'flex', alignItems: 'center' }}>
                <Button title="View" variant="ghost">View</Button>
                <Button title="Edit" variant="ghost" onClick={()=>{ window.location.href = `#/faculty/edit/${s.id}` }} style={{ marginLeft: 8 }}>Edit</Button>
                <Button onClick={async ()=>{ await axios.delete(`/api/faculty/${s.id}`); fetchFaculty(); }} variant="danger" style={{ marginLeft: 8 }}>Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
        <Button variant="secondary" onClick={async ()=>{ try{ await ArchivedFiles.bulkArchive('faculty'); await fetchFaculty(); alert('Archived selected'); } catch(e){ alert(e.message); } }}>Archive Selected</Button>
        <Button variant="secondary" onClick={async ()=>{ try{ await ArchivedFiles.bulkDelete('faculty'); await fetchFaculty(); alert('Deleted selected'); } catch(e){ alert(e.message); } }}>Delete Selected</Button>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
        <div>
          <Button onClick={() => goto(page - 1)} disabled={page <= 1} variant="secondary">{"<"}</Button>
          <span style={{ margin: "0 8px", color: "#6c757d" }}>Page {page} of {pages}</span>
          <Button onClick={() => goto(page + 1)} disabled={page >= pages} variant="secondary">{">"}</Button>
        </div>

        <div style={{ color: "#6c757d" }}>Total Faculty: {faculty.length}</div>
      </div>
    </div>
  );
}
