import { useState } from 'react';
import { AUDIT_ENTRIES, BRANCHES, type User, type Screen } from '../data';
import { PageHeader, PageContent } from './shared';

interface Props {
  currentUser: User;
  navigateTo: (s: Screen) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

interface AuditRow {
  itemName: string;
  systemQty: number;
  physicalQty: string;
  unit: string;
  notes: string;
}

const AUDIT_ITEMS: AuditRow[] = [
  { itemName:'Chicken Breast', systemQty:12, physicalQty:'', unit:'kg', notes:'' },
  { itemName:'Onions', systemQty:22, physicalQty:'', unit:'kg', notes:'' },
  { itemName:'Basmati Rice', systemQty:45, physicalQty:'', unit:'kg', notes:'' },
  { itemName:'Tomatoes', systemQty:4, physicalQty:'', unit:'kg', notes:'' },
  { itemName:'Fresh Milk', systemQty:15, physicalQty:'', unit:'litre', notes:'' },
  { itemName:'Refined Oil', systemQty:8, physicalQty:'', unit:'litre', notes:'' },
  { itemName:'Eggs', systemQty:10, physicalQty:'', unit:'dozen', notes:'' },
];

export function NightAudit({ currentUser, showToast }: Props) {
  const [selectedBranch, setSelectedBranch] = useState('Branch 1 – City Centre');
  const [auditRows, setAuditRows] = useState<AuditRow[]>(AUDIT_ITEMS);
  const [auditDate] = useState(new Date().toISOString().split('T')[0]);
  const [submitted, setSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');

  const updateRow = (idx: number, field: keyof AuditRow, val: string) => {
    setAuditRows(prev => prev.map((r, i) => i === idx ? { ...r, [field]: val } : r));
  };

  const getVariance = (row: AuditRow) => {
    const phys = parseFloat(row.physicalQty);
    if (isNaN(phys)) return null;
    return phys - row.systemQty;
  };

  const completedRows = auditRows.filter(r => r.physicalQty !== '').length;
  const progress = Math.round((completedRows / auditRows.length) * 100);

  const handleSubmit = () => {
    if (completedRows < auditRows.length) {
      showToast(`Please enter physical count for all ${auditRows.length} items`, 'error');
      return;
    }
    setSubmitted(true);
    showToast('Night audit submitted successfully!', 'success');
  };

  const totalVariance = auditRows.reduce((sum, r) => {
    const v = getVariance(r);
    return sum + (v !== null ? Math.abs(v) : 0);
  }, 0);

  return (
    <div>
      <PageHeader
        title="Night Audit"
        subtitle="Physical count vs system count — end of day reconciliation"
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>}
        badge={{ label: 'NIGHT AUDIT', color: '#6366f1' }}
      />

      <PageContent>
        {/* Tabs */}
        <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.25rem' }}>
          {[{ k:'new' as const, label:'New Audit' }, { k:'history' as const, label:'Audit History' }].map(tab => (
            <button
              key={tab.k}
              onClick={() => setActiveTab(tab.k)}
              style={{
                padding:'0.5rem 1rem', borderRadius:8,
                background: activeTab === tab.k ? 'rgba(99,102,241,0.12)' : 'var(--color-bg-elevated)',
                border:`1px solid ${activeTab === tab.k ? 'rgba(99,102,241,0.3)' : 'var(--color-border)'}`,
                color: activeTab === tab.k ? '#a5b4fc' : '#8892a4',
                fontWeight: activeTab === tab.k ? 700 : 500,
                fontSize:'0.875rem', cursor:'pointer', fontFamily:'inherit',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'new' && (
          <>
            {/* Setup */}
            <div className="card" style={{ padding:'1rem', marginBottom:'1rem' }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr auto', gap:'1rem', alignItems:'end' }}>
                <div>
                  <label className="label">Branch</label>
                  <select className="select-field" value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)} style={{ width:'100%' }}>
                    {BRANCHES.filter(b => b.type === 'branch').map(b => (
                      <option key={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Audit Date</label>
                  <input className="input-field" type="date" value={auditDate} readOnly />
                </div>
                <div>
                  <label className="label">Auditor</label>
                  <div style={{
                    padding:'0.5rem 0.75rem', borderRadius:8,
                    background:'var(--color-bg-secondary)',
                    border:'1px solid var(--color-border)',
                    fontSize:'0.875rem', color:'#e8eaf0',
                  }}>
                    {currentUser.name}
                  </div>
                </div>
              </div>
            </div>

            {/* Progress */}
            <div style={{
              display:'flex', alignItems:'center', gap:'1rem',
              padding:'0.875rem 1rem', marginBottom:'1rem',
              background:'var(--color-bg-card)',
              border:'1px solid var(--color-border)',
              borderRadius:10,
            }}>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                  <span style={{ fontSize:'0.8rem', fontWeight:600, color:'#e8eaf0' }}>Audit Progress</span>
                  <span style={{ fontSize:'0.8rem', color:'#8892a4' }}>{completedRows}/{auditRows.length} items</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width:`${progress}%`, background: progress === 100 ? '#10b981' : '#6366f1' }} />
                </div>
              </div>
              <div style={{ fontWeight:800, fontSize:'1.25rem', color: progress === 100 ? '#34d399' : '#a5b4fc' }}>
                {progress}%
              </div>
            </div>

            {/* Count table */}
            {!submitted ? (
              <>
                <div className="table-container" style={{ marginBottom:'1rem' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Item Name</th>
                        <th>Unit</th>
                        <th>System Qty</th>
                        <th>Physical Count</th>
                        <th>Variance</th>
                        <th>Status</th>
                        <th>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditRows.map((row, idx) => {
                        const variance = getVariance(row);
                        const hasVariance = variance !== null && variance !== 0;
                        return (
                          <tr key={idx} style={{ background: hasVariance ? 'rgba(239,68,68,0.04)' : 'transparent' }}>
                            <td style={{ color:'#4a5568', fontSize:'0.8rem' }}>{idx + 1}</td>
                            <td style={{ fontWeight:600, color:'#e8eaf0' }}>{row.itemName}</td>
                            <td style={{ color:'#8892a4' }}>{row.unit}</td>
                            <td>
                              <span style={{ fontWeight:700, color:'#60a5fa', fontSize:'1rem' }}>{row.systemQty}</span>
                            </td>
                            <td>
                              <input
                                className="input-field"
                                type="number"
                                min="0"
                                style={{ width:90, textAlign:'center', fontWeight:700, fontSize:'1rem' }}
                                value={row.physicalQty}
                                onChange={e => updateRow(idx, 'physicalQty', e.target.value)}
                                placeholder="—"
                              />
                            </td>
                            <td>
                              {variance !== null ? (
                                <span style={{
                                  fontWeight:700, fontSize:'0.95rem',
                                  color: variance === 0 ? '#34d399' : variance > 0 ? '#a78bfa' : '#f87171',
                                }}>
                                  {variance > 0 ? '+' : ''}{variance}
                                </span>
                              ) : (
                                <span style={{ color:'#4a5568' }}>—</span>
                              )}
                            </td>
                            <td>
                              {variance === null ? <span style={{ color:'#4a5568', fontSize:'0.8rem' }}>Pending</span>
                                : variance === 0 ? <span style={{ color:'#34d399', fontSize:'0.8rem', fontWeight:600 }}>✓ Matched</span>
                                : variance > 0 ? <span style={{ color:'#a78bfa', fontSize:'0.8rem', fontWeight:600 }}>Surplus</span>
                                : <span style={{ color:'#f87171', fontSize:'0.8rem', fontWeight:600 }}>Shortage</span>}
                            </td>
                            <td>
                              <input
                                className="input-field"
                                type="text"
                                style={{ width:160, fontSize:'0.78rem' }}
                                value={row.notes}
                                onChange={e => updateRow(idx, 'notes', e.target.value)}
                                placeholder={hasVariance ? 'Explain variance…' : 'Optional note'}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {totalVariance > 0 && (
                  <div style={{
                    padding:'0.75rem 1rem', marginBottom:'0.875rem',
                    background:'rgba(239,68,68,0.07)', border:'1px solid rgba(239,68,68,0.2)',
                    borderRadius:9, fontSize:'0.82rem', color:'#f87171',
                  }}>
                    ⚠ Total variance detected: <strong>{totalVariance} units</strong> across {auditRows.filter(r => (getVariance(r) ?? 0) !== 0 && getVariance(r) !== null).length} items. Please add explanatory notes before submitting.
                  </div>
                )}

                <div style={{ display:'flex', gap:'0.625rem', justifyContent:'flex-end' }}>
                  <button className="btn-secondary" onClick={() => showToast('Draft saved', 'info')}>Save Draft</button>
                  <button className="btn-primary" onClick={handleSubmit}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
                    Submit Audit
                  </button>
                </div>
              </>
            ) : (
              <div style={{
                padding:'3rem', textAlign:'center',
                background:'rgba(16,185,129,0.06)', border:'1px solid rgba(16,185,129,0.2)',
                borderRadius:12,
              }}>
                <div style={{ fontSize:'3rem', marginBottom:'0.75rem' }}>✅</div>
                <div style={{ fontWeight:800, fontSize:'1.1rem', color:'#34d399', marginBottom:'0.5rem' }}>
                  Night Audit Submitted
                </div>
                <div style={{ color:'#8892a4', fontSize:'0.85rem', marginBottom:'1.25rem' }}>
                  Audit for {selectedBranch} on {auditDate} has been recorded.
                </div>
                <button className="btn-primary" onClick={() => { setSubmitted(false); setAuditRows(AUDIT_ITEMS); }}>
                  Start New Audit
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === 'history' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
            <div style={{ marginBottom:'0.5rem' }}>
              <h2 style={{ fontWeight:700, fontSize:'0.95rem', color:'#e8eaf0', marginBottom:'0.25rem' }}>Previous Audit Sessions</h2>
              <p style={{ color:'#8892a4', fontSize:'0.8rem' }}>Physical count records for all branches</p>
            </div>
            {AUDIT_ENTRIES.map(entry => (
              <div key={entry.id} className="card" style={{ padding:'1rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:4 }}>
                      <span style={{ fontWeight:700, color:'#e8eaf0', fontSize:'0.9rem' }}>{entry.itemName}</span>
                      <span style={{
                        padding:'0.15rem 0.5rem', borderRadius:999,
                        background: entry.variance === 0 ? 'rgba(16,185,129,0.1)' : entry.variance < 0 ? 'rgba(239,68,68,0.1)' : 'rgba(139,92,246,0.1)',
                        color: entry.variance === 0 ? '#34d399' : entry.variance < 0 ? '#f87171' : '#a78bfa',
                        fontSize:'0.68rem', fontWeight:700,
                      }}>
                        {entry.variance === 0 ? 'MATCHED' : entry.variance > 0 ? `+${entry.variance} SURPLUS` : `${entry.variance} SHORTAGE`}
                      </span>
                    </div>
                    <div style={{ fontSize:'0.8rem', color:'#8892a4' }}>{entry.branch} · {entry.date}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:'0.78rem', color:'#8892a4' }}>System: <strong style={{ color:'#60a5fa' }}>{entry.systemQty}</strong> / Physical: <strong style={{ color: entry.variance < 0 ? '#f87171' : '#34d399' }}>{entry.physicalQty}</strong></div>
                    <div style={{ fontSize:'0.72rem', color:'#4a5568', marginTop:2 }}>by {entry.auditedBy}</div>
                  </div>
                </div>
                {entry.notes && (
                  <div style={{ marginTop:'0.5rem', fontSize:'0.78rem', color:'#8892a4', padding:'0.5rem 0.75rem', background:'var(--color-bg-elevated)', borderRadius:7 }}>
                    📝 {entry.notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </PageContent>
    </div>
  );
}
