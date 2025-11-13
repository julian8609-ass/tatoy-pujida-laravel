import React, { useState, useEffect } from "react";
import axios from "axios";
import Button from './ui/Button';

export default function CourseManager() {
  const [courses, setCourses] = useState([]);
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [program, setProgram] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchCourses(){
    try{
      const res = await axios.get('/api/courses');
      setCourses(res.data || []);
    } catch(e){ console.error(e); }
  }

  useEffect(()=>{ fetchCourses(); }, []);

  async function saveCourse(e){
    e.preventDefault();
    if(!title.trim()) return;
    setLoading(true);
    try{
      if(editingId){
        await axios.put(`/api/courses/${editingId}`, { title, code, program });
      } else {
        // backend expects course_name in database; send `title` (server maps it) but also send course_name for safety
        await axios.post('/api/courses', { title, code, course_name: title, program });
      }
      setTitle(''); setCode(''); setEditingId(null);
      setProgram('');
      await fetchCourses();
      // tell the rest of the app (dashboard/overview) that courses changed
      try{
        console.log('[CourseManager] dispatching app:dataChanged - resource=courses');
        window.dispatchEvent(new CustomEvent('app:dataChanged', { detail: { resource: 'courses' } }));
        console.log('[CourseManager] dispatched app:dataChanged');
      } catch(e){}
    } catch(e){
      console.error('[CourseManager] saveCourse error', e);
      // show a helpful alert with server validation or status
      const msg = e?.response?.data?.message || e?.message || 'Failed to save course';
      alert('Failed to save course: ' + msg + (e?.response ? ` (status ${e.response.status})` : ''));
    }
    setLoading(false);
  }

  function startEdit(c){
    setEditingId(c.id);
    // backend stores the name in `course_name`
    setTitle(c.course_name || c.title || '');
    setCode(c.code || '');
    setProgram(c.program || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit(){
    setEditingId(null);
    setTitle(''); setCode('');
  }

  async function removeCourse(id){
    if(!window.confirm('Delete this course?')) return;
    setLoading(true);
    try{
      await axios.delete(`/api/courses/${id}`);
      // If we were editing this item, clear the form
      if(editingId === id) cancelEdit();
      await fetchCourses();
      // notify app that courses changed
      try{
        console.log('[CourseManager] dispatching app:dataChanged (delete) - resource=courses, id=', id);
        window.dispatchEvent(new CustomEvent('app:dataChanged', { detail: { resource: 'courses' } }));
        console.log('[CourseManager] dispatched app:dataChanged (delete)');
      } catch(e){}
    } catch(e){
      console.error('[CourseManager] removeCourse error', e);
      const msg = e?.response?.data?.message || e?.message || 'Failed to delete course';
      alert('Failed to delete course: ' + msg + (e?.response ? ` (status ${e.response.status})` : ''));
    }
    setLoading(false);
  }

  return (
    <div style={{ maxWidth: 900, margin: "20px auto", background: "white", borderRadius: 8, padding: 18, border: '1px solid #e6e9ee' }}>
      <h3 style={{ color: '#22343a' }}>Courses</h3>

      <form onSubmit={saveCourse} style={{ display: "flex", gap: 8, marginTop: 12, marginBottom: 12 }}>
        <input placeholder="Course Title" value={title} onChange={(e) => setTitle(e.target.value)} style={{ flex: 1, padding: 10, borderRadius: 8, border: `1px solid #e6e9ee` }} />
        <input placeholder="Code" value={code} onChange={(e) => setCode(e.target.value)} style={{ width: 160, padding: 10, borderRadius: 8, border: `1px solid #e6e9ee` }} />
        <select value={program} onChange={(e) => setProgram(e.target.value)} style={{ width: 180, padding: 10, borderRadius: 8, border: `1px solid #e6e9ee` }}>
          <option value="">Program (optional)</option>
          <option value="CSP">CSP</option>
          <option value="AP">AP</option>
          <option value="TEP">TEP</option>
          <option value="ETP">ETP</option>
          <option value="NP">NP</option>
          <option value="CJEP">CJEP</option>
          <option value="THMP">THMP</option>
          <option value="BAP">BAP</option>
          <option value="ASP">ASP</option>
        </select>
        <Button type="submit" variant="primary" disabled={loading}>{editingId ? (loading ? 'Updating...' : 'Update') : (loading ? 'Saving...' : 'Add')}</Button>
        {editingId && <Button type="button" variant="ghost" onClick={cancelEdit} disabled={loading}>Cancel</Button>}
      </form>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", color: "#627985" }}>
            <th style={{ padding: "12px 8px", borderBottom: '1px solid #e6e9ee' }}>Title</th>
            <th style={{ padding: "12px 8px", borderBottom: '1px solid #e6e9ee' }}>Code</th>
            <th style={{ padding: "12px 8px", borderBottom: '1px solid #e6e9ee' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((c) => (
            <tr key={c.id}>
              <td style={{ padding: "12px 8px", borderBottom: '1px solid #f1f3f5' }}>{c.course_name || c.title}</td>
              <td style={{ padding: "12px 8px", borderBottom: '1px solid #f1f3f5' }}>{c.code}</td>
              <td style={{ padding: "12px 8px", borderBottom: '1px solid #f1f3f5', display: 'flex', gap: 8 }}>
                <Button onClick={() => startEdit(c)} variant="secondary">✏️ Edit</Button>
                <Button onClick={() => removeCourse(c.id)} variant="danger" disabled={loading}>🗑 Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
