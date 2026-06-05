/**
 * Restaurant Inventory Management System
 * Multi-chain restaurant stock management with role-based access
 */

import { useState, useCallback } from 'react';
import { USERS, ROLE_SCREENS, type User, type Screen } from './data';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { WarehouseStock } from './components/WarehouseStock';
import { BranchStock } from './components/BranchStock';
import { TransferStock } from './components/TransferStock';
import { StockRequest } from './components/StockRequest';
import { NightAudit } from './components/NightAudit';
import { OpeningCheck } from './components/OpeningCheck';
import { LowStockAlerts } from './components/LowStockAlerts';
import { PurchaseSuggestions } from './components/PurchaseSuggestions';
import { Reports } from './components/Reports';
import { WastageTracker } from './components/WastageTracker';
import { LoginScreen } from './components/LoginScreen';
import { Toast } from './components/Toast';
import { Chatbot } from './components/Chatbot';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    const allowedScreens = ROLE_SCREENS[user.role];
    setActiveScreen(allowedScreens[0] || 'dashboard');
    showToast(`Welcome back, ${user.name.split(' ')[0]}! 👋`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveScreen('dashboard');
  };

  const navigateTo = (screen: Screen) => {
    if (!currentUser) return;
    const allowed = ROLE_SCREENS[currentUser.role];
    if (allowed.includes(screen)) {
      setActiveScreen(screen);
    }
  };

  if (!currentUser) {
    return (
      <>
        <LoginScreen onLogin={handleLogin} />
        <Toast toasts={toasts} />
      </>
    );
  }

  const allowedScreens = ROLE_SCREENS[currentUser.role];

  const renderScreen = () => {
    const props = { currentUser, navigateTo, showToast };
    switch (activeScreen) {
      case 'dashboard': return <Dashboard {...props} />;
      case 'warehouse': return <WarehouseStock {...props} />;
      case 'branch_stock': return <BranchStock {...props} />;
      case 'transfer': return <TransferStock {...props} />;
      case 'request': return <StockRequest {...props} />;
      case 'night_audit': return <NightAudit {...props} />;
      case 'opening_check': return <OpeningCheck {...props} />;
      case 'low_stock': return <LowStockAlerts {...props} />;
      case 'purchase': return <PurchaseSuggestions {...props} />;
      case 'reports': return <Reports {...props} />;
      case 'wastage': return <WastageTracker {...props} />;
      default: return <Dashboard {...props} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--color-bg-primary)' }}>
      <Sidebar
        currentUser={currentUser}
        activeScreen={activeScreen}
        allowedScreens={allowedScreens}
        onNavigate={navigateTo}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <main
        className="flex-1 overflow-y-auto transition-all duration-300"
        style={{ marginLeft: sidebarOpen ? 0 : 0 }}
      >
        <div className="fade-in">
          {renderScreen()}
        </div>
      </main>

      <Toast toasts={toasts} />
      <Chatbot currentUser={currentUser} />
    </div>
  );
}
