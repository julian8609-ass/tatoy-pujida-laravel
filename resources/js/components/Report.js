import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import Button from './ui/Button';

function Stat({ title, value }){
  return (
    <div style={{ flex: 1, minWidth: 160, background: 'white', padding: 14, borderRadius: 10, boxShadow: '0 2px 6px rgba(0,0,0,0.06)', margin: 8 }}>
      <div style={{ color: '#6c757d', fontSize: 13 }}>{title}</div>
      <div style={{ fontSize: 22, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

function toCSV(rows = []){
  if(!rows || !rows.length) return '';
  const keys = Object.keys(rows[0]);
  const lines = [keys.join(',')];
  for(const r of rows){
    const vals = keys.map(k => {
      let v = r[k] === null || r[k] === undefined ? '' : String(r[k]);
      if(v.includes(',') || v.includes('"') || v.includes('\n')){
        v = '"' + v.replace(/"/g, '""') + '"';
      }
      return v;
    });
    lines.push(vals.join(','));
  }
  return lines.join('\n');
}

export default function Report(){
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dataset, setDataset] = useState('students');

  useEffect(()=>{
    let mounted = true;
    setLoading(true);
    Promise.all([
      axios.get('/api/students').catch(()=>({data:[]})),
      axios.get('/api/faculty').catch(()=>({data:[]})),
      axios.get('/api/courses').catch(()=>({data:[]})),
    ]).then(([sRes, fRes, cRes]) => {
      if(!mounted) return;
      setStudents(Array.isArray(sRes.data) ? sRes.data : []);
      setFaculty(Array.isArray(fRes.data) ? fRes.data : []);
      setCourses(Array.isArray(cRes.data) ? cRes.data : []);
    }).catch((e)=>{
      console.error('report fetch', e);
      if(!mounted) return;
      setError('Failed to fetch reports');
    }).finally(()=>{ if(mounted) setLoading(false); });
    return ()=>{ mounted = false; };
  }, []);

  function handleExport(){
    let rows = [];
    let filename = dataset + '.csv';
    if(dataset === 'students') rows = students;
    if(dataset === 'faculty') rows = faculty;
    if(dataset === 'courses') rows = courses;

    if(!rows || !rows.length){
      alert('No data to export');
      return;
    }

    const csv = toCSV(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // Simple CSV parser (handles quoted fields)
  function parseCSV(text){
    const rows = [];
    let cur = '';
    let row = [];
    let inQuotes = false;
    for(let i=0;i<text.length;i++){
      const ch = text[i];
      const next = text[i+1];
      if(ch === '"'){
        if(inQuotes && next === '"'){ cur += '"'; i++; continue; }
        inQuotes = !inQuotes;
        continue;
      }
      if(ch === ',' && !inQuotes){ row.push(cur); cur = ''; continue; }
      if((ch === '\n' || ch === '\r') && !inQuotes){
        if(ch === '\r' && next === '\n') continue; // skip CR if followed by LF (we'll handle on LF)
        row.push(cur); cur = '';
        // ignore empty final row produced by trailing newline
        if(row.length === 1 && row[0] === '') { row = []; continue; }
        rows.push(row);
        row = [];
        continue;
      }
      cur += ch;
    }
    // push remaining
    if(cur !== '' || row.length){ row.push(cur); rows.push(row); }
    return rows;
  }

  const fileRef = useRef();
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ total:0, done:0, errors:[] });

  async function handleFilePick(e){
    const f = e.target.files && e.target.files[0];
    if(!f) return;
    const text = await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = rej;
      r.readAsText(f);
    });
    const rows = parseCSV(text);
    if(!rows || rows.length < 1){ alert('No rows found in CSV'); return; }
    const header = rows[0].map(h => String(h || '').trim().toLowerCase());
    const dataRows = rows.slice(1).filter(r => r.some(cell => String(cell).trim() !== ''));
    if(!dataRows.length){ alert('No data rows found'); return; }

    setImporting(true);
    setImportProgress({ total: dataRows.length, done: 0, errors: [] });

    const errors = [];
    for(let i=0;i<dataRows.length;i++){
      const r = dataRows[i];
      const obj = {};
      for(let c=0;c<header.length;c++){
        const key = header[c];
        const val = r[c] === undefined ? '' : String(r[c]).trim();
        // map reasonable header names to course fields
        if(key === 'title' || key === 'name' || key === 'course' || key === 'course title') obj.title = val;
        else if(key === 'code' || key === 'course code') obj.code = val;
        else if(key === 'program' || key === 'department') obj.program = val;
        else if(key === 'description' || key === 'desc') obj.description = val;
        else obj[key] = val;
      }
      // ensure we have at least a title
      if(!obj.title){
        errors.push({ row: i+2, message: 'Missing title' });
        setImportProgress(p => ({ ...p, done: p.done + 1, errors: [...p.errors, { row: i+2, message: 'Missing title' }] }));
        continue;
      }
      try{
  await axios.post('/api/courses', { title: obj.title, code: obj.code || null, description: obj.description || null, program: obj.program || null });
        setImportProgress(p => ({ ...p, done: p.done + 1 }));
      } catch(err){
        const msg = err?.response?.data?.message || err.message || 'Failed';
        errors.push({ row: i+2, message: msg });
        setImportProgress(p => ({ ...p, done: p.done + 1, errors: [...p.errors, { row: i+2, message: msg }] }));
      }
    }

    setImporting(false);
    // refresh courses so UI shows new items
    try{
      const cRes = await axios.get('/api/courses');
      setCourses(Array.isArray(cRes.data)?cRes.data:[]);
      try{
        console.log('[Report] dispatching app:dataChanged after import - resource=courses');
        window.dispatchEvent(new CustomEvent('app:dataChanged', { detail: { resource: 'courses' } }));
        console.log('[Report] dispatched app:dataChanged');
      } catch(e){}
    } catch(e){ console.error(e); }
    if(errors.length){ alert('Import completed with some errors; see console for details.'); console.error('Import errors', errors); }
    else { alert('Import completed successfully'); }
  }

  const summary = [
    { title: 'Total Students', value: students.length },
    { title: 'Total Faculty', value: faculty.length },
    { title: 'Total Courses', value: courses.length },
  ];

  const rows = dataset === 'students' ? students : (dataset === 'faculty' ? faculty : courses);

  return (
    <div style={{ maxWidth: 1100, margin: '20px auto', padding: 12 }}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>{summary.map((s, i) => <Stat key={i} {...s} />)}</div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label style={{ color: '#6c757d' }}>Dataset</label>
          <select value={dataset} onChange={(e)=>setDataset(e.target.value)} style={{ padding: 8, borderRadius: 6, border: '1px solid #e6eef2' }}>
            <option value="students">Students</option>
            <option value="faculty">Faculty</option>
            <option value="courses">Courses</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
        <input ref={fileRef} type="file" accept=".csv,text/csv" style={{ display: 'none' }} onChange={handleFilePick} />
        <Button variant="secondary" onClick={()=>window.print()}>Print</Button>
        <Button variant="ghost" onClick={() => fileRef.current && fileRef.current.click()} disabled={importing}>Import CSV</Button>
        <Button variant="primary" onClick={handleExport} disabled={importing}>Export CSV</Button>
        </div>
      </div>

      <div style={{ background: 'white', border: '1px solid #e6e9ee', borderRadius: 8, padding: 12 }}>
        {loading ? (
          <div style={{ padding: 24 }}>Loading...</div>
        ) : error ? (
          <div style={{ color: 'red' }}>{error}</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            {importing && (
              <div style={{ padding: 12, border: '1px dashed #e6e9ee', marginBottom: 12 }}>
                Importing {importProgress.done} / {importProgress.total}
                {importProgress.errors && importProgress.errors.length > 0 && (
                  <div style={{ color: 'orange', marginTop: 8 }}>Errors: {importProgress.errors.length} (see console)</div>
                )}
              </div>
            )}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#6c757d' }}>
                  {(rows[0] ? Object.keys(rows[0]) : ['No data']).slice(0, 8).map((k, idx) => (
                    <th key={idx} style={{ padding: '10px 8px', borderBottom: '1px solid #eef3f6' }}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length ? rows.slice(0, 40).map((r, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f1f3f5' }}>
                    {Object.keys(r).slice(0, 8).map((k, j) => (
                      <td key={j} style={{ padding: '10px 8px' }}>{String(r[k] ?? '')}</td>
                    ))}
                  </tr>
                )) : (
                  <tr><td style={{ padding: 18 }}>No records</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
