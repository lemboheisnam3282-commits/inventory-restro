import { useState } from 'react';
import { WASTAGE_ENTRIES, BRANCHES, type User, type Screen } from '../data';
import { PageHeader, PageContent, SearchBar } from './shared';

interface Props {
  currentUser: User;
  navigateTo: (s: Screen) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

const REASON_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  spoilage: { label: 'Spoilage', color: '#f97316', icon: '🍂' },
  damage: { label: 'Damage', color: '#ef4444', icon: '💥' },
  wastage: { label: 'Wastage', color: '#f59e0b', icon: '🗑' },
  adjustment: { label: 'Adjustment', color: '#8b5cf6', icon: '⚖' },
  expired: { label: 'Expired', color: '#dc2626', icon: '❌' },
};

export function WastageTracker({ currentUser, showToast }: Props) {
  const [search, setSearch] = useState('');
  const [reasonFilter, setReasonFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);

  // New entry form state
  const [newItem, setNewItem] = useState('');
  const [newQty, setNewQty] = useState('');
  const [newUnit, setNewUnit] = useState('kg');
  const [newReason, setNewReason] = useState<string>('spoilage');
  const [newBranch, setNewBranch] = useState(currentUser.branch || 'Main Warehouse');
  const [newNotes, setNewNotes] = useState('');
  const [newCost, setNewCost] = useState('');

  const filtered = WASTAGE_ENTRIES.filter(w => {
    const matchSearch = w.itemName.toLowerCase().includes(search.toLowerCase());
    const matchReason = reasonFilter === 'all' || w.reason === reasonFilter;
    return matchSearch && matchReason;
  });

  const totalCost = WASTAGE_ENTRIES.reduce((s, w) => s + w.cost, 0);
  const byCause = Object.entries(REASON_CONFIG).map(([key, cfg]) => ({
    key, ...cfg,
    count: WASTAGE_ENTRIES.filter(w => w.reason === key).length,
    cost: WASTAGE_ENTRIES.filter(w => w.reason === key).reduce((s, w) => s + w.cost, 0),
  })).filter(r => r.count > 0);

  const handleLog = () => {
    if (!newItem || !newQty || !newCost) {
      showToast('Please fill item name, quantity and cost', 'error');
      return;
    }
    showToast(`Wastage logged: ${newQty}${newUnit} ${newItem} — ₹${newCost}`, 'success');
    setShowModal(false);
    setNewItem(''); setNewQty(''); setNewCost(''); setNewNotes('');
  };

  return (
    <div>
      <PageHeader
        title="Wastage Log"
        subtitle="Track spoilage, damage, expired items and stock adjustments"
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>}
      >
        <button className="btn-danger" onClick={() => setShowModal(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Log Wastage
        </button>
      </PageHeader>

      <PageContent>
        {/* Summary */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr repeat(auto-fill, minmax(140px, 1fr))', gap:'0.75rem', marginBottom:'1rem' }}>
          <div style={{
            padding:'1rem 1.25rem',
            background:'rgba(239,68,68,0.07)', border:'1px solid rgba(239,68,68,0.2)',
            borderRadius:10,
          }}>
            <div style={{ fontWeight:800, fontSize:'1.6rem', color:'#f87171', marginBottom:2 }}>
              ₹{totalCost.toLocaleString()}
            </div>
            <div style={{ fontSize:'0.78rem', color:'#8892a4' }}>Total Wastage Value (period)</div>
            <div style={{ fontSize:'0.72rem', color:'#4a5568', marginTop:2 }}>{WASTAGE_ENTRIES.length} entries</div>
          </div>
          {byCause.map(c => (
            <button key={c.key} onClick={() => setReasonFilter(reasonFilter === c.key ? 'all' : c.key)}
              style={{
                padding:'0.875rem', borderRadius:10, textAlign:'left', cursor:'pointer', fontFamily:'inherit',
                background: reasonFilter === c.key ? `${c.color}18` : 'var(--color-bg-card)',
                border:`1px solid ${reasonFilter === c.key ? c.color + '40' : 'var(--color-border)'}`,
                transition:'all 0.15s',
              }}
            >
              <div style={{ fontWeight:800, fontSize:'1.1rem', color:c.color, marginBottom:2 }}>{c.count}</div>
              <div style={{ fontSize:'0.72rem', color:'#8892a4', marginBottom:1 }}>{c.icon} {c.label}</div>
              <div style={{ fontSize:'0.7rem', color:'#4a5568' }}>₹{c.cost.toLocaleString()}</div>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display:'flex', gap:'0.625rem', marginBottom:'0.875rem', flexWrap:'wrap' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search items…" />
          <select className="select-field" style={{ width:'auto' }} value={reasonFilter} onChange={e => setReasonFilter(e.target.value)}>
            <option value="all">All Reasons</option>
            {Object.entries(REASON_CONFIG).map(([k, v]) => (
              <option key={k} value={k}>{v.icon} {v.label}</option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Item</th>
                <th>Quantity</th>
                <th>Reason</th>
                <th>Branch</th>
                <th>Cost</th>
                <th>Recorded By</th>
                <th>Date</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(w => {
                const cfg = REASON_CONFIG[w.reason];
                return (
                  <tr key={w.id}>
                    <td><code style={{ fontSize:'0.75rem', color:'#60a5fa', background:'rgba(59,130,246,0.1)', padding:'0.1rem 0.35rem', borderRadius:4 }}>{w.id}</code></td>
                    <td><span style={{ fontWeight:600, color:'#e8eaf0' }}>{w.itemName}</span></td>
                    <td><span style={{ fontWeight:700, color:'#f87171' }}>{w.qty}</span> <span style={{ color:'#8892a4', fontSize:'0.8rem' }}>{w.unit}</span></td>
                    <td>
                      <span style={{
                        padding:'0.2rem 0.55rem', borderRadius:999, fontSize:'0.72rem', fontWeight:700,
                        background:`${cfg.color}15`, color:cfg.color,
                      }}>
                        {cfg.icon} {cfg.label}
                      </span>
                    </td>
                    <td style={{ color:'#8892a4', fontSize:'0.8rem' }}>{w.branch}</td>
                    <td><span style={{ fontWeight:700, color:'#f87171' }}>₹{w.cost}</span></td>
                    <td style={{ color:'#8892a4', fontSize:'0.8rem' }}>{w.recordedBy}</td>
                    <td style={{ color:'#4a5568', fontSize:'0.78rem' }}>{w.date}</td>
                    <td style={{ color:'#8892a4', fontSize:'0.78rem', maxWidth:180, overflow:'hidden', textOverflow:'ellipsis' }}>{w.notes || '—'}</td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign:'center', color:'#4a5568', padding:'2rem' }}>No wastage entries found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </PageContent>

      {/* Log Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
              <h2 style={{ fontWeight:800, fontSize:'1.05rem', color:'#e8eaf0' }}>Log Wastage / Adjustment</h2>
              <button onClick={() => setShowModal(false)} style={{ background:'none', border:'none', color:'#8892a4', cursor:'pointer' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:'0.875rem' }}>
              <div>
                <label className="label">Item Name</label>
                <input className="input-field" placeholder="e.g., Tomatoes" value={newItem} onChange={e => setNewItem(e.target.value)} />
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.875rem' }}>
                <div>
                  <label className="label">Quantity</label>
                  <input className="input-field" type="number" min="0" step="0.1" value={newQty} onChange={e => setNewQty(e.target.value)} placeholder="0" />
                </div>
                <div>
                  <label className="label">Unit</label>
                  <select className="select-field" value={newUnit} onChange={e => setNewUnit(e.target.value)} style={{ width:'100%' }}>
                    <option>kg</option>
                    <option>litre</option>
                    <option>dozen</option>
                    <option>case</option>
                    <option>unit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Reason</label>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'0.5rem' }}>
                  {Object.entries(REASON_CONFIG).map(([k, cfg]) => (
                    <button
                      key={k}
                      onClick={() => setNewReason(k)}
                      style={{
                        padding:'0.5rem', borderRadius:8,
                        background: newReason === k ? `${cfg.color}20` : 'var(--color-bg-elevated)',
                        border:`1px solid ${newReason === k ? cfg.color + '50' : 'var(--color-border)'}`,
                        color: newReason === k ? cfg.color : '#8892a4',
                        fontWeight: newReason === k ? 700 : 500,
                        fontSize:'0.78rem', cursor:'pointer', fontFamily:'inherit',
                      }}
                    >
                      {cfg.icon} {cfg.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.875rem' }}>
                <div>
                  <label className="label">Branch / Location</label>
                  <select className="select-field" value={newBranch} onChange={e => setNewBranch(e.target.value)} style={{ width:'100%' }}>
                    <option>Main Warehouse</option>
                    {BRANCHES.filter(b => b.type === 'branch').map(b => (
                      <option key={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Estimated Cost (₹)</label>
                  <input className="input-field" type="number" min="0" value={newCost} onChange={e => setNewCost(e.target.value)} placeholder="0" />
                </div>
              </div>

              <div>
                <label className="label">Notes</label>
                <textarea className="input-field" style={{ resize:'vertical', minHeight:60 }} value={newNotes} onChange={e => setNewNotes(e.target.value)} placeholder="Describe what happened…" />
              </div>

              <div style={{ display:'flex', gap:'0.625rem', justifyContent:'flex-end' }}>
                <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn-danger" onClick={handleLog}>Log Wastage</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
