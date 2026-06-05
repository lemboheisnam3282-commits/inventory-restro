import React, { useState } from 'react';
import { AUDIT_LOGS, TRANSFERS, WASTAGE_ENTRIES, STOCK_ITEMS, type User, type Screen } from '../data';
import { PageHeader, PageContent, SearchBar } from './shared';

interface Props {
  currentUser: User;
  navigateTo: (s: Screen) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

type ReportTab = 'audit_trail' | 'daily_stock' | 'transfers' | 'wastage' | 'reorder';

const ACTION_COLORS: Record<string, string> = {
  STOCK_RECEIVED: '#10b981',
  TRANSFER_APPROVED: '#3b82f6',
  TRANSFER_REQUESTED: '#06b6d4',
  TRANSFER_REJECTED: '#ef4444',
  WASTAGE_LOGGED: '#f59e0b',
  NIGHT_AUDIT_COMPLETED: '#6366f1',
  OPENING_CHECK_DONE: '#10b981',
  PURCHASE_ORDER_CREATED: '#8b5cf6',
  STOCK_ADJUSTMENT: '#f97316',
  LOGIN: '#8892a4',
};

export function Reports({ showToast }: Props) {
  const [activeTab, setActiveTab] = useState<ReportTab>('audit_trail');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const TABS: { k: ReportTab; label: string; icon: React.ReactElement }[] = [
    {
      k: 'audit_trail', label: 'Audit Trail',
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
    },
    {
      k: 'daily_stock', label: 'Daily Stock',
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 10V11"/></svg>
    },
    {
      k: 'transfers', label: 'Transfers',
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>
    },
    {
      k: 'wastage', label: 'Wastage Report',
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
    },
    {
      k: 'reorder', label: 'Reorder Report',
      icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61l1.38-7.39H6"/></svg>
    },
  ];

  const filteredLogs = AUDIT_LOGS.filter(log => {
    const matchSearch = log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.user.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      log.branch.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  const renderContent = () => {
    switch (activeTab) {
      case 'audit_trail': return <AuditTrailView logs={filteredLogs} />;
      case 'daily_stock': return <DailyStockView />;
      case 'transfers': return <TransfersReportView />;
      case 'wastage': return <WastageReportView />;
      case 'reorder': return <ReorderReportView />;
    }
  };

  return (
    <div>
      <PageHeader
        title="Reports & Audit Trail"
        subtitle="Full traceability for every stock movement and system action"
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>}
      >
        <button className="btn-secondary" onClick={() => showToast('Report exported as PDF', 'success')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export PDF
        </button>
        <button className="btn-secondary" onClick={() => showToast('Exported as CSV', 'success')}>
          Export CSV
        </button>
      </PageHeader>

      <PageContent>
        {/* Tabs */}
        <div style={{ display:'flex', gap:'0.375rem', marginBottom:'1.25rem', overflowX:'auto', paddingBottom:'0.25rem' }}>
          {TABS.map(tab => (
            <button
              key={tab.k}
              onClick={() => setActiveTab(tab.k)}
              style={{
                display:'inline-flex', alignItems:'center', gap:'0.375rem',
                padding:'0.5rem 0.875rem', borderRadius:8, whiteSpace:'nowrap',
                background: activeTab === tab.k ? 'rgba(59,130,246,0.12)' : 'var(--color-bg-elevated)',
                border:`1px solid ${activeTab === tab.k ? 'rgba(59,130,246,0.3)' : 'var(--color-border)'}`,
                color: activeTab === tab.k ? '#60a5fa' : '#8892a4',
                fontWeight: activeTab === tab.k ? 700 : 500,
                fontSize:'0.85rem', cursor:'pointer', fontFamily:'inherit',
                transition:'all 0.15s',
                flexShrink:0,
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        {activeTab === 'audit_trail' && (
          <div style={{ display:'flex', gap:'0.625rem', marginBottom:'1rem', flexWrap:'wrap' }}>
            <SearchBar value={search} onChange={setSearch} placeholder="Search user, action, detail…" />
            <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <input className="input-field" type="date" style={{ width:150 }} value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
              <span style={{ color:'#4a5568', fontSize:'0.8rem' }}>to</span>
              <input className="input-field" type="date" style={{ width:150 }} value={dateTo} onChange={e => setDateTo(e.target.value)} />
            </div>
          </div>
        )}

        {renderContent()}
      </PageContent>
    </div>
  );
}

function AuditTrailView({ logs }: { logs: typeof AUDIT_LOGS }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
      {logs.map(log => {
        const color = ACTION_COLORS[log.action] || '#8892a4';
        return (
          <div key={log.id} style={{
            display:'flex', gap:'1rem',
            padding:'0.875rem 1rem',
            background:'var(--color-bg-card)',
            border:'1px solid var(--color-border)',
            borderRadius:10,
            borderLeft:`3px solid ${color}`,
          }}>
            <div style={{ flexShrink:0, paddingTop:2 }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:color }} />
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:3 }}>
                <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                  <span style={{
                    padding:'0.15rem 0.5rem', borderRadius:4, fontSize:'0.68rem',
                    fontWeight:700, background:`${color}18`, color,
                    fontFamily:'monospace',
                  }}>
                    {log.action}
                  </span>
                  <span style={{ fontSize:'0.78rem', color:'#8892a4' }}>{log.entity} #{log.entityId}</span>
                </div>
                <span style={{ fontSize:'0.72rem', color:'#4a5568', flexShrink:0 }}>{log.timestamp}</span>
              </div>
              <div style={{ fontSize:'0.82rem', color:'#e8eaf0', marginBottom:3 }}>{log.details}</div>
              <div style={{ fontSize:'0.72rem', color:'#8892a4' }}>
                <strong style={{ color:'#60a5fa' }}>{log.user}</strong> · {log.role} · 📍 {log.branch}
                {log.ip && <span style={{ color:'#4a5568' }}> · {log.ip}</span>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DailyStockView() {
  const categories = [...new Set(STOCK_ITEMS.map(i => i.category))];
  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:'0.75rem', marginBottom:'1.25rem' }}>
        {[
          { label:'Total Items', value:STOCK_ITEMS.length, color:'#3b82f6' },
          { label:'Total Value', value:`₹${(STOCK_ITEMS.reduce((s,i)=>s+i.quantity*i.cost,0)/1000).toFixed(0)}K`, color:'#10b981' },
          { label:'Critical Items', value:STOCK_ITEMS.filter(i=>i.status==='critical').length, color:'#ef4444' },
          { label:'Categories', value:categories.length, color:'#8b5cf6' },
        ].map(k => (
          <div key={k.label} style={{ padding:'1rem', borderRadius:10, background:`${k.color}10`, border:`1px solid ${k.color}25` }}>
            <div style={{ fontWeight:800, fontSize:'1.5rem', color:k.color, marginBottom:2 }}>{k.value}</div>
            <div style={{ fontSize:'0.75rem', color:'#8892a4' }}>{k.label}</div>
          </div>
        ))}
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Items</th>
              <th>OK</th>
              <th>Low</th>
              <th>Critical</th>
              <th>Total Value</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(cat => {
              const items = STOCK_ITEMS.filter(i => i.category === cat);
              const val = items.reduce((s,i)=>s+i.quantity*i.cost, 0);
              return (
                <tr key={cat}>
                  <td style={{ fontWeight:600, color:'#e8eaf0' }}>{cat}</td>
                  <td style={{ color:'#8892a4' }}>{items.length}</td>
                  <td><span style={{ color:'#34d399', fontWeight:700 }}>{items.filter(i=>i.status==='ok').length}</span></td>
                  <td><span style={{ color:'#fbbf24', fontWeight:700 }}>{items.filter(i=>i.status==='low').length}</span></td>
                  <td><span style={{ color:'#f87171', fontWeight:700 }}>{items.filter(i=>i.status==='critical').length}</span></td>
                  <td style={{ fontWeight:700, color:'#e8eaf0' }}>₹{val.toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TransfersReportView() {
  const statuses = ['pending','approved','in_transit','delivered','rejected'] as const;
  const colors: Record<string, string> = { pending:'#f59e0b', approved:'#3b82f6', in_transit:'#06b6d4', delivered:'#10b981', rejected:'#ef4444' };
  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(140px, 1fr))', gap:'0.625rem', marginBottom:'1.25rem' }}>
        {statuses.map(s => {
          const count = TRANSFERS.filter(t => t.status === s).length;
          return (
            <div key={s} style={{ padding:'0.875rem', borderRadius:9, background:`${colors[s]}10`, border:`1px solid ${colors[s]}25` }}>
              <div style={{ fontWeight:800, fontSize:'1.4rem', color:colors[s], marginBottom:2 }}>{count}</div>
              <div style={{ fontSize:'0.72rem', color:'#8892a4', textTransform:'capitalize' }}>{s.replace('_',' ')}</div>
            </div>
          );
        })}
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>From</th><th>To</th><th>Items</th><th>Status</th><th>Date</th>
            </tr>
          </thead>
          <tbody>
            {TRANSFERS.map(t => (
              <tr key={t.id}>
                <td><code style={{ fontSize:'0.75rem', color:'#60a5fa' }}>{t.id}</code></td>
                <td style={{ color:'#8892a4', fontSize:'0.82rem' }}>{t.from}</td>
                <td style={{ color:'#8892a4', fontSize:'0.82rem' }}>{t.to}</td>
                <td style={{ fontSize:'0.78rem', color:'#8892a4' }}>{t.items.map(i=>`${i.name} ×${i.qty}`).join(', ')}</td>
                <td>
                  <span style={{ padding:'0.2rem 0.55rem', borderRadius:999, fontSize:'0.7rem', fontWeight:700, background:`${colors[t.status]}15`, color:colors[t.status] }}>
                    {t.status}
                  </span>
                </td>
                <td style={{ fontSize:'0.78rem', color:'#4a5568' }}>{t.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function WastageReportView() {
  const totalCost = WASTAGE_ENTRIES.reduce((s, w) => s + w.cost, 0);
  const byBranch = [...new Set(WASTAGE_ENTRIES.map(w => w.branch))].map(branch => ({
    branch,
    entries: WASTAGE_ENTRIES.filter(w => w.branch === branch),
    cost: WASTAGE_ENTRIES.filter(w => w.branch === branch).reduce((s,w) => s+w.cost, 0),
  }));
  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:'0.75rem', marginBottom:'1.25rem' }}>
        <div style={{ padding:'1rem', borderRadius:10, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
          <div style={{ fontWeight:800, fontSize:'1.5rem', color:'#f87171' }}>₹{totalCost.toLocaleString()}</div>
          <div style={{ fontSize:'0.75rem', color:'#8892a4' }}>Total Wastage Value</div>
        </div>
        <div style={{ padding:'1rem', borderRadius:10, background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.2)' }}>
          <div style={{ fontWeight:800, fontSize:'1.5rem', color:'#fbbf24' }}>{WASTAGE_ENTRIES.length}</div>
          <div style={{ fontSize:'0.75rem', color:'#8892a4' }}>Total Entries</div>
        </div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:'0.75rem' }}>
        {byBranch.map(b => (
          <div key={b.branch} style={{ padding:'1rem', borderRadius:10, background:'var(--color-bg-card)', border:'1px solid var(--color-border)' }}>
            <div style={{ fontWeight:700, color:'#e8eaf0', fontSize:'0.85rem', marginBottom:4 }}>{b.branch}</div>
            <div style={{ fontSize:'0.78rem', color:'#8892a4', marginBottom:8 }}>{b.entries.length} entries</div>
            <div style={{ fontWeight:800, fontSize:'1.2rem', color:'#f87171' }}>₹{b.cost.toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReorderReportView() {
  const criticalItems = STOCK_ITEMS.filter(i => i.status === 'critical');
  const lowItems = STOCK_ITEMS.filter(i => i.status === 'low');
  return (
    <div>
      <div style={{ marginBottom:'1rem', display:'flex', gap:'0.75rem' }}>
        <div style={{ padding:'0.875rem 1rem', borderRadius:9, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', minWidth:120 }}>
          <div style={{ fontWeight:800, fontSize:'1.4rem', color:'#f87171' }}>{criticalItems.length}</div>
          <div style={{ fontSize:'0.72rem', color:'#8892a4' }}>Critical — Order Now</div>
        </div>
        <div style={{ padding:'0.875rem 1rem', borderRadius:9, background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.2)', minWidth:120 }}>
          <div style={{ fontWeight:800, fontSize:'1.4rem', color:'#fbbf24' }}>{lowItems.length}</div>
          <div style={{ fontSize:'0.72rem', color:'#8892a4' }}>Low — Reorder Soon</div>
        </div>
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Item</th><th>Category</th><th>Location</th><th>Current</th><th>Minimum</th><th>Needed</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {[...criticalItems, ...lowItems].map(item => (
              <tr key={item.id}>
                <td style={{ fontWeight:600, color:'#e8eaf0' }}>{item.name}</td>
                <td style={{ color:'#8892a4', fontSize:'0.8rem' }}>{item.category}</td>
                <td style={{ color:'#8892a4', fontSize:'0.8rem' }}>{item.location === 'warehouse' ? 'Main Warehouse' : item.location.toUpperCase()}</td>
                <td><span style={{ fontWeight:700, color: item.status === 'critical' ? '#f87171' : '#fbbf24' }}>{item.quantity}</span> <span style={{ color:'#4a5568', fontSize:'0.75rem' }}>{item.unit}</span></td>
                <td style={{ color:'#8892a4' }}>{item.minQty} {item.unit}</td>
                <td><span style={{ fontWeight:700, color:'#60a5fa' }}>{item.minQty - item.quantity} {item.unit}</span></td>
                <td>
                  <span style={{
                    padding:'0.2rem 0.55rem', borderRadius:999, fontSize:'0.7rem', fontWeight:700,
                    background: item.status === 'critical' ? 'rgba(239,68,68,0.12)' : 'rgba(245,158,11,0.1)',
                    color: item.status === 'critical' ? '#f87171' : '#fbbf24',
                  }}>
                    {item.status === 'critical' ? 'CRITICAL' : 'LOW'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
