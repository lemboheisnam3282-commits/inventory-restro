import { USERS, ROLE_LABELS, type User } from '../data';
import { useState } from 'react';

interface Props {
  onLogin: (user: User) => void;
}

const ROLE_COLORS: Record<string, string> = {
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

export function LoginScreen({ onLogin }: Props) {
  const [selected, setSelected] = useState<User | null>(USERS[0]);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #060910 0%, #0a0d14 40%, #0d1520 100%)',
      }}
    >
      {/* Ambient glows */}
      <div style={{
        position:'fixed', top:'10%', left:'15%',
        width:400, height:400,
        borderRadius:'50%',
        background:'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)',
        pointerEvents:'none',
      }} />
      <div style={{
        position:'fixed', bottom:'15%', right:'10%',
        width:500, height:500,
        borderRadius:'50%',
        background:'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 70%)',
        pointerEvents:'none',
      }} />

      <div className="w-full max-w-4xl fade-in">
        {/* Logo + title */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-5">
            <div style={{
              width:52, height:52, borderRadius:14,
              background:'linear-gradient(135deg, #3b82f6, #6366f1)',
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow:'0 0 32px rgba(99,102,241,0.35)',
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </div>
            <div className="text-left">
              <div style={{ fontWeight:800, fontSize:'1.25rem', color:'#e8eaf0', letterSpacing:'-0.02em' }}>
                RestaurantIQ
              </div>
              <div style={{ fontSize:'0.72rem', color:'#8892a4', fontWeight:500, letterSpacing:'0.08em', textTransform:'uppercase' }}>
                Inventory Management
              </div>
            </div>
          </div>
          <h1 style={{ fontSize:'2rem', fontWeight:800, color:'#e8eaf0', marginBottom:'0.5rem', letterSpacing:'-0.02em' }}>
            Sign in to your workspace
          </h1>
          <p style={{ color:'#8892a4', fontSize:'0.9rem' }}>
            Select your role to continue — demo mode, no password required
          </p>
        </div>

        {/* User grid */}
        <div style={{
          display:'grid',
          gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))',
          gap:'0.75rem',
          marginBottom:'1.5rem',
        }}>
          {USERS.map(user => {
            const color = ROLE_COLORS[user.role] || '#3b82f6';
            const isSelected = selected?.id === user.id;
            return (
              <button
                key={user.id}
                onClick={() => setSelected(user)}
                style={{
                  background: isSelected ? `rgba(${hexToRgb(color)}, 0.12)` : 'rgba(19,24,38,0.8)',
                  border: `1px solid ${isSelected ? color + '50' : '#1e2a3a'}`,
                  borderRadius: 12,
                  padding: '1rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textAlign: 'left',
                  outline: 'none',
                  boxShadow: isSelected ? `0 0 20px rgba(${hexToRgb(color)}, 0.15)` : 'none',
                }}
              >
                <div className="flex items-center gap-3">
                  <div style={{
                    width:40, height:40, borderRadius:10,
                    background:`linear-gradient(135deg, ${color}33, ${color}55)`,
                    border:`1px solid ${color}40`,
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontWeight:700, fontSize:'0.8rem', color:color,
                    flexShrink:0,
                  }}>
                    {user.avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight:600, fontSize:'0.875rem', color:'#e8eaf0', marginBottom:2 }}>
                      {user.name}
                    </div>
                    <div style={{ fontSize:'0.7rem', color:'#8892a4', fontWeight:500 }}>
                      {ROLE_LABELS[user.role]}
                    </div>
                    {user.branch && (
                      <div style={{ fontSize:'0.68rem', color:color, marginTop:2, fontWeight:600 }}>
                        {user.branch}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Login button */}
        {selected && (
          <div className="text-center fade-in">
            <button
              onClick={() => onLogin(selected)}
              style={{
                background: `linear-gradient(135deg, ${ROLE_COLORS[selected.role]}, ${ROLE_COLORS[selected.role]}cc)`,
                border: 'none',
                borderRadius: 12,
                padding: '0.875rem 2.5rem',
                color: 'white',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
                boxShadow: `0 4px 24px rgba(${hexToRgb(ROLE_COLORS[selected.role])}, 0.35)`,
                transition: 'all 0.2s',
                fontFamily: 'inherit',
              }}
            >
              Continue as {selected.name.split(' ')[0]} →
            </button>
            <p style={{ marginTop:'0.75rem', fontSize:'0.75rem', color:'#4a5568' }}>
              Logging in as {ROLE_LABELS[selected.role]}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `${parseInt(result[1], 16)},${parseInt(result[2], 16)},${parseInt(result[3], 16)}`
    : '59,130,246';
}
