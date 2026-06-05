import { useState } from 'react';
import { STOCK_ITEMS, CATEGORIES, BRANCHES, type User, type Screen } from '../data';
import { PageHeader, PageContent, StockBadge, SearchBar, StockProgressBar } from './shared';

interface Props {
  currentUser: User;
  navigateTo: (s: Screen) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

interface ReceivedItem {
  name: string;
  category: string;
  qty: string;
  unit: string;
  batch: string;
  expiry: string;
  cost: string;
}

export function WarehouseStock({ navigateTo, showToast }: Props) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState<typeof STOCK_ITEMS[0] | null>(null);

  // Receive Stock form state
  const [supplier, setSupplier] = useState('');
  const [poNumber, setPONumber] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(new Date().toISOString().split('T')[0]);
  const [receivedItems, setReceivedItems] = useState<ReceivedItem[]>([
    { name: '', category: 'Proteins', qty: '', unit: 'kg', batch: '', expiry: '', cost: '' },
  ]);
  const [receiveNotes, setReceiveNotes] = useState('');

  // Adjust form
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustReason, setAdjustReason] = useState('physical_count');

  const warehouseItems = STOCK_ITEMS.filter(i => i.location === 'warehouse');
  const filtered = warehouseItems.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.batch.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'all' || item.category === category;
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchSearch && matchCat && matchStatus;
  });

  const counts = {
    ok: warehouseItems.filter(i => i.status === 'ok').length,
    low: warehouseItems.filter(i => i.status === 'low').length,
    critical: warehouseItems.filter(i => i.status === 'critical').length,
    overstock: warehouseItems.filter(i => i.status === 'overstock').length,
  };
  const totalValue = warehouseItems.reduce((sum, i) => sum + i.quantity * i.cost, 0);
  const expiringItems = warehouseItems.filter(i => {
    const diff = (new Date(i.expiry).getTime() - Date.now()) / 86400000;
    return diff >= 0 && diff <= 5;
  });

  const addReceivedItem = () =>
    setReceivedItems(prev => [...prev, { name: '', category: 'Proteins', qty: '', unit: 'kg', batch: '', expiry: '', cost: '' }]);
  const removeReceivedItem = (idx: number) =>
    setReceivedItems(prev => prev.filter((_, i) => i !== idx));
  const updateReceivedItem = (idx: number, field: keyof ReceivedItem, val: string) =>
    setReceivedItems(prev => prev.map((item, i) => i === idx ? { ...item, [field]: val } : item));

  const handleReceiveSubmit = () => {
    if (!supplier) { showToast('Please enter supplier name', 'error'); return; }
    const valid = receivedItems.every(i => i.name && i.qty && i.batch && i.expiry);
    if (!valid) { showToast('Please complete all item details', 'error'); return; }
    const totalQty = receivedItems.reduce((s, i) => s + Number(i.qty), 0);
    showToast(`✅ Stock received: ${receivedItems.length} item(s), ${totalQty} units from ${supplier}`, 'success');
    setShowReceiveModal(false);
    setSupplier(''); setPONumber(''); setReceiveNotes('');
    setReceivedItems([{ name: '', category: 'Proteins', qty: '', unit: 'kg', batch: '', expiry: '', cost: '' }]);
  };

  const handleAdjust = () => {
    if (!adjustQty) { showToast('Enter adjusted quantity', 'error'); return; }
    showToast(`Stock adjusted for ${showAdjustModal?.name}: ${adjustQty} ${showAdjustModal?.unit}`, 'success');
    setShowAdjustModal(null);
    setAdjustQty('');
  };

  return (
    <div>
      <PageHeader
        title="Main Warehouse Stock"
        subtitle="Central inventory — all quantities in base units"
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>}
        badge={{ label: 'MAIN WAREHOUSE', color: '#3b82f6' }}
      >
        <button className="btn-primary" onClick={() => setShowReceiveModal(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Receive Stock
        </button>
        <button className="btn-secondary" onClick={() => navigateTo('transfer')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>
          Transfer
        </button>
      </PageHeader>

      <PageContent>
        {/* Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.625rem', marginBottom: '1rem' }}>
          <SummaryChip label="Total Items" value={warehouseItems.length} color="#3b82f6" />
          <SummaryChip label="In Stock" value={counts.ok} color="#10b981" />
          <SummaryChip label="Low Stock" value={counts.low} color="#f59e0b" />
          <SummaryChip label="Critical" value={counts.critical} color="#ef4444" />
          <SummaryChip label="Overstock" value={counts.overstock} color="#8b5cf6" />
          <SummaryChip label="Stock Value" value={`₹${(totalValue / 1000).toFixed(0)}K`} color="#06b6d4" />
        </div>

        {/* Expiry Warning */}
        {expiringItems.length > 0 && (
          <div style={{
            background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
            borderRadius: 10, padding: '0.875rem 1rem', marginBottom: '1rem',
            display: 'flex', alignItems: 'center', gap: '0.75rem',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            <div>
              <span style={{ fontWeight: 700, color: '#fbbf24', fontSize: '0.85rem' }}>
                {expiringItems.length} item{expiringItems.length > 1 ? 's' : ''} expiring within 5 days:&nbsp;
              </span>
              <span style={{ color: '#8892a4', fontSize: '0.8rem' }}>
                {expiringItems.map(i => `${i.name} (${i.expiry})`).join(', ')}
              </span>
            </div>
          </div>
        )}

        {/* Filters */}
        <div style={{ display: 'flex', gap: '0.625rem', marginBottom: '0.875rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name, batch…" />
          <select className="select-field" style={{ width: 'auto' }} value={category} onChange={e => setCategory(e.target.value)}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="select-field" style={{ width: 'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="ok">In Stock</option>
            <option value="low">Low Stock</option>
            <option value="critical">Critical</option>
            <option value="overstock">Overstock</option>
          </select>
          <span style={{ color: '#4a5568', fontSize: '0.75rem', marginLeft: 'auto' }}>{filtered.length} items</span>
        </div>

        {/* Table */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Item Name</th><th>Category</th><th>Batch #</th><th>Quantity</th>
                <th>Unit</th><th>Min / Max</th><th>Level</th><th>Status</th>
                <th>Cost / Unit</th><th>Expiry</th><th>Last Updated</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => {
                const isExpiringSoon = (() => {
                  const diff = (new Date(item.expiry).getTime() - Date.now()) / 86400000;
                  return diff >= 0 && diff <= 5;
                })();
                return (
                  <tr key={item.id}>
                    <td><div style={{ fontWeight: 600, color: '#e8eaf0' }}>{item.name}</div></td>
                    <td><span style={{ color: '#8892a4', fontSize: '0.8rem' }}>{item.category}</span></td>
                    <td><code style={{ fontSize: '0.75rem', color: '#60a5fa', background: 'rgba(59,130,246,0.1)', padding: '0.1rem 0.35rem', borderRadius: 4 }}>{item.batch}</code></td>
                    <td>
                      <span style={{ fontWeight: 700, color: item.status === 'critical' ? '#f87171' : item.status === 'low' ? '#fbbf24' : '#e8eaf0', fontSize: '1rem' }}>
                        {item.quantity}
                      </span>
                    </td>
                    <td style={{ color: '#8892a4' }}>{item.unit}</td>
                    <td style={{ color: '#4a5568', fontSize: '0.8rem' }}>{item.minQty} / {item.maxQty}</td>
                    <td><StockProgressBar qty={item.quantity} minQty={item.minQty} maxQty={item.maxQty} /></td>
                    <td><StockBadge status={item.status} qty={item.quantity} minQty={item.minQty} /></td>
                    <td style={{ color: '#8892a4' }}>₹{item.cost}</td>
                    <td>
                      <span style={{ color: isExpiringSoon ? '#fbbf24' : '#8892a4', fontWeight: isExpiringSoon ? 700 : 400, fontSize: '0.8rem' }}>
                        {isExpiringSoon && '⚠ '}{item.expiry}
                      </span>
                    </td>
                    <td style={{ color: '#4a5568', fontSize: '0.8rem' }}>{item.lastUpdated}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          className="btn-secondary"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.72rem' }}
                          onClick={() => { setAdjustQty(String(item.quantity)); setShowAdjustModal(item); }}
                        >
                          Adjust
                        </button>
                        <button
                          className="btn-primary"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.72rem' }}
                          onClick={() => navigateTo('transfer')}
                        >
                          Transfer
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={12} style={{ textAlign: 'center', color: '#4a5568', padding: '2rem' }}>No items found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </PageContent>

      {/* ── Receive Stock Modal ─────────────────────────────────────── */}
      {showReceiveModal && (
        <div className="modal-overlay" onClick={() => setShowReceiveModal(false)}>
          <div className="modal-box" style={{ maxWidth: 680, maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h2 style={{ fontWeight: 800, fontSize: '1.05rem', color: '#e8eaf0' }}>Receive Stock from Supplier</h2>
                <p style={{ fontSize: '0.78rem', color: '#8892a4', marginTop: 2 }}>Record incoming delivery into Main Warehouse</p>
              </div>
              <button onClick={() => setShowReceiveModal(false)} style={{ background: 'none', border: 'none', color: '#8892a4', cursor: 'pointer' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            {/* Delivery info */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.875rem', marginBottom: '1.25rem' }}>
              <div>
                <label className="label">Supplier Name *</label>
                <input className="input-field" placeholder="e.g. Rajan Meats" value={supplier} onChange={e => setSupplier(e.target.value)} />
              </div>
              <div>
                <label className="label">PO / Invoice #</label>
                <input className="input-field" placeholder="e.g. PO-2406-019" value={poNumber} onChange={e => setPONumber(e.target.value)} />
              </div>
              <div>
                <label className="label">Delivery Date</label>
                <input className="input-field" type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} />
              </div>
            </div>

            {/* Items */}
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.625rem' }}>
                <label className="label" style={{ marginBottom: 0 }}>Items Received *</label>
                <button onClick={addReceivedItem} style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700, fontFamily: 'inherit' }}>
                  + Add Item
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {/* Header row */}
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr auto auto 1fr 1fr 1fr auto', gap: '0.5rem' }}>
                  {['Item Name', 'Category', 'Qty', 'Unit', 'Batch #', 'Expiry', 'Cost/Unit (₹)', ''].map(h => (
                    <div key={h} style={{ fontSize: '0.68rem', color: '#4a5568', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</div>
                  ))}
                </div>
                {receivedItems.map((item, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr auto auto 1fr 1fr 1fr auto', gap: '0.5rem', alignItems: 'center' }}>
                    <input className="input-field" placeholder="Item name" value={item.name} onChange={e => updateReceivedItem(idx, 'name', e.target.value)} />
                    <select className="select-field" value={item.category} onChange={e => updateReceivedItem(idx, 'category', e.target.value)}>
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                    <input className="input-field" type="number" min="0" placeholder="0" style={{ width: 70 }} value={item.qty} onChange={e => updateReceivedItem(idx, 'qty', e.target.value)} />
                    <select className="select-field" style={{ width: 80 }} value={item.unit} onChange={e => updateReceivedItem(idx, 'unit', e.target.value)}>
                      <option>kg</option><option>litre</option><option>dozen</option><option>case</option><option>unit</option>
                    </select>
                    <input className="input-field" placeholder="BCH-001" value={item.batch} onChange={e => updateReceivedItem(idx, 'batch', e.target.value)} />
                    <input className="input-field" type="date" value={item.expiry} onChange={e => updateReceivedItem(idx, 'expiry', e.target.value)} />
                    <input className="input-field" type="number" min="0" placeholder="0.00" value={item.cost} onChange={e => updateReceivedItem(idx, 'cost', e.target.value)} />
                    {receivedItems.length > 1 ? (
                      <button onClick={() => removeReceivedItem(idx)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    ) : <div />}
                  </div>
                ))}
              </div>
            </div>

            {/* Total preview */}
            {receivedItems.some(i => i.qty && i.cost) && (
              <div style={{ padding: '0.625rem 1rem', background: 'rgba(59,130,246,0.07)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 8, marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#8892a4', fontSize: '0.82rem' }}>{receivedItems.filter(i => i.name).length} items</span>
                <span style={{ fontWeight: 700, color: '#60a5fa' }}>
                  Est. Total: ₹{receivedItems.reduce((s, i) => s + (Number(i.qty) * Number(i.cost) || 0), 0).toLocaleString()}
                </span>
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label className="label">Notes / Remarks</label>
              <textarea className="input-field" style={{ resize: 'vertical', minHeight: 56 }} value={receiveNotes} onChange={e => setReceiveNotes(e.target.value)} placeholder="e.g. Partial delivery, 2 bags damaged on arrival" />
            </div>

            <div style={{ display: 'flex', gap: '0.625rem', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setShowReceiveModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleReceiveSubmit}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 11 12 14 22 4"/></svg>
                Confirm Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Adjust Stock Modal ──────────────────────────────────────── */}
      {showAdjustModal && (
        <div className="modal-overlay" onClick={() => setShowAdjustModal(null)}>
          <div className="modal-box" style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontWeight: 800, fontSize: '1rem', color: '#e8eaf0' }}>Adjust Stock</h2>
              <button onClick={() => setShowAdjustModal(null)} style={{ background: 'none', border: 'none', color: '#8892a4', cursor: 'pointer' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div style={{ marginBottom: '0.875rem', padding: '0.75rem', background: 'var(--color-bg-elevated)', borderRadius: 9, border: '1px solid var(--color-border)' }}>
              <div style={{ fontWeight: 700, color: '#e8eaf0' }}>{showAdjustModal.name}</div>
              <div style={{ fontSize: '0.78rem', color: '#8892a4', marginTop: 2 }}>
                Current: <strong style={{ color: '#60a5fa' }}>{showAdjustModal.quantity} {showAdjustModal.unit}</strong> · Batch: {showAdjustModal.batch}
              </div>
            </div>
            <div style={{ marginBottom: '0.875rem' }}>
              <label className="label">New Physical Count ({showAdjustModal.unit})</label>
              <input className="input-field" type="number" min="0" value={adjustQty} onChange={e => setAdjustQty(e.target.value)} />
              {adjustQty && (
                <div style={{ marginTop: 6, fontSize: '0.78rem', color: Number(adjustQty) < showAdjustModal.quantity ? '#f87171' : '#34d399' }}>
                  {Number(adjustQty) < showAdjustModal.quantity
                    ? `▼ Decrease by ${showAdjustModal.quantity - Number(adjustQty)} ${showAdjustModal.unit}`
                    : Number(adjustQty) > showAdjustModal.quantity
                      ? `▲ Increase by ${Number(adjustQty) - showAdjustModal.quantity} ${showAdjustModal.unit}`
                      : '✓ No change'}
                </div>
              )}
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label className="label">Reason</label>
              <select className="select-field" style={{ width: '100%' }} value={adjustReason} onChange={e => setAdjustReason(e.target.value)}>
                <option value="physical_count">Physical Count Correction</option>
                <option value="damage">Damaged / Unusable</option>
                <option value="expired">Expired</option>
                <option value="theft">Theft / Loss</option>
                <option value="supplier_error">Supplier Error</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.625rem', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setShowAdjustModal(null)}>Cancel</button>
              <button className="btn-primary" onClick={handleAdjust}>Save Adjustment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryChip({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div style={{ background: `${color}10`, border: `1px solid ${color}25`, borderRadius: 9, padding: '0.625rem 0.875rem' }}>
      <div style={{ fontWeight: 800, fontSize: '1.1rem', color, marginBottom: 1 }}>{value}</div>
      <div style={{ fontSize: '0.72rem', color: '#8892a4', fontWeight: 500 }}>{label}</div>
    </div>
  );
}
