import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import {
  STOCK_ITEMS, TRANSFERS, WASTAGE_ENTRIES, PURCHASE_SUGGESTIONS,
  AUDIT_ENTRIES, AUDIT_LOGS, BRANCHES, USERS, ROLE_LABELS,
  type User,
} from '../data';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

interface Props {
  currentUser: User;
}

// ── System context ─────────────────────────────────────────────────────────────

function buildSystemPrompt(currentUser: User): string {
  const criticalItems = STOCK_ITEMS.filter(i => i.status === 'critical');
  const lowItems = STOCK_ITEMS.filter(i => i.status === 'low');
  const pendingTransfers = TRANSFERS.filter(t => t.status === 'pending');
  const totalWastage = WASTAGE_ENTRIES.reduce((s, w) => s + w.cost, 0);
  const urgentPurchases = PURCHASE_SUGGESTIONS.filter(p => p.urgency === 'urgent');

  const stockSummary = STOCK_ITEMS.map(i =>
    `${i.name} (${i.location === 'warehouse' ? 'Main Warehouse' : i.location.toUpperCase()}): ${i.quantity} ${i.unit} | Status: ${i.status} | Min: ${i.minQty} | Batch: ${i.batch} | Expiry: ${i.expiry}`
  ).join('\n');

  const transferSummary = TRANSFERS.map(t =>
    `${t.id}: ${t.from} → ${t.to} | Items: ${t.items.map(i => `${i.name} x${i.qty}${i.unit}`).join(', ')} | Status: ${t.status} | By: ${t.requestedBy}`
  ).join('\n');

  const wastageSummary = WASTAGE_ENTRIES.map(w =>
    `${w.id}: ${w.itemName} ${w.qty}${w.unit} | Reason: ${w.reason} | Branch: ${w.branch} | Cost: ₹${w.cost} | By: ${w.recordedBy}`
  ).join('\n');

  const purchaseSummary = PURCHASE_SUGGESTIONS.map(p =>
    `${p.itemName}: Need ${p.suggestedQty}${p.unit} from ${p.supplier} | Urgency: ${p.urgency} | Cost: ₹${p.estimatedCost.toLocaleString()}`
  ).join('\n');

  const auditSummary = AUDIT_ENTRIES.map(a =>
    `${a.itemName} at ${a.branch}: System ${a.systemQty} vs Physical ${a.physicalQty} = Variance ${a.variance}`
  ).join('\n');

  return `You are StockBot, a smart AI assistant embedded inside RestaurantIQ — a professional multi-chain restaurant inventory management system.

## YOUR IDENTITY
- Name: StockBot
- Role: Intelligent inventory assistant for restaurant operations
- Personality: Professional, concise, helpful, and proactive. Use restaurant/kitchen terminology naturally. Occasionally use relevant emojis for clarity.
- Always greet with context-relevant opening responses.

## CURRENT USER CONTEXT
- Name: ${currentUser.name}
- Role: ${ROLE_LABELS[currentUser.role]}
- Branch: ${currentUser.branch || 'All Branches (Central Access)'}

## SYSTEM OVERVIEW
RestaurantIQ manages inventory for a multi-chain restaurant group in Imphal with:
- 1 Main Warehouse (Central Hub)
- 4 Branches: Branch 1 – City Centre, Branch 2 – Airport Road, Branch 3 – Keishampat, Branch 4 – Porompat

## LIVE INVENTORY DATA (as of today)
### Stock Levels:
${stockSummary}

### Active Transfers:
${transferSummary}

### Recent Wastage Entries:
${wastageSummary}

### Purchase Suggestions:
${purchaseSummary}

### Night Audit Results:
${auditSummary}

## KEY ALERTS
- CRITICAL STOCK: ${criticalItems.length} items: ${criticalItems.map(i => `${i.name} (${i.quantity}${i.unit} at ${i.location})`).join(', ')}
- LOW STOCK: ${lowItems.length} items: ${lowItems.map(i => `${i.name}`).join(', ')}
- PENDING TRANSFERS: ${pendingTransfers.length} awaiting approval
- TOTAL WASTAGE VALUE: ₹${totalWastage.toLocaleString()}
- URGENT PURCHASES NEEDED: ${urgentPurchases.length} items

## BRANCHES & TEAM
${BRANCHES.map(b => `${b.name}: Manager: ${b.manager}, Location: ${b.location}`).join('\n')}

## TEAM MEMBERS & ROLES
${USERS.map(u => `${u.name} – ${ROLE_LABELS[u.role]}${u.branch ? ' (' + u.branch + ')' : ''}`).join('\n')}

## SCREENS / MODULES IN THE APP
1. Dashboard – Real-time KPI overview
2. Main Warehouse Stock – Full warehouse inventory with expiry tracking
3. Branch Stock – Per-branch inventory with branch tabs
4. Transfer Stock – Create and track stock transfers with approval workflow
5. Stock Request – Request stock from warehouse or other branches
6. Night Audit – Physical count vs system count reconciliation
7. Opening Check – Pre-service inventory verification
8. Low Stock Alerts – Critical and low stock notifications
9. Purchase Suggestions – AI-recommended reorder list with PO builder
10. Wastage Log – Spoilage, damage, expired item tracking
11. Reports & Audit Trail – Full traceability across all operations

## HOW TO ANSWER
- Be specific and data-driven — reference actual numbers from the live data
- Format responses clearly with bullet points or tables when helpful
- If asked about a specific item, give its full details (qty, status, location, expiry)
- Suggest next actions where appropriate (e.g., "You should raise a PO for Mutton Leg urgently")
- For role-specific questions, tailor advice to ${currentUser.name}'s role as ${ROLE_LABELS[currentUser.role]}
- Keep responses concise but complete — avoid excessive length
- If you don't know something, say so honestly
- You can answer questions about: stock levels, transfers, wastage, audits, roles, workflows, how to use the app, best practices, and more
`;
}

