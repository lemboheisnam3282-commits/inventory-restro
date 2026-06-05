import React, { useState } from 'react';
import { PURCHASE_SUGGESTIONS, CATEGORIES, type User, type Screen } from '../data';
import { PageHeader, PageContent } from './shared';

interface Props {
  currentUser: User;
  navigateTo: (s: Screen) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

type POStatus = 'draft' | 'pending_approval' | 'approved' | 'sent' | 'received' | 'cancelled';
type Tab = 'suggestions' | 'create' | 'orders';

interface POItem {
  itemName: string;
  category: string;
  qty: string;
  unit: string;
  unitCost: string;
  supplierId: string;
}

interface PurchaseOrder {
  id: string;
  supplier: string;
  status: POStatus;
  createdBy: string;
  createdAt: string;
  expectedDelivery: string;
  items: { name: string; qty: number; unit: string; unitCost: number }[];
  notes: string;
  total: number;
}

const SUPPLIERS = [
  { id: 's1', name: 'Rajan Meats & Poultry', category: 'Proteins', contact: '+91 98765 00001' },
  { id: 's2', name: 'Imphal Fresh Farms', category: 'Vegetables', contact: '+91 98765 00002' },
  { id: 's3', name: 'NE Grain Traders', category: 'Grains', contact: '+91 98765 00003' },
  { id: 's4', name: 'Valley Dairy Products', category: 'Dairy', contact: '+91 98765 00004' },
  { id: 's5', name: 'Bishenpur Oil Mills', category: 'Oils', contact: '+91 98765 00005' },
  { id: 's6', name: 'General Stores Co.', category: 'General', contact: '+91 98765 00006' },
];

const STATUS_CONFIG: Record<POStatus, { label: string; color: string; bg: string }> = {
  draft:            { label: 'Draft',            color: '#8892a4', bg: 'rgba(136,146,164,0.1)' },
  pending_approval: { label: 'Pending Approval', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  approved:         { label: 'Approved',          color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
  sent:             { label: 'Sent to Supplier',  color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)' },
  received:         { label: 'Received',          color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  cancelled:        { label: 'Cancelled',         color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
};

const MOCK_ORDERS: PurchaseOrder[] = [
  {
    id: 'PO-2406-001', supplier: 'Rajan Meats & Poultry', status: 'approved',
    createdBy: 'Arjun Sharma', createdAt: '2026-06-02 10:15', expectedDelivery: '2026-06-05',
    items: [
      { name: 'Chicken Breast', qty: 50, unit: 'kg', unitCost: 280 },
      { name: 'Mutton Leg', qty: 20, unit: 'kg', unitCost: 650 },
    ],
    notes: 'Urgent — critical stock', total: 27000,
  },
  {
    id: 'PO-2406-002', supplier: 'NE Grain Traders', status: 'sent',
    createdBy: 'Priya Menon', createdAt: '2026-06-01 14:30', expectedDelivery: '2026-06-04',
    items: [
      { name: 'Basmati Rice', qty: 100, unit: 'kg', unitCost: 120 },
      { name: 'Wheat Flour', qty: 50, unit: 'kg', unitCost: 45 },
    ],
    notes: '', total: 14250,
  },
  {
    id: 'PO-2406-003', supplier: 'Imphal Fresh Farms', status: 'received',
    createdBy: 'Priya Menon', createdAt: '2026-05-30 08:00', expectedDelivery: '2026-06-01',
    items: [
      { name: 'Onions', qty: 40, unit: 'kg', unitCost: 30 },
      { name: 'Tomatoes', qty: 20, unit: 'kg', unitCost: 35 },
    ],
    notes: 'Completed on schedule', total: 1900,
  },
];

export function PurchaseSuggestions({ currentUser, showToast, navigateTo }: Props) {
  const [tab, setTab] = useState<Tab>('suggestions');
  const [orders, setOrders] = useState<PurchaseOrder[]>(MOCK_ORDERS);
  const [selectedSuggestions, setSelectedSuggestions] = useState<Set<string>>(new Set());
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Create PO form
  const [poSupplier, setPOSupplier] = useState('');
  const [expectedDelivery, setExpectedDelivery] = useState('');
  const [poNotes, setPONotes] = useState('');
  const [poItems, setPOItems] = useState<POItem[]>([
    { itemName: '', category: 'Proteins', qty: '', unit: 'kg', unitCost: '', supplierId: '' },
  ]);
  const [poAction, setPOAction] = useState<'draft' | 'submit'>('submit');

  // Suggestions view
  const urgentSuggestions = PURCHASE_SUGGESTIONS.filter(s => s.urgency === 'urgent');
  const normalSuggestions = PURCHASE_SUGGESTIONS.filter(s => s.urgency === 'normal');

  const toggleSuggestion = (id: string) => {
    setSelectedSuggestions(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectedTotal = PURCHASE_SUGGESTIONS
    .filter(s => selectedSuggestions.has(s.itemId))
    .reduce((sum, s) => sum + s.estimatedCost, 0);

  const buildPOFromSuggestions = () => {
    if (selectedSuggestions.size === 0) { showToast('Select at least one item', 'error'); return; }
    const items = PURCHASE_SUGGESTIONS.filter(s => selectedSuggestions.has(s.itemId));
    setPOItems(items.map(s => ({
      itemName: s.itemName,
      category: s.category || 'General',
      qty: String(s.suggestedQty),
      unit: s.unit,
      unitCost: String(Math.round(s.estimatedCost / s.suggestedQty)),
      supplierId: '',
    })));
    setTab('create');
  };

  // PO item CRUD
  const addPOItem = () => setPOItems(prev => [...prev, { itemName: '', category: 'Proteins', qty: '', unit: 'kg', unitCost: '', supplierId: '' }]);
  const removePOItem = (idx: number) => setPOItems(prev => prev.filter((_, i) => i !== idx));
  const updatePOItem = (idx: number, field: keyof POItem, val: string) =>
    setPOItems(prev => prev.map((it, i) => i === idx ? { ...it, [field]: val } : it));

  const poTotal = poItems.reduce((s, i) => s + (Number(i.qty) * Number(i.unitCost) || 0), 0);

  const handleCreatePO = () => {
    if (!poSupplier) { showToast('Select a supplier', 'error'); return; }
    if (!expectedDelivery) { showToast('Set expected delivery date', 'error'); return; }
    const valid = poItems.filter(i => i.itemName).every(i => i.qty && i.unitCost);
    if (!poItems.some(i => i.itemName)) { showToast('Add at least one item', 'error'); return; }
    if (!valid) { showToast('Fill quantity and cost for each item', 'error'); return; }

    const newPO: PurchaseOrder = {
      id: `PO-2406-${String(orders.length + 1).padStart(3, '0')}`,
      supplier: poSupplier,
      status: poAction === 'draft' ? 'draft' : 'pending_approval',
      createdBy: currentUser.name,
      createdAt: new Date().toLocaleString('en-IN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }),
      expectedDelivery,
      items: poItems.filter(i => i.itemName).map(i => ({ name: i.itemName, qty: Number(i.qty), unit: i.unit, unitCost: Number(i.unitCost) })),
      notes: poNotes,
      total: poTotal,
    };
    setOrders(prev => [newPO, ...prev]);
    showToast(poAction === 'draft' ? `PO ${newPO.id} saved as draft` : `PO ${newPO.id} submitted for approval`, 'success');
    setPOSupplier(''); setExpectedDelivery(''); setPONotes('');
    setPOItems([{ itemName: '', category: 'Proteins', qty: '', unit: 'kg', unitCost: '', supplierId: '' }]);
    setTab('orders');
  };

  const handleStatusChange = (id: string, status: POStatus) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    const label = STATUS_CONFIG[status].label;
    showToast(`${id} → ${label}`, 'success');
  };

  const filteredOrders = orders.filter(o => filterStatus === 'all' || o.status === filterStatus);

  const TABS: { key: Tab; label: string }[] = [
    { key: 'suggestions', label: '💡 Suggestions' },
    { key: 'create', label: '+ Create PO' },
    { key: 'orders', label: `📋 Purchase Orders (${orders.length})` },
  ];

  return (
    <div>
      <PageHeader
        title="Purchase Orders"
        subtitle="Reorder suggestions, create POs, and track procurement"
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>}
        badge={{ label: `${urgentSuggestions.length} URGENT`, color: '#ef4444' }}
      />

      <PageContent>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: 0, marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: '0.625rem 1.25rem',
                background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                fontSize: '0.85rem', fontWeight: tab === t.key ? 700 : 500,
                color: tab === t.key ? '#60a5fa' : '#8892a4',
                borderBottom: `2px solid ${tab === t.key ? '#3b82f6' : 'transparent'}`,
                marginBottom: -1, transition: 'all 0.15s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── TAB: Suggestions ─────────────────────────────────── */}
        {tab === 'suggestions' && (
          <div>
            {/* KPI row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.625rem', marginBottom: '1.25rem' }}>
              {[
                { label: 'Urgent Items', val: urgentSuggestions.length, color: '#ef4444' },
                { label: 'Normal Reorder', val: normalSuggestions.length, color: '#f59e0b' },
                { label: 'Est. Total Cost', val: `₹${(PURCHASE_SUGGESTIONS.reduce((s, p) => s + p.estimatedCost, 0) / 1000).toFixed(0)}K`, color: '#3b82f6' },
                { label: 'Suppliers Needed', val: new Set(PURCHASE_SUGGESTIONS.map(p => p.supplier)).size, color: '#8b5cf6' },
              ].map(k => (
                <div key={k.label} style={{ background: `${k.color}10`, border: `1px solid ${k.color}25`, borderRadius: 9, padding: '0.75rem' }}>
                  <div style={{ fontWeight: 800, fontSize: '1.25rem', color: k.color }}>{k.val}</div>
                  <div style={{ fontSize: '0.72rem', color: '#8892a4' }}>{k.label}</div>
                </div>
              ))}
            </div>

            {selectedSuggestions.size > 0 && (
              <div style={{ padding: '0.75rem 1rem', marginBottom: '1rem', background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 9, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#60a5fa', fontWeight: 600, fontSize: '0.85rem' }}>
                  {selectedSuggestions.size} items selected · Est. ₹{selectedTotal.toLocaleString()}
                </span>
                <button className="btn-primary" style={{ fontSize: '0.8rem', padding: '0.35rem 0.875rem' }} onClick={buildPOFromSuggestions}>
                  Create PO from Selected →
                </button>
              </div>
            )}

            {urgentSuggestions.length > 0 && (
              <SuggestionGroup
                title="🔴 Urgent — Order Immediately"
                items={urgentSuggestions}
                color="#ef4444"
                selected={selectedSuggestions}
                onToggle={toggleSuggestion}
                onCreatePO={(s) => { setPOItems([{ itemName: s.itemName, category: s.category || 'General', qty: String(s.suggestedQty), unit: s.unit, unitCost: String(Math.round(s.estimatedCost / s.suggestedQty)), supplierId: '' }]); setPOSupplier(s.supplier); setTab('create'); }}
              />
            )}
            {normalSuggestions.length > 0 && (
              <SuggestionGroup
                title="🟡 Normal — Reorder Soon"
                items={normalSuggestions}
                color="#f59e0b"
                selected={selectedSuggestions}
                onToggle={toggleSuggestion}
                onCreatePO={(s) => { setPOItems([{ itemName: s.itemName, category: s.category || 'General', qty: String(s.suggestedQty), unit: s.unit, unitCost: String(Math.round(s.estimatedCost / s.suggestedQty)), supplierId: '' }]); setPOSupplier(s.supplier); setTab('create'); }}
              />
            )}
          </div>
        )}

        {/* ── TAB: Create PO ───────────────────────────────────── */}
        {tab === 'create' && (
          <div style={{ maxWidth: 780 }}>
            <h2 style={{ fontWeight: 800, fontSize: '1rem', color: '#e8eaf0', marginBottom: '1.25rem' }}>Create Purchase Order</h2>

            {/* PO header */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.875rem', marginBottom: '1.25rem' }}>
              <div>
                <label className="label">Supplier *</label>
                <select className="select-field" value={poSupplier} onChange={e => setPOSupplier(e.target.value)} style={{ width: '100%' }}>
                  <option value="">Select supplier…</option>
                  {SUPPLIERS.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Expected Delivery *</label>
                <input className="input-field" type="date" value={expectedDelivery} onChange={e => setExpectedDelivery(e.target.value)} />
              </div>
              <div>
                <label className="label">PO Date</label>
                <div style={{ padding: '0.5rem 0.75rem', borderRadius: 8, background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', fontSize: '0.875rem', color: '#8892a4' }}>
                  {new Date().toISOString().split('T')[0]}
                </div>
              </div>
            </div>

            {/* Supplier info */}
            {poSupplier && (() => { const sup = SUPPLIERS.find(s => s.name === poSupplier); return sup ? (
              <div style={{ padding: '0.625rem 1rem', marginBottom: '1rem', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 8, display: 'flex', gap: '1.5rem', fontSize: '0.8rem', color: '#8892a4' }}>
                <span>📞 {sup.contact}</span>
                <span>🏷 Specializes in: {sup.category}</span>
              </div>
            ) : null; })()}

            {/* Items table */}
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.625rem' }}>
                <label className="label" style={{ marginBottom: 0 }}>Order Items *</label>
                <button onClick={addPOItem} style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700, fontFamily: 'inherit' }}>+ Add Item</button>
              </div>

              {/* Column headers */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto auto 90px 90px auto', gap: '0.5rem', marginBottom: '0.375rem' }}>
                {['Item Name', 'Category', 'Qty', 'Unit', 'Unit Cost (₹)', 'Total (₹)', ''].map(h => (
                  <div key={h} style={{ fontSize: '0.68rem', color: '#4a5568', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</div>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {poItems.map((item, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto auto 90px 90px auto', gap: '0.5rem', alignItems: 'center' }}>
                    <input className="input-field" placeholder="Item name" value={item.itemName} onChange={e => updatePOItem(idx, 'itemName', e.target.value)} />
                    <select className="select-field" value={item.category} onChange={e => updatePOItem(idx, 'category', e.target.value)}>
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                    <input className="input-field" type="number" min="0" placeholder="Qty" style={{ width: 70 }} value={item.qty} onChange={e => updatePOItem(idx, 'qty', e.target.value)} />
                    <select className="select-field" style={{ width: 80 }} value={item.unit} onChange={e => updatePOItem(idx, 'unit', e.target.value)}>
                      <option>kg</option><option>litre</option><option>dozen</option><option>case</option><option>unit</option>
                    </select>
                    <input className="input-field" type="number" min="0" placeholder="0.00" value={item.unitCost} onChange={e => updatePOItem(idx, 'unitCost', e.target.value)} />
                    <div style={{ padding: '0.5rem 0.75rem', borderRadius: 8, background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', fontSize: '0.875rem', color: '#60a5fa', fontWeight: 700 }}>
                      {item.qty && item.unitCost ? `₹${(Number(item.qty) * Number(item.unitCost)).toLocaleString()}` : '—'}
                    </div>
                    {poItems.length > 1 ? (
                      <button onClick={() => removePOItem(idx)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    ) : <div />}
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div style={{ padding: '0.875rem 1rem', background: 'rgba(59,130,246,0.07)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 9, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.82rem', color: '#8892a4' }}>{poItems.filter(i => i.itemName).length} items</div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#60a5fa' }}>Total: ₹{poTotal.toLocaleString()}</div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label className="label">Notes / Terms</label>
              <textarea className="input-field" style={{ resize: 'vertical', minHeight: 60 }} value={poNotes} onChange={e => setPONotes(e.target.value)} placeholder="Delivery terms, special instructions…" />
            </div>

            <div style={{ display: 'flex', gap: '0.625rem', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setTab('suggestions')}>← Back</button>
              <button
                className="btn-secondary"
                onClick={() => { setPOAction('draft'); handleCreatePO(); }}
              >
                Save as Draft
              </button>
              <button
                className="btn-primary"
                onClick={() => { setPOAction('submit'); handleCreatePO(); }}
              >
                Submit for Approval
              </button>
            </div>
          </div>
        )}

        {/* ── TAB: Purchase Orders ─────────────────────────────── */}
        {tab === 'orders' && (
          <div>
            {/* Status filter */}
            <div style={{ display: 'flex', gap: '0.375rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              <button onClick={() => setFilterStatus('all')} style={chipStyle(filterStatus === 'all', '#8892a4')}>All ({orders.length})</button>
              {(Object.entries(STATUS_CONFIG) as [POStatus, typeof STATUS_CONFIG[POStatus]][]).map(([key, cfg]) => (
                <button key={key} onClick={() => setFilterStatus(key)} style={chipStyle(filterStatus === key, cfg.color)}>
                  {cfg.label} ({orders.filter(o => o.status === key).length})
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {filteredOrders.map(order => {
                const cfg = STATUS_CONFIG[order.status];
                return (
                  <div key={order.id} style={{
                    padding: '1.25rem',
                    background: 'var(--color-bg-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 12,
                    borderLeft: `3px solid ${cfg.color}`,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <code style={{ fontSize: '0.82rem', color: '#60a5fa', background: 'rgba(59,130,246,0.1)', padding: '0.2rem 0.5rem', borderRadius: 5 }}>{order.id}</code>
                        <span style={{ padding: '0.2rem 0.625rem', borderRadius: 999, background: cfg.bg, color: cfg.color, fontSize: '0.7rem', fontWeight: 700 }}>{cfg.label}</span>
                      </div>
                      <div style={{ textAlign: 'right', fontSize: '0.72rem', color: '#4a5568' }}>
                        <div>Created: {order.createdAt}</div>
                        <div>Expected: {order.expectedDelivery}</div>
                      </div>
                    </div>

                    <div style={{ fontWeight: 700, color: '#e8eaf0', fontSize: '0.9rem', marginBottom: '0.375rem' }}>{order.supplier}</div>

                    <div style={{ fontSize: '0.8rem', color: '#8892a4', marginBottom: '0.625rem' }}>
                      {order.items.map((i, idx) => (
                        <span key={idx}>{i.name} {i.qty}{i.unit}
                          {idx < order.items.length - 1 ? ' · ' : ''}
                        </span>
                      ))}
                    </div>

                    {order.notes && (
                      <div style={{ fontSize: '0.78rem', color: '#4a5568', marginBottom: '0.625rem', fontStyle: 'italic' }}>📝 {order.notes}</div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ fontWeight: 800, fontSize: '1rem', color: '#60a5fa' }}>₹{order.total.toLocaleString()}</span>
                        <span style={{ fontSize: '0.72rem', color: '#4a5568', marginLeft: 8 }}>by {order.createdBy}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {order.status === 'draft' && (
                          <button className="btn-primary" style={{ fontSize: '0.75rem', padding: '0.25rem 0.7rem' }} onClick={() => handleStatusChange(order.id, 'pending_approval')}>Submit for Approval</button>
                        )}
                        {order.status === 'pending_approval' && (
                          <>
                            <button className="btn-success" style={{ fontSize: '0.75rem', padding: '0.25rem 0.7rem' }} onClick={() => handleStatusChange(order.id, 'approved')}>✓ Approve</button>
                            <button className="btn-danger" style={{ fontSize: '0.75rem', padding: '0.25rem 0.7rem' }} onClick={() => handleStatusChange(order.id, 'cancelled')}>✕ Reject</button>
                          </>
                        )}
                        {order.status === 'approved' && (
                          <button className="btn-primary" style={{ fontSize: '0.75rem', padding: '0.25rem 0.7rem' }} onClick={() => handleStatusChange(order.id, 'sent')}>Mark as Sent to Supplier</button>
                        )}
                        {order.status === 'sent' && (
                          <button className="btn-success" style={{ fontSize: '0.75rem', padding: '0.25rem 0.7rem' }} onClick={() => handleStatusChange(order.id, 'received')}>✓ Mark Received</button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredOrders.length === 0 && (
                <div style={{ padding: '3rem', textAlign: 'center', color: '#4a5568' }}>No orders found</div>
              )}
            </div>
          </div>
        )}
      </PageContent>
    </div>
  );
}

function chipStyle(active: boolean, color: string): React.CSSProperties {
  return {
    padding: '0.35rem 0.875rem', borderRadius: 8, fontSize: '0.78rem', fontWeight: 600,
    cursor: 'pointer', fontFamily: 'inherit',
    background: active ? `${color}15` : 'var(--color-bg-elevated)',
    border: `1px solid ${active ? color + '40' : 'var(--color-border)'}`,
    color: active ? color : '#8892a4',
  };
}

function SuggestionGroup({
  title, items, color, selected, onToggle, onCreatePO,
}: {
  title: string;
  items: typeof PURCHASE_SUGGESTIONS;
  color: string;
  selected: Set<string>;
  onToggle: (id: string) => void;
  onCreatePO: (s: typeof PURCHASE_SUGGESTIONS[0]) => void;
}) {
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <h3 style={{ fontWeight: 700, fontSize: '0.82rem', color, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.625rem' }}>{title}</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {items.map(s => {
          const isSelected = selected.has(s.itemId);
          return (
            <div key={s.itemId} style={{
          display: 'flex', alignItems: 'center', gap: '0.875rem',
          padding: '0.875rem 1rem',
          background: isSelected ? `${color}0c` : 'var(--color-bg-card)',
          border: `1px solid ${isSelected ? color + '30' : 'var(--color-border)'}`,
          borderRadius: 10, cursor: 'pointer',
          transition: 'all 0.15s',
        }} onClick={() => onToggle(s.itemId)}>
              {/* Checkbox */}
              <div style={{
                width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                border: `2px solid ${isSelected ? color : '#2d3748'}`,
                background: isSelected ? color : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {isSelected && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
              </div>


              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, color: '#e8eaf0', fontSize: '0.9rem' }}>{s.itemName}</div>
                <div style={{ fontSize: '0.72rem', color: '#8892a4', marginTop: 1 }}>
                  Supplier: {s.supplier} · Need: {s.suggestedQty} {s.unit} · Current stock low
                </div>
              </div>

              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontWeight: 700, color: '#60a5fa', fontSize: '0.9rem' }}>₹{s.estimatedCost.toLocaleString()}</div>
                <div style={{ fontSize: '0.7rem', color: '#4a5568' }}>est. cost</div>
              </div>

              <button
                className="btn-primary"
                style={{ fontSize: '0.72rem', padding: '0.3rem 0.625rem', flexShrink: 0 }}
                onClick={e => { e.stopPropagation(); onCreatePO(s); }}
              >
                Create PO
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
