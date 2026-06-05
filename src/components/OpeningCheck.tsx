import { useState } from 'react';
import { BRANCHES, STOCK_ITEMS, type User, type Screen } from '../data';
import { PageHeader, PageContent } from './shared';

interface Props {
  currentUser: User;
  navigateTo: (s: Screen) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

type Step = 'setup' | 'count' | 'review' | 'done';

interface CheckItem {
  id: string;
  itemName: string;
  category: string;
  expected: number;
  actual: string;
  unit: string;
}

const DEFAULT_ITEMS: Omit<CheckItem, 'actual'>[] = [
  { id: 'oc1', itemName: 'Chicken Breast', category: 'Proteins', expected: 12, unit: 'kg' },
  { id: 'oc2', itemName: 'Mutton Leg', category: 'Proteins', expected: 5, unit: 'kg' },
  { id: 'oc3', itemName: 'Onions', category: 'Vegetables', expected: 22, unit: 'kg' },
  { id: 'oc4', itemName: 'Tomatoes', category: 'Vegetables', expected: 6, unit: 'kg' },
  { id: 'oc5', itemName: 'Spinach', category: 'Vegetables', expected: 3, unit: 'kg' },
  { id: 'oc6', itemName: 'Basmati Rice', category: 'Grains', expected: 45, unit: 'kg' },
  { id: 'oc7', itemName: 'Wheat Flour', category: 'Grains', expected: 20, unit: 'kg' },
  { id: 'oc8', itemName: 'Fresh Milk', category: 'Dairy', expected: 15, unit: 'litre' },
  { id: 'oc9', itemName: 'Butter', category: 'Dairy', expected: 3, unit: 'kg' },
  { id: 'oc10', itemName: 'Eggs', category: 'Proteins', expected: 10, unit: 'dozen' },
  { id: 'oc11', itemName: 'Refined Oil', category: 'Oils', expected: 8, unit: 'litre' },
  { id: 'oc12', itemName: 'Ghee', category: 'Oils', expected: 2, unit: 'kg' },
];

function getStatus(expected: number, actual: string): 'ok' | 'low' | 'critical' | 'unchecked' {
  const val = parseFloat(actual);
  if (isNaN(val) || actual === '') return 'unchecked';
  const ratio = val / expected;
  if (ratio >= 0.9) return 'ok';
  if (ratio >= 0.5) return 'low';
  return 'critical';
}

const STATUS_CONFIG = {
  ok: { label: 'OK', color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)', icon: '✓' },
  low: { label: 'Low', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)', icon: '⚠' },
  critical: { label: 'Critical', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)', icon: '✗' },
  unchecked: { label: '—', color: '#4a5568', bg: 'var(--color-bg-card)', border: 'var(--color-border)', icon: '?' },
};

const CATEGORIES = ['All', 'Proteins', 'Vegetables', 'Grains', 'Dairy', 'Oils'];

export function OpeningCheck({ currentUser, showToast, navigateTo }: Props) {
  const [step, setStep] = useState<Step>('setup');
  const [branch, setBranch] = useState(
    currentUser.branch || BRANCHES.filter(b => b.type === 'branch')[0]?.name || 'Branch 1 – City Centre'
  );
  const [checkedBy, setCheckedBy] = useState(currentUser.name);
  const [checkDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkTime] = useState(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
  const [items, setItems] = useState<CheckItem[]>(DEFAULT_ITEMS.map(i => ({ ...i, actual: '' })));
  const [activeCategory, setActiveCategory] = useState('All');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateActual = (id: string, val: string) =>
    setItems(prev => prev.map(i => i.id === id ? { ...i, actual: val } : i));

  const filtered = activeCategory === 'All' ? items : items.filter(i => i.category === activeCategory);
  const checkedCount = items.filter(i => i.actual !== '').length;
  const progress = Math.round((checkedCount / items.length) * 100);

  const okItems = items.filter(i => getStatus(i.expected, i.actual) === 'ok');
  const lowItems = items.filter(i => getStatus(i.expected, i.actual) === 'low');
  const criticalItems = items.filter(i => getStatus(i.expected, i.actual) === 'critical');
  const uncheckedItems = items.filter(i => getStatus(i.expected, i.actual) === 'unchecked');
  const issueItems = [...lowItems, ...criticalItems];

  const handleStartCount = () => {
    if (!checkedBy) { showToast('Enter the name of the person checking', 'error'); return; }
    setStep('count');
  };

  const handleFinishCount = () => {
    if (checkedCount === 0) { showToast('Please count at least one item', 'error'); return; }
    setStep('review');
  };

  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStep('done');
      if (issueItems.length > 0) {
        showToast(`Check complete — ${issueItems.length} items need attention`, 'warning');
      } else {
        showToast('Opening check complete — all clear! 🎉', 'success');
      }
    }, 800);
  };

  const handleReset = () => {
    setStep('setup');
    setItems(DEFAULT_ITEMS.map(i => ({ ...i, actual: '' })));
    setNotes('');
    setActiveCategory('All');
  };

  // ── STEP 1: SETUP ──────────────────────────────────────────────────────────
  if (step === 'setup') {
    return (
      <div>
        <PageHeader
          title="Opening Stock Check"
          subtitle="Pre-service verification — complete before restaurant opens"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>}
        />
        <PageContent>
          <div style={{ maxWidth: 560, margin: '2rem auto' }}>
            {/* Steps indicator */}
            <StepsBar current={0} />

            <div className="card" style={{ padding: '2rem', marginTop: '1.5rem' }}>
              <h2 style={{ fontWeight: 800, fontSize: '1.05rem', color: '#e8eaf0', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, color: '#60a5fa', flexShrink: 0 }}>1</span>
                Setup Check Session
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label className="label">Branch *</label>
                  <select className="select-field" value={branch} onChange={e => setBranch(e.target.value)} style={{ width: '100%' }}>
                    {BRANCHES.filter(b => b.type === 'branch').map(b => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                  <div>
                    <label className="label">Date</label>
                    <div style={{ padding: '0.5rem 0.75rem', borderRadius: 8, background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', fontSize: '0.875rem', color: '#8892a4' }}>
                      {checkDate}
                    </div>
                  </div>
                  <div>
                    <label className="label">Time</label>
                    <div style={{ padding: '0.5rem 0.75rem', borderRadius: 8, background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', fontSize: '0.875rem', color: '#8892a4' }}>
                      {checkTime}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="label">Checked By *</label>
                  <input className="input-field" value={checkedBy} onChange={e => setCheckedBy(e.target.value)} placeholder="Your name" />
                </div>

                <div style={{ padding: '0.875rem', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 9 }}>
                  <div style={{ fontWeight: 600, color: '#60a5fa', fontSize: '0.82rem', marginBottom: 4 }}>📋 This check covers {items.length} items</div>
                  <div style={{ fontSize: '0.78rem', color: '#8892a4' }}>
                    {CATEGORIES.slice(1).map(cat => `${cat}: ${items.filter(i => i.category === cat).length}`).join(' · ')}
                  </div>
                </div>

                <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }} onClick={handleStartCount}>
                  Start Physical Count →
                </button>
              </div>
            </div>
          </div>
        </PageContent>
      </div>
    );
  }

  // ── STEP 2: COUNT ──────────────────────────────────────────────────────────
  if (step === 'count') {
    return (
      <div>
        <PageHeader
          title="Opening Stock Check"
          subtitle={`${branch} · ${checkDate} · ${checkTime}`}
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>}
          badge={{ label: `${progress}% DONE`, color: progress === 100 ? '#10b981' : '#3b82f6' }}
        >
          <button className="btn-secondary" onClick={() => setStep('setup')}>← Back</button>
          <button className="btn-primary" onClick={handleFinishCount}>
            Review Results →
          </button>
        </PageHeader>

        <PageContent>
          <StepsBar current={1} />

          {/* Progress */}
          <div style={{ padding: '0.875rem 1rem', marginTop: '1rem', marginBottom: '1rem', background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontWeight: 600, fontSize: '0.82rem', color: '#e8eaf0' }}>Progress</span>
              <span style={{ fontSize: '0.78rem', color: '#8892a4' }}>{checkedCount} / {items.length} items counted</span>
            </div>
            <div className="progress-bar" style={{ height: 8 }}>
              <div className="progress-fill" style={{ width: `${progress}%`, background: progress === 100 ? '#10b981' : '#3b82f6', transition: 'width 0.3s' }} />
            </div>
          </div>

          {/* Category filter */}
          <div style={{ display: 'flex', gap: '0.375rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)}
                style={{
                  padding: '0.35rem 0.75rem', borderRadius: 7, fontSize: '0.78rem', fontWeight: 600,
                  cursor: 'pointer', fontFamily: 'inherit',
                  background: activeCategory === cat ? 'rgba(59,130,246,0.15)' : 'var(--color-bg-elevated)',
                  border: `1px solid ${activeCategory === cat ? 'rgba(59,130,246,0.3)' : 'var(--color-border)'}`,
                  color: activeCategory === cat ? '#60a5fa' : '#8892a4',
                }}
              >
                {cat} ({(cat === 'All' ? items : items.filter(i => i.category === cat)).filter(i => i.actual !== '').length}/{cat === 'All' ? items.length : items.filter(i => i.category === cat).length})
              </button>
            ))}
          </div>

          {/* Item cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.75rem' }}>
            {filtered.map(item => {
              const st = getStatus(item.expected, item.actual);
              const cfg = STATUS_CONFIG[st];
              return (
                <div key={item.id} style={{
                  padding: '1rem',
                  background: cfg.bg,
                  border: `1px solid ${cfg.border}`,
                  borderRadius: 10,
                  transition: 'all 0.15s',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.625rem' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: '#e8eaf0', fontSize: '0.9rem' }}>{item.itemName}</div>
                      <div style={{ fontSize: '0.7rem', color: '#8892a4' }}>{item.category}</div>
                    </div>
                    {st !== 'unchecked' && (
                      <span style={{ color: cfg.color, fontWeight: 800, fontSize: '0.8rem' }}>{cfg.icon} {cfg.label}</span>
                    )}
                  </div>

                  <div style={{ fontSize: '0.72rem', color: '#4a5568', marginBottom: '0.5rem' }}>
                    Expected: <strong style={{ color: '#8892a4' }}>{item.expected} {item.unit}</strong>
                  </div>

                  <div style={{ display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                    <input
                      className="input-field"
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="Physical count"
                      value={item.actual}
                      onChange={e => updateActual(item.id, e.target.value)}
                      style={{ fontWeight: 700, fontSize: '1rem', textAlign: 'center', flex: 1 }}
                      autoFocus={false}
                    />
                    <span style={{ color: '#8892a4', fontSize: '0.8rem', flexShrink: 0, minWidth: 30 }}>{item.unit}</span>
                  </div>

                  {st !== 'unchecked' && item.actual !== '' && (
                    <div style={{ fontSize: '0.72rem', marginTop: 5, color: cfg.color }}>
                      {parseFloat(item.actual) < item.expected
                        ? `▼ ${(item.expected - parseFloat(item.actual)).toFixed(1)} ${item.unit} below expected`
                        : `✓ ${parseFloat(item.actual) === item.expected ? 'Exact match' : `${(parseFloat(item.actual) - item.expected).toFixed(1)} ${item.unit} extra`}`}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end', gap: '0.625rem' }}>
            <button className="btn-secondary" onClick={() => setStep('setup')}>← Back to Setup</button>
            <button className="btn-primary" onClick={handleFinishCount}>
              Review Results →
            </button>
          </div>
        </PageContent>
      </div>
    );
  }

  // ── STEP 3: REVIEW ─────────────────────────────────────────────────────────
  if (step === 'review') {
    return (
      <div>
        <PageHeader
          title="Opening Stock Check — Review"
          subtitle={`${branch} · ${checkDate} · Checked by ${checkedBy}`}
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>}
        >
          <button className="btn-secondary" onClick={() => setStep('count')}>← Edit Counts</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? '⏳ Submitting…' : '✓ Submit & Complete'}
          </button>
        </PageHeader>

        <PageContent>
          <StepsBar current={2} />

          {/* Summary cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem', marginTop: '1rem', marginBottom: '1.25rem' }}>
            <SummaryCard count={okItems.length} label="All Clear" color="#10b981" />
            <SummaryCard count={lowItems.length} label="Low Stock" color="#f59e0b" />
            <SummaryCard count={criticalItems.length} label="Critical" color="#ef4444" />
            <SummaryCard count={uncheckedItems.length} label="Not Checked" color="#4a5568" />
          </div>

          {/* Issues first */}
          {criticalItems.length > 0 && (
            <ReviewSection title="🔴 Critical Items" color="#ef4444" items={criticalItems} />
          )}
          {lowItems.length > 0 && (
            <ReviewSection title="🟡 Low Stock Items" color="#f59e0b" items={lowItems} />
          )}
          {uncheckedItems.length > 0 && (
            <ReviewSection title="⬜ Not Counted" color="#4a5568" items={uncheckedItems} />
          )}
          {okItems.length > 0 && (
            <ReviewSection title="✅ All Clear Items" color="#10b981" items={okItems} collapsed />
          )}

          <div style={{ marginTop: '1.25rem' }}>
            <label className="label">Check Notes</label>
            <textarea
              className="input-field"
              style={{ resize: 'vertical', minHeight: 72 }}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any remarks about this opening check… (e.g., items delayed, delivery expected)"
            />
          </div>

          {issueItems.length > 0 && (
            <div style={{ marginTop: '0.875rem', padding: '0.875rem 1rem', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 9, fontSize: '0.82rem', color: '#fbbf24' }}>
              ⚠ Submitting will auto-alert the Operations Manager about {issueItems.length} item{issueItems.length > 1 ? 's' : ''} below minimum level.
            </div>
          )}

          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.625rem', justifyContent: 'flex-end' }}>
            <button className="btn-secondary" onClick={() => setStep('count')}>← Edit Counts</button>
            <button className="btn-primary" onClick={handleSubmit} disabled={submitting} style={{ minWidth: 160, justifyContent: 'center' }}>
              {submitting ? '⏳ Submitting…' : '✓ Submit & Complete'}
            </button>
          </div>
        </PageContent>
      </div>
    );
  }

  // ── STEP 4: DONE ───────────────────────────────────────────────────────────
  return (
    <div>
      <PageHeader
        title="Opening Stock Check"
        subtitle="Check completed"
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 11 12 14 22 4"/></svg>}
      />
      <PageContent>
        <StepsBar current={3} />
        <div style={{ maxWidth: 500, margin: '2rem auto', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>
            {issueItems.length === 0 ? '🟢' : '🟡'}
          </div>
          <div style={{ fontWeight: 800, fontSize: '1.2rem', color: issueItems.length === 0 ? '#34d399' : '#fbbf24', marginBottom: '0.5rem' }}>
            {issueItems.length === 0 ? 'All Clear — Ready to Open!' : `Check Complete — ${issueItems.length} Alert${issueItems.length > 1 ? 's' : ''} Sent`}
          </div>
          <div style={{ color: '#8892a4', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
            {branch} · {checkDate} · {checkTime} · By {checkedBy}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <SummaryCard count={okItems.length} label="OK" color="#10b981" />
            <SummaryCard count={lowItems.length} label="Low" color="#f59e0b" />
            <SummaryCard count={criticalItems.length} label="Critical" color="#ef4444" />
            <SummaryCard count={uncheckedItems.length} label="Skipped" color="#4a5568" />
          </div>

          {issueItems.length > 0 && (
            <div style={{ marginBottom: '1.25rem', padding: '0.875rem', background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, textAlign: 'left' }}>
              <div style={{ fontWeight: 700, color: '#fbbf24', fontSize: '0.82rem', marginBottom: '0.5rem' }}>Items needing attention:</div>
              {issueItems.map(item => {
                const st = getStatus(item.expected, item.actual);
                const cfg = STATUS_CONFIG[st];
                return (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#8892a4', padding: '0.25rem 0' }}>
                    <span>{item.itemName}</span>
                    <span style={{ color: cfg.color, fontWeight: 700 }}>{item.actual || '—'} / {item.expected} {item.unit} · {cfg.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.625rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={handleReset}>Start New Check</button>
            {issueItems.length > 0 && (
              <button className="btn-secondary" onClick={() => navigateTo('low_stock')}>View Low Stock Alerts</button>
            )}
            <button className="btn-secondary" onClick={() => navigateTo('dashboard')}>Back to Dashboard</button>
          </div>
        </div>
      </PageContent>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function StepsBar({ current }: { current: number }) {
  const steps = ['Setup', 'Count Items', 'Review', 'Complete'];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginTop: '0.5rem' }}>
      {steps.map((label, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.75rem', fontWeight: 800,
              background: i < current ? '#10b981' : i === current ? '#3b82f6' : 'var(--color-bg-elevated)',
              color: i <= current ? 'white' : '#4a5568',
              border: i === current ? '2px solid #60a5fa' : i < current ? '2px solid #10b981' : '1px solid var(--color-border)',
            }}>
              {i < current ? '✓' : i + 1}
            </div>
            <span style={{ fontSize: '0.62rem', color: i === current ? '#60a5fa' : i < current ? '#34d399' : '#4a5568', fontWeight: i === current ? 700 : 500, whiteSpace: 'nowrap' }}>
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ flex: 1, height: 2, background: i < current ? '#10b981' : 'var(--color-border)', margin: '0 4px', marginBottom: 20 }} />
          )}
        </div>
      ))}
    </div>
  );
}

function SummaryCard({ count, label, color }: { count: number; label: string; color: string }) {
  return (
    <div style={{ padding: '0.75rem', borderRadius: 9, background: `${color}10`, border: `1px solid ${color}25`, textAlign: 'center' }}>
      <div style={{ fontWeight: 800, fontSize: '1.4rem', color }}>{count}</div>
      <div style={{ fontSize: '0.7rem', color: '#8892a4' }}>{label}</div>
    </div>
  );
}

function ReviewSection({ title, color, items, collapsed = false }: {
  title: string; color: string; items: CheckItem[]; collapsed?: boolean;
}) {
  const [open, setOpen] = useState(!collapsed);
  return (
    <div style={{ marginBottom: '0.75rem' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '0.625rem 0.875rem', borderRadius: 9,
          background: `${color}08`, border: `1px solid ${color}20`,
          cursor: 'pointer', fontFamily: 'inherit', marginBottom: open ? '0.5rem' : 0,
        }}
      >
        <span style={{ fontWeight: 700, fontSize: '0.82rem', color }}>{title} ({items.length})</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5"
          style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', paddingLeft: '0.25rem' }}>
          {items.map(item => {
            const st = getStatus(item.expected, item.actual);
            const cfg = STATUS_CONFIG[st];
            return (
              <div key={item.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '0.5rem 0.875rem', borderRadius: 8,
                background: 'var(--color-bg-card)', border: '1px solid var(--color-border)',
              }}>
                <div>
                  <span style={{ fontWeight: 600, color: '#e8eaf0', fontSize: '0.85rem' }}>{item.itemName}</span>
                  <span style={{ marginLeft: 8, fontSize: '0.72rem', color: '#4a5568' }}>{item.category}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontWeight: 700, color: cfg.color, fontSize: '0.9rem' }}>
                    {item.actual || '—'} / {item.expected} {item.unit}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
