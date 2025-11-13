import React, { useState, useEffect } from 'react';
import Button from './ui/Button';
import axios from 'axios';

export default function AddStudent({ onCreated, studentId }) {
    const [form, setForm] = useState({ first_name: '', last_name: '', email: '', roll: '', year: '', semester: '', batch: '', class: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isEdit, setIsEdit] = useState(false);
    const [programs, setPrograms] = useState([]);

    useEffect(() => {
        let mounted = true;
        async function load() {
            if (!studentId) return;
            setLoading(true);
            try {
                const res = await axios.get(`/api/students/${studentId}`);
                if (mounted && res.data) {
                    // map backend fields to form
                    const s = res.data;
                    setForm({
                        first_name: s.first_name || s.firstName || '',
                        last_name: s.last_name || s.lastName || '',
                        email: s.email || '',
                        roll: s.roll || s.student_id || '',
                        year: s.year || '',
                        class: s.class || '',
                        semester: s.semester || '',
                        batch: s.batch || '',
                            // removed attendance/enrolled/last_login fields from form
                    });
                    setIsEdit(true);
                }
            } catch (e) {
                console.error('Failed to load student', e);
                setError('Failed to load student data');
            } finally {
                setLoading(false);
            }
        }
        load();

        // load programs from courses endpoint (unique program codes)
        (async function loadPrograms(){
            const defaultPrograms = ['CSP','AP','NP','TEP','CJEP','THMP','BAP','ETP','ASP'];
            try {
                const r = await axios.get('/api/courses');
                if (mounted && Array.isArray(r.data)) {
                    const uniqFromApi = Array.from(new Set(r.data.map(function(c){ return c.program; }).filter(Boolean)));
                    // merge default programs with api programs, preserving order and deduping
                    const merged = Array.from(new Set(uniqFromApi.concat(defaultPrograms)));
                    setPrograms(merged);
                    return;
                }
            } catch (e) {
                // ignore, fall back to defaults below
            }
            if (mounted) setPrograms(defaultPrograms);
        })();
        return () => { mounted = false; };
    }, [studentId]);

    async function save() {
        setLoading(true);
        setError(null);
            try {
                const payload = { ...form };
                // no enrolled/attendance/last-login fields are submitted from this form
                if (isEdit && studentId) {
                    await axios.put(`/api/students/${studentId}`, payload);
                } else {
                    await axios.post('/api/students', payload);
                }
            setForm({ first_name: '', last_name: '', email: '', roll: '', year: '', semester: '', batch: '', class: '' });
            if (typeof onCreated === 'function') onCreated();
            try { window.dispatchEvent(new CustomEvent('app:dataChanged', { detail: { resource: 'students' } })); } catch (e) {}
            // navigate back to students list
            window.location.hash = '#/students';
        } catch (e) {
            console.error(e);
            // Friendly error mapping: if backend returns SQL duplicate key details,
            // avoid showing raw SQL to the user and show a clearer message instead.
            let msg = e.response?.data?.message || e.message || 'Failed to create';
            try {
                const lower = (msg || '').toString().toLowerCase();
                if (lower.includes('duplicate entry') || lower.includes('1062') || lower.includes('students_email_unique') || lower.includes('unique')) {
                    msg = 'Email already exists';
                }
            } catch (_) {}
            setError(msg);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ maxWidth: 900, margin: '20px auto', background: 'white', borderRadius: 8, padding: 18, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <h3>{isEdit ? 'Edit Student' : 'Add Student'}</h3>
            {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                    <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>First Name</label>
                    <input value={form.first_name} onChange={(e)=>setForm({...form, first_name: e.target.value})} style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #e6eef2' }} />
                </div>
                <div>
                    <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Last Name</label>
                    <input value={form.last_name} onChange={(e)=>setForm({...form, last_name: e.target.value})} style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #e6eef2' }} />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Email</label>
                    <input value={form.email} onChange={(e)=>setForm({...form, email: e.target.value})} style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #e6eef2' }} />
                </div>
                <div>
                    <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>ID Number</label>
                    <input value={form.roll} onChange={(e)=>setForm({...form, roll: e.target.value})} style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #e6eef2' }} />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Year</label>
                    <input value={form.year} onChange={(e)=>setForm({...form, year: e.target.value})} style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #e6eef2' }} />
                </div>
                <div>
                    <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Semester</label>
                    <input value={form.semester} onChange={(e)=>setForm({...form, semester: e.target.value})} style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #e6eef2' }} />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Program</label>
                    {/* If programs loaded from /api/courses, show select; otherwise show a simple button-style select */}
                    {programs.length > 0 ? (
                        <select value={form.class} onChange={(e)=>setForm({...form, class: e.target.value})} style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #e6eef2' }}>
                            <option value="">-- Select program --</option>
                            {programs.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    ) : (
                        <div style={{ display: 'flex', gap: 8 }}>
                            {['CSP','AP','NP','TEP'].map(p => (
                                <button key={p} type="button" onClick={()=>setForm({...form, class: p})} style={{ padding: '8px 12px', borderRadius: 6, border: form.class===p ? '2px solid #ff7a00' : '1px solid #e6eef2', background: form.class===p ? '#fff6ef' : 'white' }}>{p}</button>
                            ))}
                        </div>
                    )}
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Batch</label>
                    <input value={form.batch} onChange={(e)=>setForm({...form, batch: e.target.value})} style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #e6eef2' }} />
                </div>
                {/* Attendance %, Enrolled At, and Last Login removed per UI request */}
                <div />
            </div>

            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <Button variant="secondary" onClick={()=>{ window.location.hash = '#/students'; }}>Cancel</Button>
                <Button variant="primary" onClick={save} disabled={loading}>
                    {loading ? (isEdit ? 'Updating...' : 'Saving...') : (isEdit ? 'Update' : 'Save')}
                </Button>
            </div>
        </div>
    );
}
