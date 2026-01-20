
import React, { useState, useEffect } from 'react';
import { ViewType, User, RoomMode } from './types';
import Login from './components/Login';
import LandingPage from './components/LandingPage';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import BingoGame from './components/BingoGame';
import HistoryView from './components/HistoryView';
import AdminView from './components/AdminView';
import { db } from './services/database';

const App: React.FC = () => {
  const [isInstalled, setIsInstalled] = useState(() => {
    return localStorage.getItem('nexus_installed') === 'true';
  });

  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bingo_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [showAuth, setShowAuth] = useState<'login' | 'register' | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>(ViewType.DASHBOARD);
  const [activeRoom, setActiveRoom] = useState<RoomMode | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isRechargeModalOpen, setIsRechargeModalOpen] = useState(false);
  const [settings, setSettings] = useState(db.getSettings());

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      try {
        setSettings(db.getSettings());
      } catch (e) {
        console.error("Error cargando configuración.");
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('bingo_user', JSON.stringify(user));
      db.reconcileOfflineWins(user.username);
    } else {
      localStorage.removeItem('bingo_user');
    }
  }, [user]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 border-4 border-blue-600/20 border-t-blue-500 rounded-full animate-spin mb-8" />
        <p className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.5em] animate-pulse">Sincronizando Núcleos AWS</p>
      </div>
    );
  }

  // Si no está instalado, mostramos pantalla de bienvenida hacia el instalador
  if (!isInstalled) {
    return (
      <div className="min-h-screen bg-[#020203] flex items-center justify-center p-8 text-white font-sans">
        <div className="max-w-xl text-center space-y-10 animate-in fade-in zoom-in-95 duration-700">
           <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-3xl mx-auto flex items-center justify-center font-black italic text-3xl text-zinc-100 shadow-2xl">B</div>
           <div>
              <h1 className="text-5xl font-black italic uppercase tracking-tighter mb-4">Bingo Perú <span className="text-blue-500">AI</span></h1>
              <p className="text-zinc-500 text-sm leading-relaxed font-medium">
                El sistema de casino aún no ha sido inicializado en este servidor. 
                Es necesario realizar la configuración automática para habilitar el motor IA y la auditoría.
              </p>
           </div>
           <button 
             onClick={() => window.location.href = 'installer.html'}
             className="w-full py-6 bg-white text-black font-black uppercase tracking-[0.3em] rounded-3xl hover:scale-105 active:scale-95 transition-all shadow-2xl"
           >
             Ingresar al Instalador Maestro
           </button>
           <p className="text-[9px] text-zinc-700 font-black uppercase tracking-widest italic">Nexus Enterprise Deployment • AWS Certified</p>
        </div>
      </div>
    );
  }

  const handleLogin = (userData: User) => {
    setUser(userData);
    setShowAuth(null);
  };

  const logout = () => {
    setUser(null);
    setShowAuth(null);
    setCurrentView(ViewType.DASHBOARD);
    setActiveRoom(null);
  };

  if (!user) {
    if (showAuth) return <Login onLogin={handleLogin} initialMode={showAuth} onBack={() => setShowAuth(null)} />;
    return <LandingPage onStartAuth={(mode) => setShowAuth(mode)} settings={settings} />;
  }

  const isMaster = user.username === 'Ericklibra22';
  const themeColors = {
    red: 'from-red-600 to-amber-500',
    gold: 'from-amber-400 to-amber-600',
    purple: 'from-violet-600 to-fuchsia-500'
  };
  const accentColor = themeColors[settings.casinoTheme] || themeColors.red;

  return (
    <div className={`flex min-h-screen bg-[#060608] text-zinc-100 font-sans theme-${settings.casinoTheme}`}>
      <div className={`fixed inset-y-0 left-0 z-50 transition-all duration-300 ${isSidebarOpen ? 'w-72' : 'w-0 overflow-hidden'}`}>
        <Sidebar 
          currentView={currentView} 
          onViewChange={(v) => {
            if (v === ViewType.ADMIN && !isMaster) return;
            setCurrentView(v);
            if (v !== ViewType.GAME) setActiveRoom(null);
          }} 
          user={user}
          onLogout={logout}
          onOpenRecharge={() => setIsRechargeModalOpen(true)}
        />
      </div>
      
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-72' : 'ml-0'} bg-[radial-gradient(circle_at_50%_0%,_#111115_0%,_#060608_100%)]`}>
        <header className="h-20 border-b border-zinc-800/50 flex items-center px-8 justify-between bg-zinc-950/40 backdrop-blur-3xl sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-zinc-800 rounded-xl transition-colors text-zinc-500">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h10M4 18h16" /></svg>
            </button>
            <div className="flex flex-col">
              <h1 className={`text-lg font-black bg-gradient-to-r ${accentColor} bg-clip-text text-transparent uppercase tracking-tighter`}>{settings.casinoName}</h1>
              <span className="text-[8px] text-zinc-600 font-bold uppercase tracking-[0.4em]">AWS Infrastructure • High Availability</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">Saldo AWS Credits</span>
              <span className="text-xl font-black text-amber-400 tabular-nums">S/ {user.balance.toFixed(2)}</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center text-lg border border-zinc-800 shadow-xl">{user.avatar}</div>
          </div>
        </header>

        <div className="p-4 md:p-10">
          {currentView === ViewType.DASHBOARD && <DashboardView onJoinRoom={(room) => { setActiveRoom(room); setCurrentView(ViewType.GAME); }} />}
          {currentView === ViewType.GAME && activeRoom && <BingoGame mode={activeRoom} user={user} onBalanceUpdate={(b) => setUser({...user, balance: b})} onOpenRecharge={() => setIsRechargeModalOpen(true)} />}
          {currentView === ViewType.HISTORY && <HistoryView user={user} />}
          {currentView === ViewType.ADMIN && isMaster && <AdminView />}
        </div>
      </main>
    </div>
  );
};

export default App;
