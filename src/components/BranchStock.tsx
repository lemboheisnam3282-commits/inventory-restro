import { useState } from 'react';
import { STOCK_ITEMS, BRANCHES, CATEGORIES, type User, type Screen } from '../data';
import { PageHeader, PageContent, StockBadge, SearchBar, StockProgressBar } from './shared';

interface Props {
  currentUser: User;
  navigateTo: (s: Screen) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export function BranchStock({ currentUser, showToast }: Props) {
  const branches = BRANCHES.filter(b => b.type === 'branch');
  const defaultBranch = currentUser.branch
    ? (branches.find(b => b.name.includes(currentUser.branch?.split(' – ')[0] || ''))?.id || branches[0]?.id)
    : branches[0]?.id;

  const [selectedBranch, setSelectedBranch] = useState(defaultBranch || 'b1');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const branchItems = STOCK_ITEMS.filter(i => i.location === selectedBranch);
  const selectedBranchData = branches.find(b => b.id === selectedBranch);

  const filtered = branchItems.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.batch.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'all' || item.category === category;
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchSearch && matchCat && matchStatus;
  });

  const counts = {
    ok: branchItems.filter(i => i.status === 'ok').length,
    low: branchItems.filter(i => i.status === 'low').length,
    critical: branchItems.filter(i => i.status === 'critical').length,
  };

  return (
    <div>
      <PageHeader
        title="Branch Stock"
        subtitle="Live inventory at each restaurant branch"
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>}
      >
        <button className="btn-primary" onClick={() => showToast('Stock request form opened', 'info')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Request Stock
        </button>
      </PageHeader>

      <PageContent>
        {/* Branch tabs */}
        <div style={{
          display:'flex', gap:'0.5rem', marginBottom:'1rem',
          overflowX:'auto', paddingBottom:'0.25rem',
          flexWrap:'nowrap',
        }}>
          {branches.map(branch => {
            const bItems = STOCK_ITEMS.filter(i => i.location === branch.id);
            const hasCritical = bItems.some(i => i.status === 'critical');
            const hasLow = bItems.some(i => i.status === 'low');
            const isActive = selectedBranch === branch.id;
            return (
              <button
                key={branch.id}
                onClick={() => setSelectedBranch(branch.id)}
                style={{
                  display:'flex', alignItems:'center', gap:'0.5rem',
                  padding:'0.625rem 1rem',
                  borderRadius:9,
                  background: isActive ? 'rgba(59,130,246,0.12)' : 'var(--color-bg-elevated)',
                  border: `1px solid ${isActive ? 'rgba(59,130,246,0.3)' : 'var(--color-border)'}`,
                  color: isActive ? '#60a5fa' : '#8892a4',
                  fontWeight: isActive ? 700 : 500,
                  fontSize:'0.85rem',
                  cursor:'pointer',
                  whiteSpace:'nowrap',
                  transition:'all 0.15s',
                  fontFamily:'inherit',
                  flexShrink:0,
                }}
              >
                {branch.name.split(' – ')[0]}
                {hasCritical && (
                  <span style={{ width:6, height:6, borderRadius:'50%', background:'#ef4444', display:'inline-block' }} />
                )}
                {!hasCritical && hasLow && (
                  <span style={{ width:6, height:6, borderRadius:'50%', background:'#f59e0b', display:'inline-block' }} />
                )}
              </button>
            );
          })}
        </div>

        {/* Branch info */}
        {selectedBranchData && (
          <div style={{
            display:'flex', alignItems:'center', justifyContent:'space-between',
            padding:'0.875rem 1rem',
            background:'var(--color-bg-card)',
            border:'1px solid var(--color-border)',
            borderRadius:10, marginBottom:'1rem',
            flexWrap:'wrap', gap:'0.5rem',
          }}>
            <div>
              <div style={{ fontWeight:700, color:'#e8eaf0', fontSize:'0.9rem' }}>{selectedBranchData.name}</div>
              <div style={{ color:'#8892a4', fontSize:'0.78rem' }}>
                📍 {selectedBranchData.location} · Manager: {selectedBranchData.manager}
              </div>
            </div>
            <div style={{ display:'flex', gap:'0.5rem' }}>
              <Chip label={`${counts.ok} OK`} color="#10b981" />
              {counts.low > 0 && <Chip label={`${counts.low} Low`} color="#f59e0b" />}
              {counts.critical > 0 && <Chip label={`${counts.critical} Critical`} color="#ef4444" />}
              <Chip label={`${branchItems.length} Total Items`} color="#3b82f6" />
            </div>
          </div>
        )}

        {/* Filters */}
        <div style={{ display:'flex', gap:'0.625rem', marginBottom:'0.875rem', flexWrap:'wrap' }}>
          <SearchBar value={search} onChange={setSearch} />
          <select className="select-field" style={{ width:'auto' }} value={category} onChange={e => setCategory(e.target.value)}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="select-field" style={{ width:'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="ok">In Stock</option>
            <option value="low">Low</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        {/* Items */}
        {filtered.length === 0 ? (
          <div className="card" style={{ padding:'3rem', textAlign:'center' }}>
            <div style={{ color:'#4a5568', fontSize:'0.9rem' }}>No items found for this branch.</div>
            <button className="btn-primary" style={{ marginTop:'1rem' }} onClick={() => showToast('Opening stock request form…', 'info')}>
              Request Stock from Warehouse
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Batch</th>
                  <th>Qty</th>
                  <th>Unit</th>
                  <th>Level</th>
                  <th>Status</th>
                  <th>Expiry</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => {
                  const expDiff = (new Date(item.expiry).getTime() - Date.now()) / 86400000;
                  const isExpiringSoon = expDiff >= 0 && expDiff <= 3;
                  return (
                    <tr key={item.id}>
                      <td><div style={{ fontWeight:600, color:'#e8eaf0' }}>{item.name}</div></td>
                      <td><span style={{ color:'#8892a4', fontSize:'0.8rem' }}>{item.category}</span></td>
                      <td><code style={{ fontSize:'0.75rem', color:'#60a5fa', background:'rgba(59,130,246,0.1)', padding:'0.1rem 0.35rem', borderRadius:4 }}>{item.batch}</code></td>
                      <td>
                        <span style={{ fontWeight:700, fontSize:'1rem', color: item.status === 'critical' ? '#f87171' : item.status === 'low' ? '#fbbf24' : '#e8eaf0' }}>
                          {item.quantity}
                        </span>
                      </td>
                      <td style={{ color:'#8892a4' }}>{item.unit}</td>
                      <td><StockProgressBar qty={item.quantity} minQty={item.minQty} maxQty={item.maxQty} /></td>
                      <td><StockBadge status={item.status} qty={item.quantity} minQty={item.minQty} /></td>
                      <td>
                        <span style={{ color: isExpiringSoon ? '#fbbf24' : '#8892a4', fontSize:'0.8rem', fontWeight: isExpiringSoon ? 700 : 400 }}>
                          {isExpiringSoon && '⚠ '}{item.expiry}
                        </span>
                      </td>
                      <td>
                        <div style={{ display:'flex', gap:4 }}>
                          <button className="btn-secondary" style={{ padding:'0.25rem 0.5rem', fontSize:'0.72rem' }}
                            onClick={() => showToast(`Requesting more ${item.name}…`, 'info')}>
                            Request
                          </button>
                          <button className="btn-danger" style={{ padding:'0.25rem 0.5rem', fontSize:'0.72rem' }}
                            onClick={() => showToast(`Log wastage for ${item.name}`, 'warning')}>
                            Wastage
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </PageContent>
    </div>
  );
}

function Chip({ label, color }: { label: string; color: string }) {
  return (
    <span style={{
      display:'inline-flex', alignItems:'center',
      padding:'0.2rem 0.6rem', borderRadius:999,
      background:`${color}14`, color,
      border:`1px solid ${color}25`,
      fontSize:'0.72rem', fontWeight:700,
    }}>
      {label}
    </span>
  );
}
