import { useState } from 'react';
import { BRANCHES, type User, type Screen } from '../data';
import { PageHeader, PageContent } from './shared';

interface Props {
  currentUser: User;
  navigateTo: (s: Screen) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

interface RequestItem {
  name: string;
  qty: string;
  unit: string;
}

interface StockReq {
  id: string;
  from: string;
  to: string;
  items: string;
  status: 'pending' | 'approved' | 'delivered' | 'rejected';
  date: string;
  urgency: 'urgent' | 'normal' | 'planned';
  requestedBy: string;
  notes: string;
}

const INITIAL_REQUESTS: StockReq[] = [
  { id: 'REQ-001', from: 'Branch 2 – Airport Road', to: 'Main Warehouse', items: 'Chicken Breast 10kg, Tomatoes 15kg', status: 'pending', date: '2026-06-03 09:45', urgency: 'urgent', requestedBy: 'Ravi Thakur', notes: 'Kitchen running low before lunch service' },
  { id: 'REQ-002', from: 'Branch 3 – Keishampat', to: 'Main Warehouse', items: 'Basmati Rice 30kg, Onions 20kg', status: 'approved', date: '2026-06-03 07:00', urgency: 'normal', requestedBy: 'Vikram Das', notes: '' },
  { id: 'REQ-003', from: 'Branch 4 – Porompat', to: 'Main Warehouse', items: 'Refined Oil 10L, Ghee 2kg', status: 'delivered', date: '2026-06-02 15:00', urgency: 'normal', requestedBy: 'Anand Meitei', notes: '' },
  { id: 'REQ-004', from: 'Branch 1 – City Centre', to: 'Main Warehouse', items: 'Fresh Milk 20L, Butter 3kg', status: 'rejected', date: '2026-06-02 11:00', urgency: 'planned', requestedBy: 'Meera Devi', notes: 'Weekly restocking' },
];

const URGENCY: Record<string, { label: string; color: string }> = {
  urgent: { label: 'URGENT', color: '#ef4444' },
  normal: { label: 'NORMAL', color: '#3b82f6' },
  planned: { label: 'PLANNED', color: '#10b981' },
};

const STATUS: Record<string, { label: string; color: string }> = {
  pending: { label: 'PENDING', color: '#f59e0b' },
  approved: { label: 'APPROVED', color: '#3b82f6' },
  delivered: { label: 'DELIVERED', color: '#10b981' },
  rejected: { label: 'REJECTED', color: '#ef4444' },
};

export function StockRequest({ currentUser, showToast }: Props) {
  const [requests, setRequests] = useState<StockReq[]>(INITIAL_REQUESTS);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Form state
  const [requestTo, setRequestTo] = useState('Main Warehouse');
  const [urgency, setUrgency] = useState<'urgent' | 'normal' | 'planned'>('normal');
  const [items, setItems] = useState<RequestItem[]>([{ name: '', qty: '', unit: 'kg' }]);
  const [notes, setNotes] = useState('');
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const addItem = () => setItems(prev => [...prev, { name: '', qty: '', unit: 'kg' }]);
  const removeItem = (idx: number) => setItems(prev => prev.filter((_, i) => i !== idx));
  const updateItem = (idx: number, field: keyof RequestItem, val: string) =>
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, [field]: val } : it));

  const handleSubmit = () => {
    if (items.every(i => !i.name)) { showToast('Add at least one item', 'error'); return; }
    const valid = items.filter(i => i.name).every(i => i.qty);
    if (!valid) { showToast('Enter quantity for each item', 'error'); return; }

    const newReq: StockReq = {
      id: `REQ-${String(requests.length + 1).padStart(3, '0')}`,
      from: currentUser.branch || 'Main Warehouse',
      to: requestTo,
      items: items.filter(i => i.name).map(i => `${i.name} ${i.qty}${i.unit}`).join(', '),
      status: 'pending',
      date: new Date().toLocaleString('en-IN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }),
      urgency,
      requestedBy: currentUser.name,
      notes,
    };
    setRequests(prev => [newReq, ...prev]);
    showToast(`Request ${newReq.id} submitted to ${requestTo}`, 'success');
    setShowModal(false);
    setItems([{ name: '', qty: '', unit: 'kg' }]);
    setNotes('');
    setUrgency('normal');
  };

  const handleApprove = (id: string) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'approved' } : r));
    showToast(`${id} approved — transfer scheduled`, 'success');
  };

  const handleReject = () => {
    if (!rejectReason) { showToast('Enter a rejection reason', 'error'); return; }
    setRequests(prev => prev.map(r => r.id === rejectId ? { ...r, status: 'rejected', notes: `Rejected: ${rejectReason}` } : r));
    showToast(`${rejectId} rejected`, 'warning');
    setRejectId(null);
    setRejectReason('');
  };

  const handleMarkDelivered = (id: string) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'delivered' } : r));
    showToast(`${id} marked as delivered ✓`, 'success');
  };

  const filtered = requests.filter(r => filterStatus === 'all' || r.status === filterStatus);
  const pendingCount = requests.filter(r => r.status === 'pending').length;

  return (
    <div>
      <PageHeader
        title="Stock Requests"
        subtitle="Request stock from main warehouse or between branches"
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>}
        badge={pendingCount > 0 ? { label: `${pendingCount} PENDING`, color: '#f59e0b' } : undefined}
      >
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Request
        </button>
      </PageHeader>

      <PageContent>
        {currentUser.branch && (
          <div style={{ padding: '0.75rem 1rem', marginBottom: '1rem', background: 'rgba(59,130,246,0.07)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 10, fontSize: '0.82rem', color: '#8892a4' }}>
            📍 Raising requests on behalf of <strong style={{ color: '#60a5fa' }}>{currentUser.branch}</strong>
          </div>
        )}

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: '0.375rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          {['all', 'pending', 'approved', 'delivered', 'rejected'].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              style={{
                padding: '0.375rem 0.875rem', borderRadius: 8, fontSize: '0.8rem', fontWeight: 600,
                cursor: 'pointer', fontFamily: 'inherit', border: `1px solid ${filterStatus === s ? (STATUS[s]?.color || '#3b82f6') + '40' : 'var(--color-border)'}`,
                background: filterStatus === s ? (STATUS[s]?.color || '#3b82f6') + '15' : 'var(--color-bg-elevated)',
                color: filterStatus === s ? (STATUS[s]?.color || '#60a5fa') : '#8892a4',
              }}
            >
              {s === 'all' ? `All (${requests.length})` : `${STATUS[s]?.label} (${requests.filter(r => r.status === s).length})`}
            </button>
          ))}
        </div>

        {/* Request cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filtered.map(req => {
            const urg = URGENCY[req.urgency];
            const st = STATUS[req.status];
            return (
              <div key={req.id} style={{
                padding: '1rem',
                background: 'var(--color-bg-card)',
                border: `1px solid ${req.status === 'pending' ? 'rgba(245,158,11,0.2)' : 'var(--color-border)'}`,
                borderRadius: 12,
                borderLeft: `3px solid ${st.color}`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.625rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <code style={{ fontSize: '0.78rem', color: '#60a5fa', background: 'rgba(59,130,246,0.1)', padding: '0.15rem 0.4rem', borderRadius: 4 }}>{req.id}</code>
                    <span style={{ padding: '0.15rem 0.5rem', borderRadius: 999, background: `${urg.color}18`, color: urg.color, fontSize: '0.68rem', fontWeight: 700 }}>{urg.label}</span>
                    <span style={{ padding: '0.15rem 0.5rem', borderRadius: 999, background: `${st.color}18`, color: st.color, fontSize: '0.68rem', fontWeight: 700 }}>{st.label}</span>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#4a5568', flexShrink: 0 }}>{req.date}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 600, color: '#e8eaf0', fontSize: '0.85rem' }}>{req.from}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4a5568" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  <span style={{ fontWeight: 600, color: '#8892a4', fontSize: '0.85rem' }}>{req.to}</span>
                </div>

                <div style={{ fontSize: '0.82rem', color: '#8892a4', marginBottom: req.notes ? '0.375rem' : '0.625rem' }}>
                  <span style={{ color: '#4a5568', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Items: </span>
                  {req.items}
                </div>

                {req.notes && (
                  <div style={{ fontSize: '0.78rem', color: '#4a5568', marginBottom: '0.625rem', fontStyle: 'italic' }}>
                    📝 {req.notes}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: '#4a5568' }}>By: {req.requestedBy}</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {req.status === 'pending' && (
                      <>
                        <button className="btn-success" style={{ padding: '0.25rem 0.7rem', fontSize: '0.75rem' }} onClick={() => handleApprove(req.id)}>
                          ✓ Approve
                        </button>
                        <button className="btn-danger" style={{ padding: '0.25rem 0.7rem', fontSize: '0.75rem' }} onClick={() => { setRejectId(req.id); setRejectReason(''); }}>
                          ✕ Reject
                        </button>
                      </>
                    )}
                    {req.status === 'approved' && (
                      <button className="btn-primary" style={{ padding: '0.25rem 0.7rem', fontSize: '0.75rem' }} onClick={() => handleMarkDelivered(req.id)}>
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#4a5568' }}>No requests found</div>
          )}
        </div>
      </PageContent>

      {/* ── New Request Modal ──────────────────────────────────────── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" style={{ maxWidth: 600, maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h2 style={{ fontWeight: 800, fontSize: '1.05rem', color: '#e8eaf0' }}>New Stock Request</h2>
                <p style={{ fontSize: '0.78rem', color: '#8892a4', marginTop: 2 }}>Request will go to Operations Manager for approval</p>
              </div>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#8892a4', cursor: 'pointer' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem', marginBottom: '0.875rem' }}>
              <div>
                <label className="label">Request To</label>
                <select className="select-field" value={requestTo} onChange={e => setRequestTo(e.target.value)} style={{ width: '100%' }}>
                  <option>Main Warehouse</option>
                  {BRANCHES.filter(b => b.type === 'branch').map(b => <option key={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Urgency</label>
                <div style={{ display: 'flex', gap: '0.375rem', marginTop: 2 }}>
                  {(['urgent', 'normal', 'planned'] as const).map(u => (
                    <button
                      key={u}
                      onClick={() => setUrgency(u)}
                      style={{
                        flex: 1, padding: '0.45rem', borderRadius: 7, cursor: 'pointer', fontFamily: 'inherit',
                        fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize',
                        background: urgency === u ? `${URGENCY[u].color}20` : 'var(--color-bg-elevated)',
                        border: `1px solid ${urgency === u ? URGENCY[u].color + '50' : 'var(--color-border)'}`,
                        color: urgency === u ? URGENCY[u].color : '#8892a4',
                      }}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '0.875rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label className="label" style={{ marginBottom: 0 }}>Items Requested</label>
                <button onClick={addItem} style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700, fontFamily: 'inherit' }}>
                  + Add Item
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {items.map((item, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 80px auto', gap: '0.5rem', alignItems: 'center' }}>
                    <input className="input-field" placeholder="Item name (e.g. Chicken Breast)" value={item.name} onChange={e => updateItem(idx, 'name', e.target.value)} />
                    <input className="input-field" type="number" min="0" placeholder="Qty" value={item.qty} onChange={e => updateItem(idx, 'qty', e.target.value)} />
                    <select className="select-field" value={item.unit} onChange={e => updateItem(idx, 'unit', e.target.value)}>
                      <option>kg</option><option>litre</option><option>dozen</option><option>case</option><option>unit</option>
                    </select>
                    {items.length > 1 ? (
                      <button onClick={() => removeItem(idx)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    ) : <div />}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label className="label">Reason / Notes</label>
              <textarea className="input-field" style={{ resize: 'vertical', minHeight: 60 }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Why do you need this stock? (optional)" />
            </div>

            <div style={{ display: 'flex', gap: '0.625rem', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleSubmit}>Submit Request</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Reject Modal ──────────────────────────────────────────── */}
      {rejectId && (
        <div className="modal-overlay" onClick={() => setRejectId(null)}>
          <div className="modal-box" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontWeight: 800, fontSize: '1rem', color: '#e8eaf0', marginBottom: '0.875rem' }}>Reject Request {rejectId}</h2>
            <div style={{ marginBottom: '1rem' }}>
              <label className="label">Reason for Rejection</label>
              <textarea className="input-field" style={{ resize: 'vertical', minHeight: 72 }} value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Explain why this request cannot be fulfilled…" />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setRejectId(null)}>Cancel</button>
              <button className="btn-danger" onClick={handleReject}>Confirm Rejection</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
