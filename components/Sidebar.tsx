
import React from 'react';
import { ViewType, User } from '../types';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  user: User;
  onLogout: () => void;
  onOpenRecharge: () => void;
}

const COUNTRIES = [
  { name: 'Perú', flag: '🇵🇪' },
  { name: 'Chile', flag: '🇨🇱' },
  { name: 'Argentina', flag: '🇦🇷' },
  { name: 'Colombia', flag: '🇨🇴' },
  { name: 'México', flag: '🇲🇽' },
  { name: 'Ecuador', flag: '🇪🇨' },
  { name: 'España', flag: '🇪🇸' },
  { name: 'Bolivia', flag: '🇧🇴' },
];

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange, user, onLogout, onOpenRecharge }) => {
  const isErick = user.username === 'Ericklibra22';

  const getFlag = (countryName: string) => {
    return COUNTRIES.find(c => c.name === countryName)?.flag || '🌍';
  };

  const navItems = [
    { type: ViewType.DASHBOARD, label: 'Lobby Principal', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { type: ViewType.HISTORY, label: 'Mis Premios', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { type: ViewType.PROFILE, label: 'Configuración', icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4' }
  ];

  return (
    <aside className="w-72 bg-zinc-950 border-r border-zinc-900 h-screen flex flex-col z-50 overflow-y-auto custom-scrollbar">
      <div className="h-24 flex items-center px-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-amber-500 flex items-center justify-center shrink-0 shadow-lg shadow-red-600/20">
          <span className="text-white font-black italic">B</span>
        </div>
        <span className="ml-4 font-black text-xl tracking-tighter text-zinc-100 uppercase italic">Bingo<span className="text-red-500">Peru</span></span>
      </div>

      <div className="px-6 mb-8">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-inner relative overflow-hidden">
          {isErick && <div className="absolute top-0 left-0 w-full h-1 bg-amber-500 animate-pulse" />}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-lg relative">
              {user.avatar}
              <span className="absolute -bottom-1 -right-1 text-[10px]">{getFlag(user.country)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-zinc-200 truncate flex items-center gap-1.5">
                {user.username}
              </p>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{isErick ? 'Nexus Master' : 'Jugador VIP'}</p>
            </div>
          </div>
          <button 
            onClick={onOpenRecharge}
            className="w-full py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-red-600/10"
          >
            Cargar Créditos
          </button>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.type}
            onClick={() => onViewChange(item.type)}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all group ${
              currentView === item.type 
                ? 'bg-zinc-900 text-white border border-zinc-800 shadow-xl' 
                : 'text-zinc-600 hover:text-zinc-400 border border-transparent'
            }`}
          >
            <svg className={`w-5 h-5 transition-colors ${currentView === item.type ? 'text-red-500' : 'text-zinc-700'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={item.icon} />
            </svg>
            <span className="text-sm font-black uppercase tracking-widest">{item.label}</span>
          </button>
        ))}

        {isErick && (
          <div className="pt-4 mt-4 border-t border-zinc-900">
            <button
              onClick={() => onViewChange(ViewType.ADMIN)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all group ${
                currentView === ViewType.ADMIN 
                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-xl' 
                  : 'text-zinc-600 hover:text-amber-500 border border-transparent'
              }`}
            >
              <svg className={`w-5 h-5 transition-colors ${currentView === ViewType.ADMIN ? 'text-amber-500' : 'text-zinc-700'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-sm font-black uppercase tracking-widest">Nexus Admin</span>
            </button>
          </div>
        )}
      </nav>

      <div className="p-8 mt-auto border-t border-zinc-900">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 text-zinc-700 hover:text-red-500 font-bold text-xs transition-colors uppercase tracking-widest"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
