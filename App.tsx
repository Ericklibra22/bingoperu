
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
  const [isInstalled, setIsInstalled] = useState<boolean | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentView, setCurrentView] = useState<ViewType>(ViewType.DASHBOARD);
  const [activeRoom, setActiveRoom] = useState<RoomMode | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showAuth, setShowAuth] = useState<'login' | 'register' | null>(null);

  useEffect(() => {
    // Inicialización segura del sistema
    const bootSystem = () => {
      try {
        const installed = localStorage.getItem('nexus_installed') === 'true';
        setIsInstalled(installed);

        if (installed) {
          const savedUser = localStorage.getItem('bingo_user');
          if (savedUser) setUser(JSON.parse(savedUser));
        }
      } catch (e) {
        console.error("Boot error:", e);
        setIsInstalled(false);
      } finally {
        setTimeout(() => setIsLoading(false), 800);
      }
    };

    bootSystem();
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('bingo_user', JSON.stringify(userData));
    setShowAuth(null);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('bingo_user');
    setCurrentView(ViewType.DASHBOARD);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#020203] flex flex-col items-center justify-center text-white font-sans">
        <div className="w-12 h-12 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600 animate-pulse">Sincronizando Nexus Core</p>
      </div>
    );
  }

  // Si no está instalado, portal de redirección al instalador inteligente
  if (isInstalled === false) {
    return (
      <div className="min-h-screen bg-[#020203] flex items-center justify-center p-6 text-white font-sans">
        <div className="max-w-md w-full bg-zinc-900/50 border border-zinc-800 rounded-[40px] p-10 text-center shadow-2xl backdrop-blur-xl">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl font-black italic shadow-lg shadow-blue-600/20">N</div>
          <h1 className="text-3xl font-black italic uppercase tracking-tighter mb-4">Sistema <span className="text-blue-500">Bloqueado</span></h1>
          <p className="text-zinc-500 text-sm mb-10 leading-relaxed font-medium">
            La infraestructura de Bingo AI requiere una inicialización obligatoria antes de operar. Por favor, ejecute el instalador inteligente.
          </p>
          <a 
            href="installer.html" 
            className="block w-full py-5 bg-white text-black font-black uppercase tracking-widest rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-xl"
          >
            Abrir Instalador Maestro
          </a>
          <p className="mt-8 text-[9px] font-black text-zinc-700 uppercase tracking-widest">AWS Cloud Environment • Nexus v4.5</p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (showAuth) return <Login onLogin={handleLogin} initialMode={showAuth} onBack={() => setShowAuth(null)} />;
    return <LandingPage onStartAuth={(mode) => setShowAuth(mode)} settings={db.getSettings()} />;
  }

  const isMaster = user.username === 'Ericklibra22';
  const settings = db.getSettings();
  const themeAccent = settings.casinoTheme === 'purple' ? 'from-violet-600' : settings.casinoTheme === 'gold' ? 'from-amber-500' : 'from-red-600';

  return (
    <div className={`flex min-h-screen bg-[#060608] text-zinc-100 font-sans`}>
      <div className={`fixed inset-y-0 left-0 z-50 transition-all duration-300 ${isSidebarOpen ? 'w-72' : 'w-0 overflow-hidden'}`}>
        <Sidebar currentView={currentView} onViewChange={(v) => { setCurrentView(v); if (v !== ViewType.GAME) setActiveRoom(null); }} user={user} onLogout={logout} onOpenRecharge={() => {}} />
      </div>
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-72' : 'ml-0'}`}>
        <header className="h-20 border-b border-zinc-800/50 flex items-center px-8 justify-between bg-zinc-950/40 backdrop-blur-3xl sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-zinc-800 rounded-xl transition-colors text-zinc-500">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h10M4 18h16" /></svg>
            </button>
            <h1 className={`text-lg font-black bg-gradient-to-r ${themeAccent} to-white bg-clip-text text-transparent uppercase tracking-tighter`}>{settings.casinoName}</h1>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
               <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">Saldo AWS</p>
               <p className="text-sm font-black text-amber-500">S/ {user.balance.toFixed(2)}</p>
             </div>
             <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-lg">{user.avatar}</div>
          </div>
        </header>
        <div className="p-6 md:p-10">
          {currentView === ViewType.DASHBOARD && <DashboardView onJoinRoom={(room) => { setActiveRoom(room); setCurrentView(ViewType.GAME); }} />}
          {currentView === ViewType.GAME && activeRoom && <BingoGame mode={activeRoom} user={user} onBalanceUpdate={(b) => setUser({...user, balance: b})} onOpenRecharge={() => {}} />}
          {currentView === ViewType.HISTORY && <HistoryView user={user} />}
          {currentView === ViewType.ADMIN && isMaster && <AdminView />}
        </div>
      </main>
    </div>
  );
};

export default App;
