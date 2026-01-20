
import React, { useMemo, useState, useEffect } from 'react';
import { RoomMode, ContentItem } from '../types';
import { db } from '../services/database';

interface DashboardViewProps {
  onJoinRoom: (mode: RoomMode) => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ onJoinRoom }) => {
  const [settings, setSettings] = useState(db.getSettings());
  const [articles, setArticles] = useState<ContentItem[]>(db.getContent());
  const topWinner = useMemo(() => db.getTopWinner(), []);

  useEffect(() => {
    const interval = setInterval(() => {
      setSettings(db.getSettings());
      setArticles(db.getContent());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const botCount = settings.enableBots ? 50 : 0;
  const totalOnline = 12 + botCount; // 12 reales simulados + bots

  const themeAccent = settings.casinoTheme === 'purple' ? 'text-violet-500' : settings.casinoTheme === 'gold' ? 'text-amber-500' : 'text-red-500';

  return (
    <div className="space-y-16 animate-in fade-in duration-700">
      <div className="relative rounded-[60px] overflow-hidden bg-zinc-900 border border-zinc-800 p-16 group shadow-2xl">
        <div className={`absolute top-0 right-0 w-[50%] h-full bg-gradient-to-l opacity-20 pointer-events-none transition-all duration-1000 ${settings.casinoTheme === 'purple' ? 'from-violet-600' : settings.casinoTheme === 'gold' ? 'from-amber-500' : 'from-red-600'} to-transparent`} />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="max-w-2xl text-center md:text-left">
            <h2 className="text-6xl font-black text-white italic tracking-tighter uppercase mb-8 leading-none">
              {settings.casinoName.split(' ')[0]} <span className={themeAccent}>{settings.casinoName.split(' ').slice(1).join(' ')}</span>
            </h2>
            <p className="text-zinc-400 text-xl font-medium mb-10 max-w-lg leading-relaxed italic mx-auto md:mx-0">
              "{settings.welcomeMessage}"
            </p>
            <div className="flex flex-wrap gap-6 justify-center md:justify-start">
              <div className="px-8 py-4 bg-zinc-800/50 rounded-3xl border border-zinc-700 shadow-xl backdrop-blur-sm">
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Jugadores Online</p>
                <p className="text-2xl font-black text-white">{totalOnline.toLocaleString()}</p>
              </div>
              <div className="px-8 py-4 bg-zinc-800/50 rounded-3xl border border-zinc-700 shadow-xl backdrop-blur-sm">
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Acumulado Total</p>
                <p className="text-2xl font-black text-amber-400 italic">S/ 58,250</p>
              </div>
            </div>
          </div>
          
          {topWinner && (
            <div className="w-80 bg-zinc-950/90 border border-amber-500/20 rounded-[50px] p-10 flex flex-col items-center shadow-[0_0_60px_rgba(0,0,0,0.8)] relative group/hall hover:border-amber-500/40 transition-all duration-500">
              <div className="absolute -top-5 bg-amber-500 text-zinc-950 px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-widest italic shadow-xl">🏆 Rey del Casino</div>
              <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center text-6xl mb-6 shadow-inner border border-zinc-800 group-hover/hall:scale-110 transition-transform">{topWinner.user.avatar}</div>
              <h4 className="text-white font-black text-2xl uppercase tracking-tighter mb-1">{topWinner.user.username}</h4>
              <p className="text-zinc-600 text-[9px] font-black uppercase tracking-[0.3em] mb-6">Master Winner</p>
              <div className="w-full space-y-2">
                 <div className="flex justify-between text-[10px] font-black uppercase text-zinc-500 tracking-widest">
                    <span>Premios</span>
                    <span className="text-amber-500">S/ {topWinner.totalPrizes.toFixed(0)}</span>
                 </div>
                 <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                    <div className="h-full bg-gradient-to-r from-amber-600 to-amber-400 w-[85%] animate-pulse" />
                 </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <RoomCard title="Sala de Patrones" subtitle="Letras y Formas" description="Gana completando figuras especiales. ¡Más rápido y dinámico!" players={Math.floor(totalOnline * 0.3)} jackpot="S/ 2,500" onClick={() => onJoinRoom('PATTERNS')} color={settings.casinoTheme === 'purple' ? 'border-violet-500/20' : settings.casinoTheme === 'gold' ? 'border-amber-500/20' : 'border-red-500/20'} accent={settings.casinoTheme} />
        <RoomCard title="Gran Cartón Lleno" subtitle="Clásico 75 Números" description="La experiencia tradicional. ¡Llena todo tu cartón y llévate el pozo!" players={Math.floor(totalOnline * 0.7)} jackpot="S/ 8,000" onClick={() => onJoinRoom('FULL_CARD')} color={settings.casinoTheme === 'purple' ? 'border-violet-500/20' : settings.casinoTheme === 'gold' ? 'border-amber-500/20' : 'border-red-500/20'} accent={settings.casinoTheme} />
      </div>

      <section className="space-y-8">
        <div className="flex items-center justify-between border-b border-zinc-900 pb-6">
           <div><h3 className="text-3xl font-black italic uppercase tracking-tighter text-white">Novedades VIP</h3><p className="text-zinc-500 text-sm font-medium">Últimos sorteos y promociones.</p></div>
           <div className="flex gap-2"><div className="w-3 h-3 rounded-full bg-red-600 animate-pulse" /><span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">En Vivo</span></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           {articles.slice(0, 3).map(art => (
             <div key={art.id} className="bg-zinc-900/40 border border-zinc-800 p-8 rounded-[40px] space-y-4 hover:border-zinc-700 transition-all group">
               <div className="flex items-center justify-between"><span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-400 border border-blue-500/20">{art.badge || art.type}</span><span className="text-[9px] font-mono text-zinc-600">{new Date(art.timestamp).toLocaleDateString()}</span></div>
               <h4 className="text-xl font-black text-zinc-100 italic leading-tight group-hover:text-amber-500">{art.title}</h4>
               <p className="text-zinc-500 text-sm leading-relaxed line-clamp-3 font-medium italic">"{art.excerpt}"</p>
             </div>
           ))}
        </div>
      </section>
    </div>
  );
};

const RoomCard: React.FC<{ title: string; subtitle: string; description: string; players: number; jackpot: string; onClick: () => void; color: string; accent: string }> = ({ title, subtitle, description, players, jackpot, onClick, color, accent }) => (
  <button onClick={onClick} className={`bg-zinc-900/40 border-2 ${color} p-12 rounded-[50px] text-left transition-all hover:scale-[1.02] hover:bg-zinc-900/60 group relative overflow-hidden shadow-xl`}>
    <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${accent === 'purple' ? 'from-violet-500' : accent === 'gold' ? 'from-amber-500' : 'from-red-600'} to-transparent opacity-0 group-hover:opacity-100 transition-opacity`} />
    <span className="text-[11px] font-black text-zinc-500 uppercase tracking-[0.4em] mb-6 block italic">{subtitle}</span>
    <h3 className="text-4xl font-black text-white italic uppercase tracking-tighter mb-6 leading-none">{title}</h3>
    <p className="text-zinc-500 text-base font-medium mb-12 max-w-sm leading-relaxed">{description}</p>
    <div className="flex items-end justify-between">
      <div className="space-y-2">
        <div className="flex items-center gap-3"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-lg" /><span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{players} ONLINE</span></div>
        <p className="text-3xl font-black text-amber-400 italic tabular-nums leading-none">{jackpot}</p>
      </div>
      <div className="w-20 h-20 bg-zinc-950/50 border border-zinc-800 rounded-3xl flex items-center justify-center transition-all group-hover:scale-110 group-hover:bg-white group-hover:text-zinc-950"><svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg></div>
    </div>
  </button>
);

export default DashboardView;
