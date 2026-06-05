import React from 'react';
import { ROLE_LABELS, type User, type Screen } from '../data';

interface SidebarProps {
  currentUser: User;
  activeScreen: Screen;
  allowedScreens: Screen[];
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

const NAV_ITEMS: { screen: Screen; label: string; icon: React.ReactElement; group: string }[] = [
  {
    screen: 'dashboard', label: 'Dashboard', group: 'Overview',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
  },
  {
    screen: 'warehouse', label: 'Main Warehouse', group: 'Stock',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
  },
  {
    screen: 'branch_stock', label: 'Branch Stock', group: 'Stock',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
  },
  {
    screen: 'transfer', label: 'Transfer Stock', group: 'Operations',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>
  },
  {
    screen: 'request', label: 'Stock Request', group: 'Operations',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
  },
  {
    screen: 'wastage', label: 'Wastage Log', group: 'Operations',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
  },
  {
    screen: 'night_audit', label: 'Night Audit', group: 'Audit',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
  },
  {
    screen: 'opening_check', label: 'Opening Check', group: 'Audit',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
  },
  {
    screen: 'low_stock', label: 'Low Stock Alerts', group: 'Alerts',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
  },
  {
    screen: 'purchase', label: 'Purchase Suggest', group: 'Alerts',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61l1.38-7.39H6"/></svg>
  },
  {
    screen: 'reports', label: 'Reports & Audit Trail', group: 'Reports',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
  },
];

const ROLE_COLOR: Record<string, string> = {
  owner: '#8b5cf6',
  operations_manager: '#3b82f6',
  inventory_manager: '#06b6d4',
  warehouse_storekeeper: '#10b981',
  branch_manager: '#f59e0b',
  kitchen_supervisor: '#f97316',
  night_auditor: '#6366f1',
  procurement_manager: '#14b8a6',
  finance: '#ec4899',
  branch_receiver: '#84cc16',
};

export function Sidebar({ currentUser, activeScreen, allowedScreens, onNavigate, onLogout, isOpen, onToggle }: SidebarProps) {
  const roleColor = ROLE_COLOR[currentUser.role] || '#3b82f6';
  const groups = Array.from(new Set(NAV_ITEMS.map(n => n.group)));

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 lg:hidden"
          style={{ background: 'rgba(0,0,0,0.5)' }}
          onClick={onToggle}
        />
      )}

      <aside
        style={{
          width: isOpen ? 240 : 64,
          minHeight: '100vh',
          background: 'var(--color-bg-secondary)',
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 0.25s cubic-bezier(0.4,0,0.2,1)',
          overflow: 'hidden',
          flexShrink: 0,
          position: 'relative',
          zIndex: 10,
        }}
      >
        {/* Logo / Brand */}
        <div style={{
          padding: '1rem',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          height: 60,
          flexShrink: 0,
        }}>
          <button
            onClick={onToggle}
            style={{
              width: 36, height: 36,
              borderRadius: 9,
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 0 16px rgba(99,102,241,0.3)',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          {isOpen && (
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#e8eaf0', whiteSpace: 'nowrap', letterSpacing: '-0.02em' }}>
                RestaurantIQ
              </div>
              <div style={{ fontSize: '0.65rem', color: '#4a5568', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Inventory
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '0.75rem', overflowY: 'auto', overflowX: 'hidden' }}>
          {groups.map(group => {
            const items = NAV_ITEMS.filter(n => n.group === group && allowedScreens.includes(n.screen));
            if (!items.length) return null;
            return (
              <div key={group} style={{ marginBottom: '0.5rem' }}>
                {isOpen && (
                  <div style={{
                    fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em',
                    textTransform: 'uppercase', color: '#4a5568',
                    padding: '0.5rem 0.75rem 0.25rem',
                    whiteSpace: 'nowrap',
                  }}>
                    {group}
                  </div>
                )}
                {items.map(item => {
                  const isActive = activeScreen === item.screen;
                  return (
                    <button
                      key={item.screen}
                      onClick={() => onNavigate(item.screen)}
                      title={!isOpen ? item.label : undefined}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.625rem',
                        padding: '0.5rem 0.75rem',
                        borderRadius: 8,
                        width: '100%',
                        background: isActive ? 'rgba(59,130,246,0.1)' : 'transparent',
                        border: isActive ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
                        color: isActive ? '#60a5fa' : '#8892a4',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                        fontFamily: 'inherit',
                        fontSize: '0.875rem',
                        fontWeight: isActive ? 600 : 500,
                        textAlign: 'left',
                        whiteSpace: 'nowrap',
                        marginBottom: 2,
                      }}
                      onMouseEnter={e => {
                        if (!isActive) {
                          (e.currentTarget as HTMLButtonElement).style.background = 'var(--color-bg-elevated)';
                          (e.currentTarget as HTMLButtonElement).style.color = '#e8eaf0';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!isActive) {
                          (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                          (e.currentTarget as HTMLButtonElement).style.color = '#8892a4';
                        }
                      }}
                    >
                      <span style={{ flexShrink: 0 }}>{item.icon}</span>
                      {isOpen && <span>{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* User profile */}
        <div style={{
          padding: '0.75rem',
          borderTop: '1px solid var(--color-border)',
          flexShrink: 0,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            padding: '0.625rem',
            borderRadius: 10,
            background: 'var(--color-bg-elevated)',
            border: '1px solid var(--color-border)',
          }}>
            <div style={{
              width: 34, height: 34,
              borderRadius: 8,
              background: `${roleColor}22`,
              border: `1px solid ${roleColor}44`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: '0.75rem', color: roleColor,
              flexShrink: 0,
            }}>
              {currentUser.avatar}
            </div>
            {isOpen && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.8rem', color: '#e8eaf0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {currentUser.name}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#8892a4', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {ROLE_LABELS[currentUser.role]}
                </div>
              </div>
            )}
            {isOpen && (
              <button
                onClick={onLogout}
                title="Sign out"
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#4a5568', padding: 4, borderRadius: 6, flexShrink: 0,
                  display: 'flex', alignItems: 'center',
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#ef4444'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#4a5568'; }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
