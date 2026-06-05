import { useState } from 'react';
import { STOCK_ITEMS, BRANCHES, type User, type Screen } from '../data';
import { PageHeader, PageContent, SearchBar } from './shared';

interface Props {
  currentUser: User;
  navigateTo: (s: Screen) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export function LowStockAlerts({ navigateTo, showToast }: Props) {
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const alertItems = STOCK_ITEMS.filter(i => i.status === 'critical' || i.status === 'low');

  const filtered = alertItems.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    const matchLoc = locationFilter === 'all' || item.location === locationFilter;
    const matchSt = statusFilter === 'all' || item.status === statusFilter;
    return matchSearch && matchLoc && matchSt;
  });

  const criticalItems = filtered.filter(i => i.status === 'critical');
  const lowItems = filtered.filter(i => i.status === 'low');

  const getLocationName = (loc: string) => {
    if (loc === 'warehouse') return 'Main Warehouse';
    const branch = BRANCHES.find(b => b.id === loc);
    return branch?.name || loc;
  };

  const expiringItems = STOCK_ITEMS.filter(i => {
    const diff = (new Date(i.expiry).getTime() - Date.now()) / 86400000;
    return diff >= 0 && diff <= 3;
  });

  return (
    <div>
      <PageHeader
        title="Low Stock Alerts"
        subtitle="Items requiring immediate attention across all locations"
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>}
        badge={criticalItems.length > 0 ? { label: `${criticalItems.length} CRITICAL`, color: '#ef4444' } : undefined}
      >
        <button className="btn-primary" onClick={() => navigateTo('purchase')}>
          View Purchase Suggestions
        </button>
      </PageHeader>

      <PageContent>
        {/* Expiry alert */}
        {expiringItems.length > 0 && (
          <div style={{
            padding:'0.875rem 1rem', marginBottom:'1rem',
            background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.25)',
            borderRadius:10, display:'flex', alignItems:'center', gap:'0.75rem',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            <div>
              <span style={{ fontWeight:700, color:'#fbbf24', fontSize:'0.85rem' }}>🕐 Expiring within 3 days: </span>
              <span style={{ color:'#8892a4', fontSize:'0.82rem' }}>
                {expiringItems.map(i => `${i.name} (${i.location === 'warehouse' ? 'Warehouse' : i.location.toUpperCase()})`).join(', ')}
              </span>
            </div>
          </div>
        )}

        {/* Summary */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px,1fr))', gap:'0.75rem', marginBottom:'1rem' }}>
          <AlertCount label="Critical" count={alertItems.filter(i=>i.status==='critical').length} color="#ef4444" onClick={() => setStatusFilter('critical')} />
          <AlertCount label="Low Stock" count={alertItems.filter(i=>i.status==='low').length} color="#f59e0b" onClick={() => setStatusFilter('low')} />
          <AlertCount label="Expiring Soon" count={expiringItems.length} color="#f97316" onClick={() => {}} />
          <AlertCount label="All Locations" count={alertItems.length} color="#8892a4" onClick={() => setStatusFilter('all')} />
        </div>

        {/* Filters */}
        <div style={{ display:'flex', gap:'0.625rem', marginBottom:'0.875rem', flexWrap:'wrap' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search items…" />
          <select className="select-field" style={{ width:'auto' }} value={locationFilter} onChange={e => setLocationFilter(e.target.value)}>
            <option value="all">All Locations</option>
            <option value="warehouse">Main Warehouse</option>
            <option value="b1">Branch 1</option>
            <option value="b2">Branch 2</option>
            <option value="b3">Branch 3</option>
            <option value="b4">Branch 4</option>
          </select>
          <select className="select-field" style={{ width:'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All Alerts</option>
            <option value="critical">Critical Only</option>
            <option value="low">Low Stock Only</option>
          </select>
        </div>

        {/* Critical items first */}
        {criticalItems.length > 0 && (
          <div style={{ marginBottom:'1.25rem' }}>
            <h2 style={{ fontWeight:700, fontSize:'0.85rem', color:'#f87171', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'0.625rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <span style={{ width:8, height:8, borderRadius:'50%', background:'#ef4444', display:'inline-block', animation:'pulse-ring 2s infinite' }} />
              Critical — Immediate Action Required
            </h2>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
              {criticalItems.map(item => (
                <div key={item.id}>
                  <AlertCard
                    item={item}
                    location={getLocationName(item.location)}
                    onRequest={() => showToast(`Emergency request placed for ${item.name}`, 'success')}
                    onOrder={() => navigateTo('purchase')}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Low stock items */}
        {lowItems.length > 0 && (
          <div>
            <h2 style={{ fontWeight:700, fontSize:'0.85rem', color:'#fbbf24', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'0.625rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <span style={{ width:8, height:8, borderRadius:'50%', background:'#f59e0b', display:'inline-block' }} />
              Low Stock — Reorder Soon
            </h2>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
              {lowItems.map(item => (
                <div key={item.id}>
                  <AlertCard
                    item={item}
                    location={getLocationName(item.location)}
                    onRequest={() => showToast(`Reorder initiated for ${item.name}`, 'info')}
                    onOrder={() => navigateTo('purchase')}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="card" style={{ padding:'3rem', textAlign:'center' }}>
            <div style={{ fontSize:'2.5rem', marginBottom:'0.75rem' }}>✅</div>
            <div style={{ fontWeight:700, color:'#34d399', fontSize:'1rem' }}>All Stock Levels Healthy</div>
            <div style={{ color:'#8892a4', fontSize:'0.85rem', marginTop:'0.375rem' }}>No alerts at this time</div>
          </div>
        )}
      </PageContent>
    </div>
  );
}

function AlertCount({ label, count, color, onClick }: { label: string; count: number; color: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        background:`${color}10`, border:`1px solid ${color}25`,
        borderRadius:9, padding:'0.75rem 1rem',
        cursor:'pointer', textAlign:'left', fontFamily:'inherit', transition:'all 0.15s',
      }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = `${color}18`}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = `${color}10`}
    >
      <div style={{ fontWeight:800, fontSize:'1.5rem', color, marginBottom:2 }}>{count}</div>
      <div style={{ fontSize:'0.72rem', color:'#8892a4', fontWeight:500 }}>{label}</div>
    </button>
  );
}

function AlertCard({ item, location, onRequest, onOrder }: {
  item: (typeof STOCK_ITEMS)[0];
  location: string;
  onRequest: () => void;
  onOrder: () => void;
}) {
  const isCritical = item.status === 'critical';
  const pct = Math.round((item.quantity / item.minQty) * 100);
  return (
    <div style={{
      padding:'1rem',
      background: isCritical ? 'rgba(239,68,68,0.06)' : 'rgba(245,158,11,0.06)',
      border:`1px solid ${isCritical ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)'}`,
      borderRadius:10,
      display:'flex', alignItems:'center', justifyContent:'space-between', gap:'1rem',
      flexWrap:'wrap',
    }}>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:3 }}>
          <span style={{ fontWeight:700, color:'#e8eaf0', fontSize:'0.9rem' }}>{item.name}</span>
          <span style={{ fontSize:'0.7rem', color:'#8892a4' }}>{item.category}</span>
        </div>
        <div style={{ fontSize:'0.78rem', color:'#8892a4', marginBottom:6 }}>📍 {location}</div>
        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
          <div style={{ display:'flex', gap:'1rem' }}>
            <span style={{ fontSize:'0.78rem', color:'#8892a4' }}>
              Current: <strong style={{ color: isCritical ? '#f87171' : '#fbbf24', fontSize:'1rem' }}>{item.quantity}</strong> {item.unit}
            </span>
            <span style={{ fontSize:'0.78rem', color:'#8892a4' }}>
              Min: <strong style={{ color:'#60a5fa' }}>{item.minQty}</strong> {item.unit}
            </span>
          </div>
          <div style={{ flex:1, maxWidth:120 }}>
            <div className="progress-bar">
              <div className="progress-fill" style={{
                width:`${Math.min(100, pct)}%`,
                background: isCritical ? '#ef4444' : '#f59e0b',
              }} />
            </div>
          </div>
          <span style={{ fontSize:'0.72rem', color: isCritical ? '#f87171' : '#fbbf24', fontWeight:700 }}>
            {pct}% of min
          </span>
        </div>
      </div>
      <div style={{ display:'flex', gap:'0.5rem', flexShrink:0 }}>
        <button className="btn-secondary" style={{ fontSize:'0.78rem', padding:'0.35rem 0.7rem' }} onClick={onRequest}>
          Request
        </button>
        <button
          style={{
            padding:'0.35rem 0.7rem', fontSize:'0.78rem', fontWeight:600,
            background: isCritical ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.12)',
            color: isCritical ? '#f87171' : '#fbbf24',
            border:`1px solid ${isCritical ? 'rgba(239,68,68,0.3)' : 'rgba(245,158,11,0.3)'}`,
            borderRadius:7, cursor:'pointer', fontFamily:'inherit',
          }}
          onClick={onOrder}
        >
          Purchase
        </button>
      </div>
    </div>
  );
}
