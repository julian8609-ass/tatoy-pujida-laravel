import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Button from './ui/Button';

function StatCard({ title, value, icon, onClick }) {
    return (
        <div onClick={onClick} style={{ flex: '1 1 0', minWidth: 140, background: '#fff', padding: 12, borderRadius: 10, margin: 6, cursor: onClick ? 'pointer' : 'default', display: 'flex', alignItems: 'center', gap: 12, boxShadow: 'none', border: '1px solid #eef3f6' }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: '#f0fbff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{icon}</div>
            <div style={{ flex: 1 }}>
                <div style={{ color: '#6c757d', fontSize: 13 }}>{title}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#22343a' }}>{value}</div>
            </div>
        </div>
    );
}

export default function Dashboard() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [students, setStudents] = useState([]);
	const [archivedStudents, setArchivedStudents] = useState([]);
	const [faculty, setFaculty] = useState([]);
	const [courses, setCourses] = useState([]);
	const [lastUpdate, setLastUpdate] = useState(null);

	async function fetchData() {
		setLoading(true);
		setError(null);
			try {
				// Single aggregated request to simplify fetching and reduce
				// potential ordering / race issues when multiple resources change.
				const res = await axios.get('/api/dashboard');
				const payload = res.data || {};
				setStudents(Array.isArray(payload.students) ? payload.students : []);
				setArchivedStudents(Array.isArray(payload.archivedStudents) ? payload.archivedStudents : []);
				setFaculty(Array.isArray(payload.faculty) ? payload.faculty : []);
				setCourses(Array.isArray(payload.courses) ? payload.courses : []);
			} catch (err) {
			console.error('Dashboard fetch error', err);
			setError('Failed to load dashboard data');
		} finally {
			setLoading(false);
		}
	}

	useEffect(() => {
		let mounted = true;
		fetchData();
		async function onDataChanged(e) {
			if (!mounted) return;
			try{
				console.log('[Dashboard] received app:dataChanged', e && e.detail);
				// show a brief banner with which resource changed
				try { setLastUpdate(e && e.detail && e.detail.resource ? `Updated: ${e.detail.resource}` : 'Updated'); } catch(ex){}
				setTimeout(()=>{ try{ setLastUpdate(null); }catch(_){} }, 3000);
				await fetchData();
				console.log('[Dashboard] fetchData completed after app:dataChanged');
			} catch(err){ console.error('[Dashboard] onDataChanged handler error', err); }
		}
		window.addEventListener('app:dataChanged', onDataChanged);
		return () => { mounted = false; window.removeEventListener('app:dataChanged', onDataChanged); };
	}, []);

	// Poll periodically to keep totals fresh (every 30s). Lightweight and optional.
	useEffect(() => {
		const id = setInterval(() => {
			fetchData();
			try { setLastUpdate(new Date().toLocaleTimeString()); } catch(e){}
		}, 30000);
		return () => clearInterval(id);
	}, []);

	// Summary counts
	const totalStudents = students.length;
	const archivedCount = archivedStudents.length;
	const totalFaculty = faculty.length;
	const totalCourses = courses.length;

	// Build course counts from students and include known courses
	const courseCounts = students.reduce((acc, s) => {
		const key = s.course || s.course_name || s.course_title || s.class || 'Unknown';
		acc[key] = (acc[key] || 0) + 1;
		return acc;
	}, {});

	if (Array.isArray(courses)) {
		courses.forEach((c) => {
			const key = c.code || c.name || c.title || c.course_name || (`Course ${c.id}`);
			if (!courseCounts[key]) courseCounts[key] = 0;
		});
	}

	const courseRows = Object.keys(courseCounts).map((k) => ({ course: k, total: courseCounts[k] })).sort((a, b) => b.total - a.total);

	// Filter out certain tokens that are not actual course codes (business rule)
	const EXCLUDE_COURSE_TOKENS = new Set(['NP', 'CJEP', 'CSP', 'BAP']);
	const filteredCourseCounts = Object.keys(courseCounts).reduce((acc, k) => {
		if (EXCLUDE_COURSE_TOKENS.has(k)) return acc;
		acc[k] = courseCounts[k];
		return acc;
	}, {});

	const filteredCourseRows = Object.keys(filteredCourseCounts).map((k) => ({ course: k, total: filteredCourseCounts[k] })).sort((a, b) => b.total - a.total);

	// --- Program grouping -------------------------------------------------
	const PROGRAMS = ['CSP','AP','TEP','ETP','NP','CJEP','THMP','BAP','ASP'];

	function getProgramForStudent(s) {
		const candidates = [s.program, s.department, s.course, s.class, s.course_name, s.course_title];
		for (let c of candidates) {
			if (!c) continue;
			const v = String(c).trim().toUpperCase();
			if (!v) continue;
			if (PROGRAMS.includes(v)) return v;
			for (let p of PROGRAMS) if (v.indexOf(p) !== -1) return p;
			const token = v.split(/[^A-Z0-9]+/)[0];
			if (token) {
				const mapToken = { 'BSIT': 'CSP', 'BSCS': 'CSP', 'BSDA': 'CSP', 'BLIS': 'CSP', 'BSHM': 'THMP' }[token];
				if (mapToken) return mapToken;
			}
		}
		return 'Other';
	}

	const programCounts = students.reduce((acc, s) => {
		const p = getProgramForStudent(s);
		acc[p] = (acc[p] || 0) + 1;
		return acc;
	}, {});

	// Also count courses by program (courses may optionally have a `program` field)
	const courseProgramCounts = (Array.isArray(courses) ? courses : []).reduce((acc, c) => {
		const p = (c.program || '').toString().trim().toUpperCase();
		if (!p) return acc;
		if (!PROGRAMS.includes(p) && p !== 'OTHER') {
			// normalize some tokens
			const token = p.split(/[^A-Z0-9]+/)[0];
			const mapToken = { 'BSIT': 'CSP', 'BSCS': 'CSP', 'BSDA': 'CSP', 'BLIS': 'CSP', 'BSHM': 'THMP' }[token];
			if (mapToken) acc[mapToken] = (acc[mapToken] || 0) + 1;
			else acc[p] = (acc[p] || 0) + 1;
		} else {
			acc[p] = (acc[p] || 0) + 1;
		}
		return acc;
	}, {});

	const programRows = PROGRAMS.concat(['Other']).map((p) => ({
		program: p,
		students: programCounts[p] || 0,
		courses: courseProgramCounts[p] || 0,
	}));

	const instructorCounts = faculty.reduce((acc, f) => {
		// prefer an explicit department field when present, otherwise fall back to role/position
		const key = f.department || f.course || f.position || f.role || 'Unknown';
		acc[key] = (acc[key] || 0) + 1;
		return acc;
	}, {});
	// use `department` as the column key for clarity
	const instructorRows = Object.keys(instructorCounts).map((k) => ({ department: k, total: instructorCounts[k] })).sort((a, b) => b.total - a.total);

	return (
		<div style={{ fontFamily: 'Inter, Arial, sans-serif', background: '#f1f5f9', minHeight: '100vh', padding: 24 }}>
			<div style={{ maxWidth: 1100, margin: '0 auto' }}>
				<div style={{ height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff', borderRadius: 6, padding: '6px 12px', boxShadow: '0 1px 0 rgba(0,0,0,0.04)', border: '1px solid #e6e9ee', marginBottom: 14 }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
						<div style={{ width: 34, height: 34, borderRadius: 6, background: '#ff8a2b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>≡</div>
						<div style={{ fontSize: 15, fontWeight: 700, color: '#2b4350' }}>Dashboard</div>
					</div>
					<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
						<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
							<div style={{ width: 36, height: 36, borderRadius: 18, background: '#ffeaa7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>👤</div>
							<div style={{ color: '#2b4350', fontWeight: 600 }}>admin</div>
						</div>
						<Button variant="primary">Logout</Button>
					</div>
				</div>

				{/* Minimalist summary cards */}
				<div style={{ display: 'flex', gap: 12, marginBottom: 18, alignItems: 'stretch' }}>
					<StatCard title="Students" value={loading ? '...' : totalStudents} icon={"👥"} onClick={() => { window.location.hash = '#/students'; }} />
					<StatCard title="Faculty" value={loading ? '...' : totalFaculty} icon={"👩‍🏫"} onClick={() => { window.location.hash = '#/faculty'; }} />
					<StatCard title="Course Codes" value={loading ? '...' : Object.keys(filteredCourseCounts).length} icon={"📚"} onClick={() => { window.location.hash = '#/courses'; }} />
					<StatCard title="Programs" value={loading ? '...' : Object.keys(programCounts).length} icon={"🏷️"} onClick={() => { window.location.hash = '#/courses'; }} />
				</div>
				{lastUpdate && (
					<div style={{ maxWidth: 1100, margin: '0 auto 12px', padding: '8px 12px', borderRadius: 8, background: '#e6ffec', color: '#165624', border: '1px solid #b7f5c9' }}>
						{lastUpdate}
					</div>
				)}

				{/* Programs + Courses layout */}
				<div style={{ display: 'flex', gap: 12 }}>
					<div style={{ width: 320, background: 'white', padding: 18, borderRadius: 8, border: '1px solid #e6e9ee' }}>
						<h3 style={{ marginTop: 0, marginBottom: 12, color: '#22343a' }}>Programs</h3>
						<table style={{ width: '100%', borderCollapse: 'collapse' }}>
							<thead>
								<tr style={{ textAlign: 'left', color: '#6c757d' }}>
									<th style={{ padding: '8px 6px', borderBottom: '1px solid #e6e9ee' }}>Program</th>
									<th style={{ padding: '8px 6px', borderBottom: '1px solid #e6e9ee' }}>Students</th>
									<th style={{ padding: '8px 6px', borderBottom: '1px solid #e6e9ee', textAlign: 'right' }}>Courses</th>
								</tr>
							</thead>
							<tbody>
								{programRows.map((p, idx) => (
									<tr key={idx}>
										<td style={{ padding: '10px 6px', borderBottom: '1px solid #f1f3f5' }}>{p.program}</td>
										<td style={{ padding: '10px 6px', borderBottom: '1px solid #f1f3f5' }}>{p.students}</td>
										<td style={{ padding: '10px 6px', borderBottom: '1px solid #f1f3f5', textAlign: 'right' }}>{p.courses}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>

					<div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
						<div style={{ flex: 1, background: 'white', padding: 18, borderRadius: 8, boxShadow: 'none', border: '1px solid #e6e9ee' }}>
							<h3 style={{ marginTop: 0, marginBottom: 12, color: '#22343a' }}>Recent Activities</h3>
							<table style={{ width: '100%', borderCollapse: 'collapse' }}>
								<thead>
									<tr style={{ textAlign: 'left', color: '#6c757d' }}>
										<th style={{ padding: '12px 8px', borderBottom: '1px solid #e6e9ee' }}>Course</th>
										<th style={{ padding: '12px 8px', borderBottom: '1px solid #e6e9ee' }}>Count</th>
									</tr>
								</thead>
								<tbody>
									{courseRows.length ? (
										courseRows.map((r, idx) => (
											<tr key={idx}>
												<td style={{ padding: '12px 8px', borderBottom: '1px solid #f1f3f5' }}>{r.course}</td>
												<td style={{ padding: '12px 8px', borderBottom: '1px solid #f1f3f5', textAlign: 'right' }}>{r.total}</td>
											</tr>
										))
									) : (
										[0,1,2,3].map((n) => (
											<tr key={n}>
												<td style={{ padding: '12px 8px', borderBottom: '1px solid #f1f3f5' }}>&nbsp;</td>
												<td style={{ padding: '12px 8px', borderBottom: '1px solid #f1f3f5' }}>&nbsp;</td>
											</tr>
										))
									)}
								</tbody>
							</table>
						</div>

						{/* Courses List removed per request */}

						<div style={{ width: 360, background: 'white', padding: 18, borderRadius: 8, boxShadow: 'none', border: '1px solid #e6e9ee' }}>
							<h3 style={{ marginTop: 0, marginBottom: 12, color: '#22343a' }}>Number of Instructors</h3>
							<table style={{ width: '100%', borderCollapse: 'collapse' }}>
								<thead>
									<tr style={{ textAlign: 'left', color: '#6c757d' }}>
										<th style={{ padding: '12px 8px', borderBottom: '1px solid #e6e9ee' }}>Department</th>
										<th style={{ padding: '12px 8px', borderBottom: '1px solid #e6e9ee', textAlign: 'right' }}>Total</th>
									</tr>
								</thead>
								<tbody>
									{instructorRows.length ? (
										instructorRows.map((r, idx) => (
											<tr key={idx}>
												<td style={{ padding: '12px 8px', borderBottom: '1px solid #f1f3f5' }}>{r.department}</td>
												<td style={{ padding: '12px 8px', borderBottom: '1px solid #f1f3f5', textAlign: 'right' }}>{r.total}</td>
											</tr>
										))
									) : (
										<tr><td style={{ padding: '12px 8px' }}>No data</td><td style={{ padding: '12px 8px', textAlign: 'right' }}>0</td></tr>
									)}
								</tbody>
							</table>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

