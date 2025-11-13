import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Button from './ui/Button';
import Switch from './ui/Switch';

function AccordionItem({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  function IconFor(title) {
    const key = String(title).toLowerCase();
    if (key.includes('general')) return (
      <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3"/></svg>
    );
    if (key.includes('user')) return (
      <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11c1.657 0 3-1.567 3-3.5S17.657 4 16 4s-3 1.567-3 3.5S14.343 11 16 11zM7 20v-1a4 4 0 014-4h0a4 4 0 014 4v1"/></svg>
    );
    if (key.includes('academ')) return (
      <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5"/></svg>
    );
    if (key.includes('attend') || key.includes('fee')) return (
      <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg>
    );
    if (key.includes('commun')) return (
      <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 8l7 5 7-5" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg>
    );
    if (key.includes('secur')) return (
      <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2l7 4v6c0 5-3.582 9-7 10-3.418-1-7-5-7-10V6l7-4z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2"/></svg>
    );
    if (key.includes('ui')) return (
      <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="3" strokeWidth="1.5"/><path d="M19.4 15a1 1 0 00.6-1.4l-1.3-2.3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2"/></svg>
    );
    return (
      <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 6v6l4 2" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border mb-4 overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 focus:outline-none"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <div className="flex items-center gap-3">
          {IconFor(title)}
          <div>
            <div className="font-semibold text-gray-700">{title}</div>
            <div className="text-xs text-gray-400">{open ? 'Hide section' : 'View settings'}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{open ? 'Collapse' : 'Expand'}</span>
          <svg className={`w-4 h-4 transform transition-transform ${open ? 'rotate-90' : ''}`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 4l8 6-8 6V4z" clipRule="evenodd" /></svg>
        </div>
      </button>

      {open && (
        <div className="px-4 py-4 border-t bg-gray-50">
          {children}
        </div>
      )}
    </div>
  );
}

export default function SettingsPage({ selectedTab: selectedTabFromRoute }) {
  const tabs = [
    { id: 'profile', label: 'Profile Settings' },
    { id: 'grade-year', label: 'Grade Year' },
    { id: 'user-permissions', label: 'User Permissions' },
  ];
  const [selectedTab, setSelectedTab] = useState(selectedTabFromRoute || 'grade-year');

  // sync selected tab from route when router passes a prop
  useEffect(() => {
    if (selectedTabFromRoute && selectedTabFromRoute !== selectedTab) {
      // validate the incoming route tab against available tabs
      const valid = tabs.find(t => t.id === selectedTabFromRoute);
      setSelectedTab(valid ? selectedTabFromRoute : 'grade-year');
    }
  }, [selectedTabFromRoute]);

  // when selectedTab changes (user clicked), update the hash so the URL reflects it
  useEffect(() => {
    try {
      const currentHash = (window.location.hash || '').replace(/^#\/?/, '');
      const desired = selectedTab ? `settings/${selectedTab}` : 'settings';
      if (currentHash !== desired) {
        window.location.hash = `#/${desired}`;
      }
    } catch (e) {
      // ignore (e.g., during SSR or tests)
    }
  }, [selectedTab]);
  const [state, setState] = useState({
    schoolName: 'My School',
    siteUrl: window.location.origin || 'http://localhost:8000',
    academicYear: '2025 - 2026',
    // manage multiple academic years
    years: [
      { id: '2025-2026', label: '2025 - 2026', start: '2025-09-02', end: '2025-12-19', active: true }
    ],
    // whether the term system is enabled
    termEnabled: true,
    // show end date toggle per UI
    endDateEnabled: true,
    language: 'en',
    timezone: 'UTC',
    publicSite: true,
    analyticsId: '',
    robotsTxt: 'User-agent: *\nDisallow:',
    siteLogo: '',
    rolesPermissionsEnabled: true,
    twoFactorAuth: false,
    loginAttempts: 5,
  archiveEnabled: false,
  showStatus: true,
  timeFormat: '24h',
    classesEnabled: true,
    gradingSystem: 'percentage',
    attendanceRules: 'default',
    feeReminderDays: 7,
    emailHost: '',
    smsProvider: '',
    backupAuto: true,
    dataExport: true,
    darkMode: false,
    widgets: { students: true, attendance: true, finance: false },
    environment: 'development',
    apiEnabled: true,
    developerMode: false,
    schedule: { start: '08:00', end: '15:00', periods: 8 },
  });

  function update(key, value) {
    setState(prev => ({ ...prev, [key]: value }));
  }
  function resetDefaults() {
    // Reset to sane defaults
    setState({
      schoolName: 'My School',
      siteUrl: window.location.origin || 'http://localhost:8000',
      academicYear: '2025 - 2026',
      years: [
        { id: '2025-2026', label: '2025 - 2026', start: '2025-09-02', end: '2025-12-19', active: true }
      ],
      termEnabled: true,
      endDateEnabled: true,
      language: 'en',
      timezone: 'UTC',
      publicSite: true,
      analyticsId: '',
      robotsTxt: 'User-agent: *\nDisallow:',
      siteLogo: '',
      rolesPermissionsEnabled: true,
      twoFactorAuth: false,
      loginAttempts: 5,
      archiveEnabled: false,
      showStatus: true,
      timeFormat: '24h',
      classesEnabled: true,
      gradingSystem: 'percentage',
      attendanceRules: 'default',
      feeReminderDays: 7,
      emailHost: '',
      smsProvider: '',
      backupAuto: true,
      dataExport: true,
      darkMode: false,
      widgets: { students: true, attendance: true, finance: false },
      environment: 'development',
      apiEnabled: true,
      developerMode: false,
      schedule: { start: '08:00', end: '15:00', periods: 8 },
    });
  }

  // load saved settings from server on mount
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await axios.get('/api/settings');
        if (!mounted) return;
        if (res && res.data) {
          // merge server settings into local state (shallow merge)
          setState(prev => ({ ...prev, ...res.data }));
        }
      } catch (e) {
        // no-op: keep defaults
        // console.error('Failed to load settings', e);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  // helper: upload a File to the server upload endpoint and return response
  async function uploadLogo(file) {
    if (!file) return null;
    const form = new FormData();
    form.append('file', file);
    try {
      setUploadingLogo(true);
      setUploadProgress(0);
      const res = await axios.post('/api/uploads/logo', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: function (progressEvent) {
          if (progressEvent.lengthComputable) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percent);
          }
        }
      });
      return res && res.data ? res.data : null;
    } catch (e) {
      console.error('Upload failed', e);
      return null;
    } finally {
      setUploadingLogo(false);
      setUploadProgress(0);
    }
  }

  // handle file input change: upload selected file and set siteLogo to returned URL
  async function handleFileChange(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const uploaded = await uploadLogo(f);
    if (uploaded && uploaded.url) {
      update('siteLogo', uploaded.url);
    } else {
      alert('Logo upload failed. Please try again.');
    }
  }

  // save settings to server
  async function save() {
    // basic validation: schedule periods must be > 0
    if (state.schedule && (!Number.isFinite(Number(state.schedule.periods)) || Number(state.schedule.periods) <= 0)) {
      alert('Please enter a valid number of periods (> 0)');
      return;
    }

    // validate site URL if present
    if (state.siteUrl && !/^https?:\/\//i.test(state.siteUrl)) {
      alert('Please enter a valid site URL, including http:// or https://');
      return;
    }

    // robots.txt size guard
    if (state.robotsTxt && state.robotsTxt.length > 20000) {
      alert('robots.txt is too large (max 20KB)');
      return;
    }

    // site logo size heuristic (data URL length)
    if (state.siteLogo && typeof state.siteLogo === 'string' && state.siteLogo.length > 500000) {
      if (!confirm('The uploaded logo is large and may increase settings size. Continue?')) return;
    }

    // If siteLogo is still a data URL (old flow), upload it first so the settings contain a URL
    if (state.siteLogo && typeof state.siteLogo === 'string' && state.siteLogo.startsWith('data:')) {
      try {
        setUploadingLogo(true);
        const resBlob = await fetch(state.siteLogo);
        const blob = await resBlob.blob();
        const filename = 'logo-' + Date.now();
        const file = new File([blob], filename, { type: blob.type });
        const uploaded = await uploadLogo(file);
        if (uploaded && uploaded.url) {
          update('siteLogo', uploaded.url);
        }
      } catch (e) {
        console.error('Logo upload failed during save', e);
        if (!confirm('Uploading the inlined logo failed. Settings will still be saved with the embedded image which may be large. Continue?')) return;
      } finally {
        setUploadingLogo(false);
        setUploadProgress(0);
      }
    }

    setSaving(true);
    try {
      // send full state (backend should pick useful keys)
      await axios.post('/api/settings', state);
      alert('Settings saved successfully');
    } catch (e) {
      console.error('Save failed', e);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Top tabs */}
      <div className="flex flex-wrap gap-3 mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setSelectedTab(t.id)}
            className={`px-4 py-2 rounded-lg border shadow-sm ${selectedTab === t.id ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-200'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content area - tab driven */}
      <div>
        {selectedTab === 'grade-year' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-gray-600 font-semibold">Current Active Term/Semester Configuration</div>
              </div>
              <div>
                <Switch checked={state.termEnabled} onChange={(v)=>update('termEnabled', v)} />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-700">Current Active Term</label>
                <div className="mt-1 relative">
                  <input className="block w-full border rounded px-3 py-2 pr-10" value={state.academicYear || 'Fall Semester 2025'} onChange={(e)=>update('academicYear', e.target.value)} />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-600">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700">Start Date</label>
                <input type="date" className="mt-1 block w-full border rounded px-3 py-2" value={state.startDate || '2025-09-02'} onChange={(e)=>update('startDate', e.target.value)} />
              </div>

              <div>
                <label className="block text-sm text-gray-700">End Date</label>
                <div className="flex items-center gap-3">
                  <input type="date" className="mt-1 block w-full border rounded px-3 py-2" value={state.endDate || '2025-12-19'} onChange={(e)=>update('endDate', e.target.value)} disabled={!state.endDateEnabled} />
                  <div className="mt-1">
                    <Switch checked={state.endDateEnabled} onChange={(v)=>update('endDateEnabled', v)} />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:col-span-2">
                <div>
                  <div className="text-sm text-gray-700">Default Term Structure</div>
                  <div className="text-xs text-gray-400">Semesters / Quarters</div>
                </div>
                <Switch checked={state.defaultTermStructure ?? true} onChange={(v)=>update('defaultTermStructure', v)} />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm text-gray-700">Academic Years</label>
                <div className="mt-2 space-y-2">
                  {state.years && state.years.length > 0 ? state.years.map((y) => (
                    <div key={y.id} className="flex items-center justify-between border rounded px-3 py-2 bg-gray-50">
                      <div>
                        <div className="font-medium">{y.label}</div>
                        <div className="text-xs text-gray-500">{y.start} — {y.end}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {y.active && <span className="text-xs text-green-600 font-semibold">Active</span>}
                        <Button size="sm" variant="ghost" onClick={()=>{
                          // set active
                          const updated = (state.years||[]).map(item => ({ ...item, active: item.id === y.id }));
                          update('years', updated);
                          update('academicYear', y.label);
                          update('startDate', y.start);
                          update('endDate', y.end);
                        }}>Set Active</Button>
                        <Button size="sm" variant="danger" onClick={()=>{
                          const updated = (state.years||[]).filter(item => item.id !== y.id);
                          update('years', updated);
                        }}>Delete</Button>
                      </div>
                    </div>
                  )) : <div className="text-xs text-gray-500">No academic years defined yet.</div>}
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
                  <input id="newYearLabel" placeholder="e.g., 2026 - 2027" className="block w-full border rounded px-3 py-2" />
                  <input id="newYearStart" type="date" className="block w-full border rounded px-3 py-2" />
                  <input id="newYearEnd" type="date" className="block w-full border rounded px-3 py-2" />
                </div>
                <div className="mt-2">
                  <Button variant="primary" size="sm" onClick={()=>{
                    const label = document.getElementById('newYearLabel').value || '';
                    const start = document.getElementById('newYearStart').value || '';
                    const end = document.getElementById('newYearEnd').value || '';
                    if (!label) { alert('Please enter a label for the academic year'); return; }
                    const id = label.replace(/\s+/g,'').toLowerCase();
                    const newYear = { id, label, start, end, active: false };
                    update('years', [...(state.years||[]), newYear]);
                    // clear inputs
                    document.getElementById('newYearLabel').value = '';
                    document.getElementById('newYearStart').value = '';
                    document.getElementById('newYearEnd').value = '';
                  }}>Add Academic Year</Button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <Button onClick={save} variant="success" size="md" disabled={saving || loading}>
                <span>Save Changes</span>
              </Button>
              <Button variant="secondary" size="md" onClick={resetDefaults}>Cancel</Button>
            </div>
          </div>
        )}

        {selectedTab === 'profile' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold mb-3">Profile Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-700">School Name</label>
                <input className="mt-1 block w-full border rounded px-3 py-2" value={state.schoolName} onChange={(e)=>update('schoolName', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm text-gray-700">Site URL</label>
                <input className="mt-1 block w-full border rounded px-3 py-2" value={state.siteUrl} onChange={(e)=>update('siteUrl', e.target.value)} />
              </div>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <Button onClick={save} variant="success" size="md" disabled={saving || loading}>Save</Button>
              <Button variant="secondary" size="md" onClick={resetDefaults}>Cancel</Button>
            </div>
          </div>
        )}


        {selectedTab === 'user-permissions' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold">User Permissions</h3>
            <div className="text-sm text-gray-500 mt-2">Manage roles and permissions. (Placeholder)</div>
          </div>
        )}

        {/* Grade Scale and Notifications tabs removed per request */}
      </div>
    </div>
  );
}
