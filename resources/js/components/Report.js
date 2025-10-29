import React, { useEffect, useState } from 'react';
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
          <Button variant="secondary" onClick={()=>window.print()}>Print</Button>
          <Button variant="primary" onClick={handleExport}>Export CSV</Button>
        </div>
      </div>

      <div style={{ background: 'white', border: '1px solid #e6e9ee', borderRadius: 8, padding: 12 }}>
        {loading ? (
          <div style={{ padding: 24 }}>Loading...</div>
        ) : error ? (
          <div style={{ color: 'red' }}>{error}</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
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
