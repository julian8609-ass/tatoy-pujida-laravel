import React, { useState, useEffect, useMemo } from 'react';
import { listArchived, unarchiveItem, deleteArchived, archiveItem } from '../archive';
import Button from './ui/Button';
import ToastContainer from './ui/Toast';

export default function ArchivePage() {
	const [resource, setResource] = useState('students');
	const [items, setItems] = useState([]);
	const [loading, setLoading] = useState(false);
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);

	useEffect(() => {
		setPage(1);
		fetchItems();
	}, [resource]);

	async function fetchItems() {
		setLoading(true);
		try {
			const data = await listArchived(resource);
			setItems(Array.isArray(data) ? data : []);
		} catch (e) {
			console.error('Failed to load archived', e);
			setItems([]);
		} finally {
			setLoading(false);
		}
	}

	// pagination slice
	const total = items.length;
	const totalPages = Math.max(1, Math.ceil(total / pageSize));
	const pageItems = useMemo(() => {
		const start = (page - 1) * pageSize;
		return items.slice(start, start + pageSize);
	}, [items, page, pageSize]);

	function pushToast(detail) {
		try { window.dispatchEvent(new CustomEvent('app:toast', { detail })); } catch(e) { console.warn(e); }
	}

	async function handleUnarchiveOptimistic(id) {
		// optimistic remove
		const old = items;
		setItems((s) => s.filter(i => i.id !== id));

		// show undo toast that will re-archive if clicked
		const toastId = 't:' + id;
		let undone = false;

		pushToast({
			id: toastId,
			title: 'Restoring',
			message: 'Item restored. Undo?',
			actionLabel: 'Undo',
			ttl: 6000,
			action: async () => {
				undone = true;
				try {
					// re-archive
					await archiveItem(resource, id);
					// refresh
					fetchItems();
					pushToast({ title: 'Undone', message: 'Item re-archived', ttl: 3000 });
				} catch (e) {
					console.error('Undo failed', e);
					pushToast({ title: 'Error', message: 'Undo failed', ttl: 4000 });
				}
			}
		});

		try {
			await unarchiveItem(resource, id);
			// if no undo action taken, show confirmation
			setTimeout(() => {
				if (!undone) pushToast({ title: 'Restored', message: 'Item restored', ttl: 3000 });
			}, 800);
		} catch (e) {
			console.error(e);
			// rollback
			setItems(old);
			pushToast({ title: 'Error', message: 'Unarchive failed', ttl: 4000 });
		}
	}

	async function handleDelete(id) {
		if (!confirm('Permanently delete this item? This cannot be undone.')) return;
		const old = items;
		setItems((s) => s.filter(i => i.id !== id));
		try {
			await deleteArchived(resource, id);
			pushToast({ title: 'Deleted', message: 'Item permanently deleted', ttl: 4000 });
		} catch (e) {
			console.error(e);
			setItems(old);
			pushToast({ title: 'Error', message: 'Delete failed', ttl: 4000 });
		}
	}

	return (
		<div style={{ maxWidth: 1060, margin: '20px auto', background: 'white', borderRadius: 8, padding: 18, border: '1px solid #eef3f6' }}>
			<ToastContainer />
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
				<h3 style={{ margin: 0 }}>Archive</h3>
				<div style={{ display: 'flex', gap: 8 }}>
					<Button variant={resource==='students' ? 'primary' : 'secondary'} onClick={()=>setResource('students')}>Students</Button>
					<Button variant={resource==='faculty' ? 'primary' : 'secondary'} onClick={()=>setResource('faculty')}>Faculty</Button>
				</div>
			</div>

			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
				<div style={{ color: '#6c757d' }}>{total} archived {resource}</div>
				<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
					<label style={{ color: '#6c757d' }}>Page size:</label>
					<select value={pageSize} onChange={e=>{ setPageSize(Number(e.target.value)); setPage(1); }} style={{ padding: '6px 10px', borderRadius: 8 }}>
						<option value={5}>5</option>
						<option value={10}>10</option>
						<option value={20}>20</option>
					</select>
				</div>
			</div>

			{loading ? (
				<div>Loading...</div>
			) : (
				<>
					<table style={{ width: '100%', borderCollapse: 'collapse' }}>
						<thead>
							<tr style={{ textAlign: 'left', color: '#627985' }}>
								<th style={{ padding: '12px 8px', borderBottom: '1px solid #e6eef2' }}>Name / Title</th>
								<th style={{ padding: '12px 8px', borderBottom: '1px solid #e6eef2' }}>Details</th>
								<th style={{ padding: '12px 8px', borderBottom: '1px solid #e6eef2' }}>Deleted At</th>
								<th style={{ padding: '12px 8px', borderBottom: '1px solid #e6eef2' }}>Actions</th>
							</tr>
						</thead>
						<tbody>
							{pageItems.map(i => (
								<tr key={i.id} style={{ borderBottom: '1px solid #f1f3f5' }}>
									<td style={{ padding: '12px 8px' }}>{i.name || `${i.first_name || ''} ${i.last_name || ''}` || i.title || '(no title)'}</td>
									<td style={{ padding: '12px 8px' }}>{resource==='students' ? (i.roll || '') : (i.email || '')}</td>
									<td style={{ padding: '12px 8px' }}>{i.deleted_at ? new Date(i.deleted_at).toLocaleString() : ''}</td>
									<td style={{ padding: '12px 8px' }}>
										<div style={{ display: 'flex', gap: 8 }}>
											<Button variant="secondary" onClick={()=>handleUnarchiveOptimistic(i.id)}>Unarchive</Button>
											<Button variant="danger" onClick={()=>handleDelete(i.id)}>Delete</Button>
										</div>
									</td>
								</tr>
							))}
							{pageItems.length===0 && (
								<tr><td colSpan={4} style={{ padding:12, color:'#6c757d' }}>No archived items</td></tr>
							)}
						</tbody>
					</table>

					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
						<div style={{ color: '#6c757d' }}>Page {page} of {totalPages}</div>
						<div style={{ display: 'flex', gap: 8 }}>
							<Button variant="secondary" onClick={()=>setPage(p => Math.max(1, p-1))} disabled={page===1}>Previous</Button>
							<Button variant="primary" onClick={()=>setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}>Next</Button>
						</div>
					</div>
				</>
			)}
		</div>
	);
}
