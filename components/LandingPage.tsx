
import React from 'react';
import { GlobalSettings } from '../types';

interface LandingPageProps {
  onStartAuth: (mode: 'login' | 'register') => void;
  settings: GlobalSettings;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStartAuth, settings }) => {
  const { 
    casinoName, 
    landingHeroTitle, 
    landingHeroSubtitle,
    landingFeature1Title,
    landingFeature1Desc,
    landingFeature2Title,
    landingFeature2Desc,
    landingFeature3Title,
    landingFeature3Desc
  } = settings;

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-red-500/30 overflow-x-hidden">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-red-600/10 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-600/10 blur-[150px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
        
        {/* Floating Bingo Balls Decor */}
        {[...Array(6)].map((_, i) => (
          <div 
            key={i}
            className="absolute w-20 h-20 rounded-full border border-white/5 bg-white/5 backdrop-blur-sm hidden lg:flex items-center justify-center text-white/10 font-black italic text-2xl animate-float"
            style={{
              top: `${Math.random() * 80 + 10}%`,
              left: `${Math.random() * 80 + 10}%`,
              animationDelay: `${i * 1.5}s`,
              animationDuration: `${10 + i * 2}s`
            }}
          >
            {Math.floor(Math.random() * 75) + 1}
          </div>
        ))}
      </div>

      {/* Navigation */}
      <nav className="relative z-50 flex items-center justify-between px-8 py-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-amber-500 flex items-center justify-center shadow-lg shadow-red-600/20">
            <span className="text-white font-black italic">B</span>
          </div>
          <span className="font-black text-xl tracking-tighter uppercase italic">{casinoName}</span>
        </div>
        <div className="flex items-center gap-6">
          <button 
            onClick={() => onStartAuth('login')}
            className="text-[11px] font-black uppercase tracking-widest text-zinc-400 hover:text-white transition-colors"
          >
            Ingresar
          </button>
          <button 
            onClick={() => onStartAuth('register')}
            className="px-6 py-3 bg-white text-black text-[11px] font-black uppercase tracking-widest rounded-full hover:scale-105 transition-all active:scale-95"
          >
            Únete Ahora
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 pt-20 pb-32 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/50 text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-10">
            <span className="w-2 h-2 bg-red-600 rounded-full animate-ping" />
            Bingo Online #1 del Perú
          </div>
          
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black italic tracking-tighter uppercase leading-[0.9] mb-12">
            {landingHeroTitle.split(' ').slice(0, -2).join(' ')} <br />
            <span className="bg-gradient-to-r from-red-600 via-amber-500 to-red-600 bg-clip-text text-transparent">
              {landingHeroTitle.split(' ').slice(-2).join(' ')}
            </span>
          </h1>
          
          <p className="text-zinc-500 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-16 leading-relaxed">
            {landingHeroSubtitle}
          </p>

          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <button 
              onClick={() => onStartAuth('register')}
              className="w-full md:w-auto px-12 py-6 bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-[0.2em] rounded-3xl shadow-2xl shadow-red-600/30 transition-all hover:scale-105 active:scale-95 text-lg"
            >
              Comenzar a Ganar
            </button>
            <div className="flex -space-x-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-12 h-12 rounded-full border-4 border-black bg-zinc-800 flex items-center justify-center text-xs">
                  {['🔥', '🦁', '👑', '🃏', '💎'][i]}
                </div>
              ))}
              <div className="pl-8 text-left">
                <p className="text-white font-black text-sm uppercase italic">+5,000 Jugadores</p>
                <p className="text-zinc-600 text-[10px] font-bold uppercase tracking-widest">En línea ahora</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-40">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard 
            icon="🤖" 
            title={landingFeature1Title} 
            desc={landingFeature1Desc}
          />
          <FeatureCard 
            icon="🎙️" 
            title={landingFeature2Title} 
            desc={landingFeature2Desc}
          />
          <FeatureCard 
            icon="💰" 
            title={landingFeature3Title} 
            desc={landingFeature3Desc}
          />
        </div>
      </section>

      <footer className="relative z-10 border-t border-zinc-900 py-20 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex flex-col items-center md:items-start">
             <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center font-black italic">B</div>
                <span className="font-black uppercase tracking-tighter">{casinoName}</span>
             </div>
             <p className="text-zinc-600 text-xs font-medium">© 2025 Nexus Engine. Todos los derechos reservados.</p>
          </div>
          <div className="flex gap-10">
            <FooterLink label="Términos" />
            <FooterLink label="Privacidad" />
            <FooterLink label="Soporte" />
          </div>
          <div className="flex gap-4">
            <span className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">Powered by Gemini AI</span>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(10deg); }
        }
        .animate-float {
          animation: float 10s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: string; title: string; desc: string }> = ({ icon, title, desc }) => (
  <div className="bg-zinc-900/40 border border-zinc-800 p-10 rounded-[40px] hover:border-zinc-700 transition-all group">
    <div className="text-4xl mb-6 group-hover:scale-110 transition-transform origin-left">{icon}</div>
    <h3 className="text-xl font-black italic uppercase tracking-tighter mb-4">{title}</h3>
    <p className="text-zinc-500 text-sm leading-relaxed font-medium">{desc}</p>
  </div>
);

const FooterLink: React.FC<{ label: string }> = ({ label }) => (
  <a href="#" className="text-zinc-500 hover:text-white text-[10px] font-black uppercase tracking-[0.2em] transition-colors">{label}</a>
);

export default LandingPage;
