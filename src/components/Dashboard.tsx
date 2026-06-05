import React from 'react';
import { STOCK_ITEMS, TRANSFERS, BRANCHES, WASTAGE_ENTRIES, PURCHASE_SUGGESTIONS, type User, type Screen } from '../data';
import { PageHeader, PageContent, TransferStatusBadge } from './shared';

interface Props {
  currentUser: User;
  navigateTo: (s: Screen) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export function Dashboard({ currentUser, navigateTo }: Props) {
  const totalItems = STOCK_ITEMS.length;
  const criticalItems = STOCK_ITEMS.filter(i => i.status === 'critical').length;
  const lowItems = STOCK_ITEMS.filter(i => i.status === 'low').length;
  const pendingTransfers = TRANSFERS.filter(t => t.status === 'pending').length;
  const totalWastageValue = WASTAGE_ENTRIES.reduce((s, w) => s + w.cost, 0);
  const urgentPurchases = PURCHASE_SUGGESTIONS.filter(p => p.urgency === 'urgent').length;

  const recentTransfers = [...TRANSFERS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const warehouseItems = STOCK_ITEMS.filter(i => i.location === 'warehouse');

  const branchSummary = BRANCHES.filter(b => b.type === 'branch').map(branch => {
    const bItems = STOCK_ITEMS.filter(i => i.location === branch.id);
    const critical = bItems.filter(i => i.status === 'critical').length;
    const low = bItems.filter(i => i.status === 'low').length;
    const ok = bItems.filter(i => i.status === 'ok' || i.status === 'overstock').length;
    return { ...branch, total: bItems.length, critical, low, ok };
  });

  return (
    <div>
      <PageHeader
        title="Operations Dashboard"
        subtitle={`${new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })} · Real-time snapshot`}
        icon={
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
            <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
          </svg>
        }
      >
        <div style={{
          display:'flex', alignItems:'center', gap:'0.5rem',
          padding:'0.375rem 0.75rem',
          background:'rgba(16,185,129,0.1)',
          border:'1px solid rgba(16,185,129,0.2)',
          borderRadius:8,
          fontSize:'0.75rem', fontWeight:600, color:'#34d399',
        }}>
          <span style={{ width:6, height:6, borderRadius:'50%', background:'#10b981', animation:'pulse-ring 2s infinite' }} />
          Live
        </div>
      </PageHeader>

      <PageContent>
        {/* KPI Cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:'0.875rem', marginBottom:'1.25rem' }}>
          <KpiCard
            label="Total SKUs"
            value={totalItems}
            subtext="Across all locations"
            color="#3b82f6"
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 10V11"/></svg>}
            onClick={() => navigateTo('warehouse')}
          />
          <KpiCard
            label="Critical Stock"
            value={criticalItems}
            subtext={`${lowItems} low stock items`}
            color="#ef4444"
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>}
            onClick={() => navigateTo('low_stock')}
            alert
          />
          <KpiCard
            label="Pending Transfers"
            value={pendingTransfers}
            subtext="Awaiting approval"
            color="#f59e0b"
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>}
            onClick={() => navigateTo('transfer')}
          />
          <KpiCard
            label="Urgent Purchases"
            value={urgentPurchases}
            subtext="Need immediate PO"
            color="#f97316"
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61l1.38-7.39H6"/></svg>}
            onClick={() => navigateTo('purchase')}
            alert={urgentPurchases > 0}
          />
          <KpiCard
            label="Today's Wastage"
            value={`₹${totalWastageValue.toLocaleString()}`}
            subtext={`${WASTAGE_ENTRIES.length} entries logged`}
            color="#8b5cf6"
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>}
            onClick={() => navigateTo('wastage')}
          />
          <KpiCard
            label="Warehouse Items"
            value={warehouseItems.length}
            subtext={`${warehouseItems.filter(i=>i.status==='ok'||i.status==='overstock').length} healthy`}
            color="#10b981"
            icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>}
            onClick={() => navigateTo('warehouse')}
          />
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', marginBottom:'1rem' }}>
          {/* Branch Summary */}
          <div className="card" style={{ padding:'1.25rem' }}>
            <div className="section-header">
              <h2 className="section-title">Branch Stock Overview</h2>
              <button className="btn-secondary" style={{ fontSize:'0.75rem', padding:'0.35rem 0.7rem' }} onClick={() => navigateTo('branch_stock')}>
                View All
              </button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.625rem' }}>
              {branchSummary.map(branch => (
                <div key={branch.id} style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'0.75rem', borderRadius:9,
                  background:'var(--color-bg-elevated)',
                  border:'1px solid var(--color-border)',
                  cursor:'pointer', transition:'all 0.15s',
                }}
                  onClick={() => navigateTo('branch_stock')}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = '#2d3748'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border)'}
                >
                  <div>
                    <div style={{ fontWeight:600, fontSize:'0.85rem', color:'#e8eaf0', marginBottom:2 }}>{branch.name}</div>
                    <div style={{ fontSize:'0.72rem', color:'#8892a4' }}>{branch.location}</div>
                  </div>
                  <div style={{ display:'flex', gap:'0.5rem', alignItems:'center' }}>
                    {branch.critical > 0 && (
                      <span style={{ background:'rgba(239,68,68,0.1)', color:'#f87171', borderRadius:999, padding:'0.15rem 0.5rem', fontSize:'0.68rem', fontWeight:700 }}>
                        {branch.critical} critical
                      </span>
                    )}
                    {branch.low > 0 && (
                      <span style={{ background:'rgba(245,158,11,0.1)', color:'#fbbf24', borderRadius:999, padding:'0.15rem 0.5rem', fontSize:'0.68rem', fontWeight:700 }}>
                        {branch.low} low
                      </span>
                    )}
                    {branch.critical === 0 && branch.low === 0 && (
                      <span style={{ background:'rgba(16,185,129,0.1)', color:'#34d399', borderRadius:999, padding:'0.15rem 0.5rem', fontSize:'0.68rem', fontWeight:700 }}>
                        OK
                      </span>
                    )}
                    <span style={{ color:'#4a5568', fontSize:'0.75rem' }}>{branch.total} items</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Transfers */}
          <div className="card" style={{ padding:'1.25rem' }}>
            <div className="section-header">
              <h2 className="section-title">Recent Transfers</h2>
              <button className="btn-secondary" style={{ fontSize:'0.75rem', padding:'0.35rem 0.7rem' }} onClick={() => navigateTo('transfer')}>
                View All
              </button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.625rem' }}>
              {recentTransfers.map(tr => (
                <div key={tr.id} style={{
                  padding:'0.75rem',
                  borderRadius:9,
                  background:'var(--color-bg-elevated)',
                  border:'1px solid var(--color-border)',
                }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:4 }}>
                    <div style={{ fontWeight:600, fontSize:'0.8rem', color:'#e8eaf0' }}>{tr.id}</div>
                    <TransferStatusBadge status={tr.status} />
                  </div>
                  <div style={{ fontSize:'0.72rem', color:'#8892a4' }}>
                    {tr.from} → {tr.to}
                  </div>
                  <div style={{ fontSize:'0.72rem', color:'#4a5568', marginTop:2 }}>
                    {tr.items.map(i => `${i.name} ×${i.qty}${i.unit}`).join(', ')} · {tr.date}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card" style={{ padding:'1.25rem' }}>
          <h2 className="section-title" style={{ marginBottom:'0.875rem' }}>Quick Actions</h2>
          <div style={{ display:'flex', gap:'0.625rem', flexWrap:'wrap' }}>
            <QuickAction label="New Transfer" color="#3b82f6" onClick={() => navigateTo('transfer')}
              icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>} />
            <QuickAction label="Log Wastage" color="#ef4444" onClick={() => navigateTo('wastage')}
              icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>} />
            <QuickAction label="Night Audit" color="#6366f1" onClick={() => navigateTo('night_audit')}
              icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>} />
            <QuickAction label="Opening Check" color="#10b981" onClick={() => navigateTo('opening_check')}
              icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>} />
            <QuickAction label="Stock Request" color="#f59e0b" onClick={() => navigateTo('request')}
              icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>} />
            <QuickAction label="View Reports" color="#8b5cf6" onClick={() => navigateTo('reports')}
              icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>} />
          </div>
        </div>
      </PageContent>
    </div>
  );
}

