import React from 'react';

interface Props {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  icon?: React.ReactElement;
  badge?: { label: string; color: string };
}

export function PageHeader({ title, subtitle, children, icon, badge }: Props) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '1.25rem 1.5rem',
      borderBottom: '1px solid var(--color-border)',
      background: 'var(--color-bg-secondary)',
      flexWrap: 'wrap', gap: '0.75rem',
      position: 'sticky', top: 0, zIndex: 10,
    }}>
      <div className="flex items-center gap-3">
        {icon && (
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'var(--color-bg-elevated)',
            border: '1px solid var(--color-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#8892a4',
          }}>
            {icon}
          </div>
        )}
        <div>
          <div className="flex items-center gap-2">
            <h1 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#e8eaf0', letterSpacing: '-0.01em' }}>
              {title}
            </h1>
            {badge && (
              <span style={{
                background: badge.color + '22',
                color: badge.color,
                border: `1px solid ${badge.color}44`,
                borderRadius: 999,
                fontSize: '0.65rem',
                fontWeight: 700,
                padding: '0.1rem 0.5rem',
                letterSpacing: '0.05em',
              }}>
                {badge.label}
              </span>
            )}
          </div>
          {subtitle && (
            <p style={{ fontSize: '0.8rem', color: '#8892a4', marginTop: 1 }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {children && (
        <div className="flex items-center gap-2 flex-wrap">
          {children}
        </div>
      )}
    </div>
  );
}

export function PageContent({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ padding: '1.25rem 1.5rem' }}>
      {children}
    </div>
  );
}

export function StockBadge({ status, qty, minQty }: { status: string; qty: number; minQty: number }) {
  const config: Record<string, { label: string; bg: string; color: string; border: string }> = {
    ok: { label: 'In Stock', bg: 'rgba(16,185,129,0.1)', color: '#34d399', border: 'rgba(16,185,129,0.2)' },
    low: { label: 'Low Stock', bg: 'rgba(245,158,11,0.1)', color: '#fbbf24', border: 'rgba(245,158,11,0.2)' },
    critical: { label: 'Critical', bg: 'rgba(239,68,68,0.12)', color: '#f87171', border: 'rgba(239,68,68,0.2)' },
    overstock: { label: 'Overstock', bg: 'rgba(139,92,246,0.1)', color: '#a78bfa', border: 'rgba(139,92,246,0.2)' },
  };
  const c = config[status] || config.ok;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '0.2rem 0.55rem', borderRadius: 999,
      background: c.bg, color: c.color, border: `1px solid ${c.border}`,
      fontSize: '0.7rem', fontWeight: 700,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
      {c.label}
    </span>
  );
}

export function TransferStatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; bg: string; color: string }> = {
    pending: { label: 'Pending', bg: 'rgba(245,158,11,0.1)', color: '#fbbf24' },
    approved: { label: 'Approved', bg: 'rgba(59,130,246,0.1)', color: '#60a5fa' },
    in_transit: { label: 'In Transit', bg: 'rgba(6,182,212,0.1)', color: '#22d3ee' },
    delivered: { label: 'Delivered', bg: 'rgba(16,185,129,0.1)', color: '#34d399' },
    rejected: { label: 'Rejected', bg: 'rgba(239,68,68,0.12)', color: '#f87171' },
  };
  const c = config[status] || config.pending;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '0.2rem 0.55rem', borderRadius: 999,
      background: c.bg, color: c.color,
      fontSize: '0.7rem', fontWeight: 700,
    }}>
      {c.label}
    </span>
  );
}

export function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div style={{ position: 'relative', flex: 1, minWidth: 200, maxWidth: 360 }}>
      <div style={{
        position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
        color: '#4a5568', pointerEvents: 'none',
      }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
      </div>
      <input
        className="input-field"
        style={{ paddingLeft: '2rem' }}
        type="text"
        placeholder={placeholder || 'Search…'}
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  );
}

export function StockProgressBar({ qty, minQty, maxQty }: { qty: number; minQty: number; maxQty: number }) {
  const pct = Math.min(100, (qty / maxQty) * 100);
  let color = '#10b981';
  if (qty <= minQty * 0.5) color = '#ef4444';
  else if (qty <= minQty) color = '#f59e0b';
  else if (qty >= maxQty * 0.95) color = '#8b5cf6';
  return (
    <div className="progress-bar" style={{ width: 80 }}>
      <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}