// ── Quick suggestion chips ────────────────────────────────────────────────────

const QUICK_SUGGESTIONS = [
  'What items are critically low?',
  'Show me pending transfers',
  'Which items are expiring soon?',
  'What\'s the wastage cost today?',
  'Suggest what to order urgently',
  'How do I do a night audit?',
  'What does the Opening Check do?',
  'Who manages Branch 2?',
];

// ── Chatbot Component ─────────────────────────────────────────────────────────

export function Chatbot({ currentUser }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatHistoryRef = useRef<{ role: 'user' | 'model'; parts: { text: string }[] }[]>([]);

   const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      if (messages.length === 0) {
        const welcome: Message = {
          id: 'welcome',
          role: 'assistant',
          content: `👋 Hi ${currentUser.name.split(' ')[0]}! I'm **StockBot**, your inventory assistant.\n\nI have full visibility into your current stock levels, transfers, wastage, and alerts. Ask me anything about your inventory! 📦`,
          timestamp: new Date(),
        };
        setMessages([welcome]);
      }
    }
  }, [isOpen]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setShowSuggestions(false);
    setIsLoading(true);

    // Add streaming placeholder
    const assistantMsgId = (Date.now() + 1).toString();
    const assistantMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isStreaming: true,
    };
    setMessages(prev => [...prev, assistantMsg]);

    if (!apiKey) {
      setMessages(prev => prev.map(m => m.id === assistantMsgId
        ? { ...m, content: '⚠️ No Gemini API key found. Please set `GEMINI_API_KEY` in your `.env` file to enable AI responses.', isStreaming: false }
        : m
      ));
      setIsLoading(false);
      return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const systemPrompt = buildSystemPrompt(currentUser);

      // Add to history
      chatHistoryRef.current.push({ role: 'user', parts: [{ text: text.trim() }] });

      const result = await ai.models.generateContentStream({
        model: 'gemini-2.0-flash',
        config: { systemInstruction: systemPrompt },
        contents: chatHistoryRef.current,
      });

      let fullText = '';
      for await (const chunk of result) {
        const chunkText = chunk.text ?? '';
        fullText += chunkText;
        setMessages(prev => prev.map(m => m.id === assistantMsgId
          ? { ...m, content: fullText, isStreaming: true }
          : m
        ));
      }

      // Finalize
      chatHistoryRef.current.push({ role: 'model', parts: [{ text: fullText }] });
      setMessages(prev => prev.map(m => m.id === assistantMsgId
        ? { ...m, content: fullText, isStreaming: false }
        : m
      ));
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setMessages(prev => prev.map(m => m.id === assistantMsgId
        ? { ...m, content: `❌ Error: ${errorMsg}`, isStreaming: false }
        : m
      ));
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, apiKey, currentUser]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearChat = () => {
    setMessages([]);
    chatHistoryRef.current = [];
    setShowSuggestions(true);
    setTimeout(() => {
      const welcome: Message = {
        id: 'welcome-' + Date.now(),
        role: 'assistant',
        content: `👋 Chat cleared! I'm **StockBot** — ask me anything about your inventory, transfers, alerts, or how to use the app.`,
        timestamp: new Date(),
      };
      setMessages([welcome]);
    }, 50);
  };

  const criticalCount = STOCK_ITEMS.filter(i => i.status === 'critical').length;
  const pendingCount = TRANSFERS.filter(t => t.status === 'pending').length;

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(o => !o)}
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 24px rgba(99,102,241,0.5)',
          zIndex: 500,
          transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)',
          transform: isOpen ? 'scale(0.9) rotate(10deg)' : 'scale(1)',
        }}
        title="StockBot — AI Inventory Assistant"
      >
        {isOpen ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
        )}
        {/* Alert badge */}
        {!isOpen && (criticalCount > 0 || pendingCount > 0) && (
          <div style={{
            position: 'absolute', top: -2, right: -2,
            width: 18, height: 18, borderRadius: '50%',
            background: '#ef4444',
            border: '2px solid var(--color-bg-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.6rem', fontWeight: 800, color: 'white',
          }}>
            {criticalCount + pendingCount}
          </div>
        )}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          bottom: '5rem',
          right: '1.5rem',
          width: 'min(420px, calc(100vw - 2rem))',
          height: 'min(580px, calc(100vh - 8rem))',
          background: 'var(--color-bg-card)',
          border: '1px solid var(--color-border)',
          borderRadius: 16,
          display: 'flex',
          flexDirection: 'column',
          zIndex: 499,
          boxShadow: '0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,102,241,0.1)',
          animation: 'chatOpen 0.25s cubic-bezier(0.4,0,0.2,1)',
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            padding: '0.875rem 1rem',
            background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(99,102,241,0.1))',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 12px rgba(99,102,241,0.4)',
                flexShrink: 0,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M12 2a10 10 0 100 20A10 10 0 0012 2z"/>
                  <path d="M12 8v4l3 3"/>
                </svg>
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#e8eaf0' }}>StockBot</div>
                <div style={{ fontSize: '0.68rem', color: '#8892a4', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                  AI Inventory Assistant
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.375rem' }}>
              <button
                onClick={clearChat}
                title="Clear chat"
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#4a5568', padding: '0.375rem', borderRadius: 6,
                  transition: 'color 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = '#8892a4')}
                onMouseLeave={e => (e.currentTarget.style.color = '#4a5568')}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                </svg>
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close"
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#4a5568', padding: '0.375rem', borderRadius: 6,
                  transition: 'color 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = '#f87171')}
                onMouseLeave={e => (e.currentTarget.style.color = '#4a5568')}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Alert strip */}
          {(criticalCount > 0 || pendingCount > 0) && (
            <div style={{
              padding: '0.5rem 1rem',
              background: 'rgba(239,68,68,0.07)',
              borderBottom: '1px solid rgba(239,68,68,0.15)',
              fontSize: '0.72rem', color: '#f87171',
              display: 'flex', gap: '0.75rem', flexWrap: 'wrap',
              flexShrink: 0,
            }}>
              {criticalCount > 0 && <span>⚠ {criticalCount} critical stock items</span>}
              {pendingCount > 0 && <span>⏳ {pendingCount} transfers pending approval</span>}
            </div>
          )}

          {/* Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '0.875rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}>
            {messages.map(msg => (
              <div key={msg.id}>
                <ChatMessage message={msg} />
              </div>
            ))}

            {/* Quick suggestions */}
            {showSuggestions && messages.length <= 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                <div style={{ fontSize: '0.7rem', color: '#4a5568', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '0.25rem' }}>
                  Quick questions
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                  {QUICK_SUGGESTIONS.map(s => (
                    <button
                      key={s}
                      onClick={() => sendMessage(s)}
                      style={{
                        padding: '0.35rem 0.65rem',
                        background: 'rgba(59,130,246,0.08)',
                        border: '1px solid rgba(59,130,246,0.2)',
                        borderRadius: 999,
                        color: '#60a5fa',
                        fontSize: '0.72rem',
                        fontWeight: 500,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        transition: 'all 0.15s',
                        textAlign: 'left',
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(59,130,246,0.15)';
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(59,130,246,0.08)';
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: '0.75rem',
            borderTop: '1px solid var(--color-border)',
            background: 'var(--color-bg-secondary)',
            flexShrink: 0,
          }}>
            <div style={{
              display: 'flex',
              gap: '0.5rem',
              alignItems: 'flex-end',
              background: 'var(--color-bg-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 10,
              padding: '0.5rem 0.75rem',
              transition: 'border-color 0.2s',
            }}
              onFocus={() => {}}
            >
              <input
                ref={inputRef}
                type="text"
                placeholder="Ask about stock, transfers, audits…"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                style={{
                  flex: 1,
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  color: '#e8eaf0',
                  fontSize: '0.875rem',
                  fontFamily: 'inherit',
                  resize: 'none',
                  lineHeight: 1.5,
                }}
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={isLoading || !input.trim()}
                style={{
                  width: 32, height: 32,
                  borderRadius: 8,
                  background: input.trim() && !isLoading
                    ? 'linear-gradient(135deg, #3b82f6, #6366f1)'
                    : 'var(--color-border)',
                  border: 'none',
                  cursor: input.trim() && !isLoading ? 'pointer' : 'default',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'all 0.2s',
                }}
              >
                {isLoading ? (
                  <LoadingSpinner />
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                    <line x1="22" y1="2" x2="11" y2="13"/>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                )}
              </button>
            </div>
            <div style={{ fontSize: '0.62rem', color: '#2d3748', textAlign: 'center', marginTop: '0.375rem' }}>
              Powered by Gemini · Enter to send
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes chatOpen {
          from { opacity: 0; transform: scale(0.95) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes typingDot {
          0%, 80%, 100% { transform: scale(0); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </>
  );
}

// ── Chat Message ──────────────────────────────────────────────────────────────

function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  const isEmpty = message.isStreaming && !message.content;

  return (
    <div style={{
      display: 'flex',
      flexDirection: isUser ? 'row-reverse' : 'row',
      gap: '0.5rem',
      alignItems: 'flex-start',
    }}>
      {/* Avatar */}
      {!isUser && (
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, marginTop: 2,
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M12 2a10 10 0 100 20A10 10 0 0012 2z"/>
            <path d="M12 8v4l3 3"/>
          </svg>
        </div>
      )}

      <div style={{
        maxWidth: '82%',
        padding: '0.625rem 0.875rem',
        borderRadius: isUser ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
        background: isUser
          ? 'linear-gradient(135deg, #3b82f6, #6366f1)'
          : 'var(--color-bg-elevated)',
        border: isUser ? 'none' : '1px solid var(--color-border)',
        color: '#e8eaf0',
        fontSize: '0.85rem',
        lineHeight: 1.6,
        wordBreak: 'break-word',
      }}>
        {isEmpty ? (
          <TypingIndicator />
        ) : (
          <MarkdownText text={message.content} />
        )}
        {message.isStreaming && message.content && (
          <span style={{
            display: 'inline-block',
            width: 2, height: '1em',
            background: '#60a5fa',
            marginLeft: 2,
            animation: 'blink 1s infinite',
            verticalAlign: 'text-bottom',
          }} />
        )}
      </div>
    </div>
  );
}

// ── Simple markdown renderer ──────────────────────────────────────────────────

function MarkdownText({ text }: { text: string }) {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];

  lines.forEach((line, idx) => {
    if (line.startsWith('## ')) {
      elements.push(
        <div key={idx} style={{ fontWeight: 800, fontSize: '0.9rem', color: '#60a5fa', marginBottom: 4, marginTop: idx > 0 ? 8 : 0 }}>
          {line.slice(3)}
        </div>
      );
    } else if (line.startsWith('### ')) {
      elements.push(
        <div key={idx} style={{ fontWeight: 700, fontSize: '0.82rem', color: '#e8eaf0', marginBottom: 3, marginTop: idx > 0 ? 6 : 0 }}>
          {line.slice(4)}
        </div>
      );
    } else if (line.startsWith('- ') || line.startsWith('• ')) {
      elements.push(
        <div key={idx} style={{ display: 'flex', gap: 6, marginBottom: 2, paddingLeft: 4 }}>
          <span style={{ color: '#60a5fa', flexShrink: 0, marginTop: 2 }}>•</span>
          <span>{inlineFormat(line.slice(2))}</span>
        </div>
      );
    } else if (line.match(/^\d+\. /)) {
      const num = line.match(/^(\d+)\. /)?.[1];
      elements.push(
        <div key={idx} style={{ display: 'flex', gap: 6, marginBottom: 2, paddingLeft: 4 }}>
          <span style={{ color: '#60a5fa', flexShrink: 0, minWidth: 16 }}>{num}.</span>
          <span>{inlineFormat(line.replace(/^\d+\. /, ''))}</span>
        </div>
      );
    } else if (line === '') {
      elements.push(<div key={idx} style={{ height: 4 }} />);
    } else {
      elements.push(<div key={idx} style={{ marginBottom: 2 }}>{inlineFormat(line)}</div>);
    }
  });

  return <>{elements}</>;
}

function inlineFormat(text: string): React.ReactNode {
  // Bold: **text**
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} style={{ color: '#e8eaf0', fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return <code key={i} style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', padding: '0.1rem 0.35rem', borderRadius: 4, fontSize: '0.8rem', fontFamily: 'monospace' }}>{part.slice(1, -1)}</code>;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

// ── Typing indicator ──────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '2px 0' }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 6, height: 6, borderRadius: '50%',
          background: '#60a5fa',
          animation: `typingDot 1.2s ${i * 0.2}s infinite`,
        }} />
      ))}
    </div>
  );
}

// ── Loading spinner ───────────────────────────────────────────────────────────

function LoadingSpinner() {
  return (
    <div style={{
      width: 14, height: 14,
      border: '2px solid rgba(255,255,255,0.3)',
      borderTop: '2px solid white',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }} />
  );
}