function KpiCard({ label, value, subtext, color, icon, onClick, alert }: {
  label: string; value: string | number; subtext: string; color: string;
  icon: React.ReactElement; onClick?: () => void; alert?: boolean;
}) {
  return (
    <div
      className="stat-card"
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default', position:'relative', overflow:'hidden' }}
    >
      {alert && (
        <div style={{
          position:'absolute', top:0, right:0,
          width:60, height:60,
          background:`radial-gradient(circle at 100% 0%, ${color}15 0%, transparent 70%)`,
          pointerEvents:'none',
        }} />
      )}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'0.75rem' }}>
        <div style={{
          width:34, height:34, borderRadius:9,
          background:`${color}18`,
          border:`1px solid ${color}30`,
          display:'flex', alignItems:'center', justifyContent:'center',
          color:color,
        }}>
          {icon}
        </div>
        {alert && (
          <div style={{ width:8, height:8, borderRadius:'50%', background:color, animation:'pulse-ring 2s infinite' }} />
        )}
      </div>
      <div style={{ fontWeight:800, fontSize:'1.5rem', color:'#e8eaf0', letterSpacing:'-0.02em', marginBottom:2 }}>
        {value}
      </div>
      <div style={{ fontWeight:600, fontSize:'0.8rem', color:'#e8eaf0', marginBottom:2 }}>{label}</div>
      <div style={{ fontSize:'0.72rem', color:'#8892a4' }}>{subtext}</div>
    </div>
  );
}

function QuickAction({ label, color, onClick, icon }: { label: string; color: string; onClick: () => void; icon: React.ReactElement }) {
  return (
    <button
      onClick={onClick}
      style={{
        display:'inline-flex', alignItems:'center', gap:6,
        padding:'0.5rem 0.875rem',
        background:`${color}14`,
        border:`1px solid ${color}30`,
        borderRadius:8, color:color,
        fontWeight:600, fontSize:'0.825rem',
        cursor:'pointer', transition:'all 0.2s',
        fontFamily:'inherit',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLButtonElement).style.background = `${color}22`;
        (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.background = `${color}14`;
        (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)';
      }}
    >
      {icon}
      {label}
    </button>
  );
}
