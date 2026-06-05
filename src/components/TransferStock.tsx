import { useState } from 'react';
import { TRANSFERS, type User, type Screen, type Transfer } from '../data';
import { PageHeader, PageContent, TransferStatusBadge, SearchBar } from './shared';

interface Props {
  currentUser: User;
  navigateTo: (s: Screen) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export function TransferStock({ currentUser, showToast }: Props) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showNewModal, setShowNewModal] = useState(false);
  const [approveId, setApproveId] = useState<string | null>(null);

  const canApprove = ['owner','operations_manager','inventory_manager'].includes(currentUser.role);

  const filtered = TRANSFERS.filter(t => {
    const matchSearch = t.id.toLowerCase().includes(search.toLowerCase()) ||
      t.from.toLowerCase().includes(search.toLowerCase()) ||
      t.to.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchType = typeFilter === 'all' || t.type === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const counts = {
    pending: TRANSFERS.filter(t => t.status === 'pending').length,
    approved: TRANSFERS.filter(t => t.status === 'approved').length,
    in_transit: TRANSFERS.filter(t => t.status === 'in_transit').length,
    delivered: TRANSFERS.filter(t => t.status === 'delivered').length,
    rejected: TRANSFERS.filter(t => t.status === 'rejected').length,
  };

  const handleApprove = (id: string) => {
    showToast(`Transfer ${id} approved successfully`, 'success');
    setApproveId(null);
  };

  const handleReject = (id: string) => {
    showToast(`Transfer ${id} rejected`, 'warning');
    setApproveId(null);
  };

  return (
    <div>
      <PageHeader
        title="Stock Transfers"
        subtitle="Manage stock movements between warehouse and branches"
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>}
      >
        <button className="btn-primary" onClick={() => setShowNewModal(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Transfer
        </button>
      </PageHeader>

      <PageContent>
        {/* Status pills */}
        <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1rem', flexWrap:'wrap' }}>
          {[
            { k:'pending', label:`${counts.pending} Pending`, color:'#f59e0b' },
            { k:'approved', label:`${counts.approved} Approved`, color:'#3b82f6' },
            { k:'in_transit', label:`${counts.in_transit} In Transit`, color:'#06b6d4' },
            { k:'delivered', label:`${counts.delivered} Delivered`, color:'#10b981' },
            { k:'rejected', label:`${counts.rejected} Rejected`, color:'#ef4444' },
          ].map(s => (
            <button
              key={s.k}
              onClick={() => setStatusFilter(statusFilter === s.k ? 'all' : s.k)}
              style={{
                padding:'0.375rem 0.875rem', borderRadius:999,
                background: statusFilter === s.k ? `${s.color}20` : 'var(--color-bg-elevated)',
                border:`1px solid ${statusFilter === s.k ? s.color + '40' : 'var(--color-border)'}`,
                color: statusFilter === s.k ? s.color : '#8892a4',
                fontSize:'0.78rem', fontWeight:600,
                cursor:'pointer', fontFamily:'inherit', transition:'all 0.15s',
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display:'flex', gap:'0.625rem', marginBottom:'0.875rem', flexWrap:'wrap' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search by ID, location…" />
          <select className="select-field" style={{ width:'auto' }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="all">All Types</option>
            <option value="warehouse_to_branch">Warehouse → Branch</option>
            <option value="branch_to_branch">Branch → Branch</option>
            <option value="branch_request">Branch Return</option>
          </select>
        </div>

        {/* Table */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Transfer ID</th>
                <th>Type</th>
                <th>From</th>
                <th>To</th>
                <th>Items</th>
                <th>Status</th>
                <th>Requested By</th>
                <th>Approved By</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(tr => (
                <tr key={tr.id}>
                  <td>
                    <code style={{ fontSize:'0.78rem', color:'#60a5fa', background:'rgba(59,130,246,0.1)', padding:'0.15rem 0.4rem', borderRadius:4 }}>
                      {tr.id}
                    </code>
                  </td>
                  <td>
                    <span style={{ fontSize:'0.75rem', color:'#8892a4' }}>
                      {tr.type === 'warehouse_to_branch' ? '🏭→🍽' : tr.type === 'branch_to_branch' ? '🍽→🍽' : '🍽→🏭'}
                    </span>
                  </td>
                  <td style={{ color:'#8892a4', fontSize:'0.82rem', maxWidth:140, overflow:'hidden', textOverflow:'ellipsis' }}>{tr.from}</td>
                  <td style={{ color:'#8892a4', fontSize:'0.82rem', maxWidth:140, overflow:'hidden', textOverflow:'ellipsis' }}>{tr.to}</td>
                  <td>
                    <div style={{ maxWidth:200 }}>
                      {tr.items.map((item, i) => (
                        <div key={i} style={{ fontSize:'0.78rem', color:'#8892a4' }}>
                          {item.name} <span style={{ color:'#e8eaf0', fontWeight:600 }}>×{item.qty}{item.unit}</span>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td><TransferStatusBadge status={tr.status} /></td>
                  <td style={{ fontSize:'0.8rem', color:'#8892a4' }}>{tr.requestedBy}</td>
                  <td style={{ fontSize:'0.8rem', color:'#8892a4' }}>{tr.approvedBy || '—'}</td>
                  <td style={{ fontSize:'0.78rem', color:'#4a5568' }}>{tr.date}</td>
                  <td>
                    {canApprove && tr.status === 'pending' ? (
                      <div style={{ display:'flex', gap:4 }}>
                        <button className="btn-success" style={{ padding:'0.25rem 0.5rem', fontSize:'0.72rem' }}
                          onClick={() => handleApprove(tr.id)}>
                          Approve
                        </button>
                        <button className="btn-danger" style={{ padding:'0.25rem 0.5rem', fontSize:'0.72rem' }}
                          onClick={() => handleReject(tr.id)}>
                          Reject
                        </button>
                      </div>
                    ) : tr.status === 'approved' ? (
                      <button className="btn-primary" style={{ padding:'0.25rem 0.5rem', fontSize:'0.72rem' }}
                        onClick={() => showToast(`${tr.id} marked as delivered`, 'success')}>
                        Mark Delivered
                      </button>
                    ) : (
                      <button className="btn-secondary" style={{ padding:'0.25rem 0.5rem', fontSize:'0.72rem' }}
                        onClick={() => showToast(`Viewing ${tr.id}`, 'info')}>
                        View
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ textAlign:'center', color:'#4a5568', padding:'2rem' }}>No transfers found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Approval flow note */}
        <div style={{
          marginTop:'1rem', padding:'0.875rem 1rem',
          background:'rgba(59,130,246,0.06)', border:'1px solid rgba(59,130,246,0.15)',
          borderRadius:10, fontSize:'0.8rem', color:'#8892a4',
        }}>
          <strong style={{ color:'#60a5fa' }}>Approval Flow:</strong> All transfers require approval from Inventory Manager or Operations Manager before dispatch.
          Branch-to-branch transfers also need Operations Manager sign-off.
        </div>
      </PageContent>

      {/* New Transfer Modal */}
      {showNewModal && (
        <NewTransferModal
          onClose={() => setShowNewModal(false)}
          onSubmit={(msg) => { showToast(msg, 'success'); setShowNewModal(false); }}
        />
      )}
    </div>
  );
}

function NewTransferModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (msg: string) => void }) {
  const [from, setFrom] = useState('Main Warehouse');
  const [to, setTo] = useState('');
  const [item, setItem] = useState('');
  const [qty, setQty] = useState('');
  const [notes, setNotes] = useState('');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
          <h2 style={{ fontWeight:800, fontSize:'1.05rem', color:'#e8eaf0' }}>New Stock Transfer</h2>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'#8892a4', cursor:'pointer' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.875rem' }}>
            <div>
              <label className="label">From</label>
              <select className="select-field" value={from} onChange={e => setFrom(e.target.value)} style={{ width:'100%' }}>
                <option>Main Warehouse</option>
                <option>Branch 1 – City Centre</option>
                <option>Branch 2 – Airport Road</option>
                <option>Branch 3 – Keishampat</option>
                <option>Branch 4 – Porompat</option>
              </select>
            </div>
            <div>
              <label className="label">To</label>
              <select className="select-field" value={to} onChange={e => setTo(e.target.value)} style={{ width:'100%' }}>
                <option value="">Select destination…</option>
                <option>Branch 1 – City Centre</option>
                <option>Branch 2 – Airport Road</option>
                <option>Branch 3 – Keishampat</option>
                <option>Branch 4 – Porompat</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Item</label>
            <select className="select-field" value={item} onChange={e => setItem(e.target.value)} style={{ width:'100%' }}>
              <option value="">Select item…</option>
              <option>Chicken Breast</option>
              <option>Mutton Leg</option>
              <option>Basmati Rice</option>
              <option>Tomatoes</option>
              <option>Onions</option>
              <option>Refined Oil</option>
              <option>Fresh Milk</option>
            </select>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.875rem' }}>
            <div>
              <label className="label">Quantity</label>
              <input className="input-field" type="number" min="1" value={qty} onChange={e => setQty(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className="label">Unit</label>
              <select className="select-field" style={{ width:'100%' }}>
                <option>kg</option>
                <option>litre</option>
                <option>dozen</option>
                <option>case</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Notes (optional)</label>
            <textarea
              className="input-field"
              style={{ resize:'vertical', minHeight:70 }}
              placeholder="Add transfer notes or reason…"
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          <div style={{ background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.2)', borderRadius:8, padding:'0.625rem 0.875rem', fontSize:'0.78rem', color:'#fbbf24' }}>
            ⚠ This transfer will be submitted for manager approval before dispatch.
          </div>

          <div style={{ display:'flex', gap:'0.625rem', justifyContent:'flex-end' }}>
            <button className="btn-secondary" onClick={onClose}>Cancel</button>
            <button
              className="btn-primary"
              onClick={() => {
                if (!to || !item || !qty) { return; }
                onSubmit(`Transfer request submitted: ${qty} ${item} → ${to}`);
              }}
            >
              Submit Transfer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
