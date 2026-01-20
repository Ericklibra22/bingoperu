
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RoomMode, GameStatus, BingoCard, User, WinnerEntry, RoomConfig, ActiveRound } from '../types';
import { gemini } from '../services/gemini';
import { db } from '../services/database';

const PRIZE_WEIGHTS = [0.25, 0.15, 0.12, 0.10, 0.08, 0.07, 0.06, 0.06, 0.06, 0.05];
const WINNERS_LIMIT = 10;

const BOT_POOL = [
  "Cuto_Vip", "La_Patrona", "Rey_Bingo", "Cholo_Power", "Diva_Casino", "Don_Ganador",
  "Chinita_Luck", "Pueblo_Libre", "Rímac_King", "Salserín", "Gordo_Bingo", "Nena_777",
  "Inca_Gold", "Machu_Winner", "Llama_Vip", "Tío_Lucas", "Doña_Peta", "El_Capitán"
];

const BUYING_DURATION = 30000;
const BALL_INTERVAL = 4500; // Un poco más largo para permitir el audio completo
const RESULT_DURATION = 15000;

interface Pattern {
  name: string;
  matrix: boolean[][];
}

const f = false;
const t = true;
const ALL_PATTERNS: Pattern[] = [
  { name: "Letra L", matrix: [[t,f,f,f,f],[t,f,f,f,f],[t,f,f,f,f],[t,f,f,f,f],[t,t,t,t,t]] },
  { name: "Letra X", matrix: [[t,f,f,f,t],[f,t,f,t,f],[f,f,t,f,f],[f,t,f,t,f],[t,f,f,f,t]] },
  { name: "Letra T", matrix: [[t,t,t,t,t],[f,f,t,f,f],[f,f,t,f,f],[f,f,t,f,f],[f,f,t,f,f]] },
  { name: "Cuadrado", matrix: [[t,t,t,t,t],[t,f,f,f,t],[t,f,f,f,t],[t,f,f,f,t],[t,t,t,t,t]] },
  { name: "Apagón", matrix: [[t,t,t,t,t],[t,t,t,t,t],[t,t,t,t,t],[t,t,t,t,t],[t,t,t,t,t]] }
];

const ROOM_CONFIGS: Record<RoomMode, RoomConfig> = {
  'PATTERNS': { mode: 'PATTERNS', name: 'Premium Patrones', description: 'Gana completando figuras.', entryFee: 5.00, rules: ['Top 10'], winConditionText: 'Completa el patrón.' },
  'FULL_CARD': { mode: 'FULL_CARD', name: 'Gran Bingo Royal', description: 'Todo el cartón.', entryFee: 10.00, rules: ['Premio mayor'], winConditionText: 'Llena el cartón.' }
};

const BingoCage: React.FC<{ isSpinning: boolean; currentBall: number | null }> = ({ isSpinning, currentBall }) => {
  const getStyles = (num: number | null) => {
    if (!num) return { color: 'bg-zinc-800', label: '-' };
    if (num <= 15) return { color: 'bg-blue-600', label: 'B' };
    if (num <= 30) return { color: 'bg-red-600', label: 'I' };
    if (num <= 45) return { color: 'bg-zinc-100', label: 'N', text: 'text-zinc-950' };
    if (num <= 60) return { color: 'bg-amber-500', label: 'G' };
    return { color: 'bg-green-600', label: 'O' };
  };

  return (
    <div className="relative flex items-center justify-center">
      <div className="relative w-48 h-48 flex items-center justify-center">
        <div className={`absolute inset-0 rounded-full blur-2xl transition-all duration-500 ${isSpinning ? 'bg-red-500/30' : 'bg-white/5'}`} />
        <div className={`w-40 h-40 rounded-full border-[4px] border-white/10 bg-gradient-to-br from-zinc-800 via-black to-zinc-900 shadow-[inset_0_0_30px_rgba(0,0,0,0.9)] relative overflow-hidden flex items-center justify-center ${isSpinning ? 'animate-[spin_0.5s_linear_infinite]' : ''}`}>
          <div className="absolute inset-2 border border-white/5 rounded-full" />
        </div>
      </div>
      {currentBall && (
        <div className="absolute inset-0 flex items-center justify-center z-[100] pointer-events-none">
          <div className={`w-32 h-32 rounded-full flex flex-col items-center justify-center border-[6px] shadow-[0_0_50px_rgba(0,0,0,0.7)] animate-[ball-pop-up_0.5s_cubic-bezier(0.175,0.885,0.32,1.275)_forwards] ${getStyles(currentBall).color} border-white/50`}>
            <span className={`text-xs font-black tracking-[0.3em] mb-1 ${getStyles(currentBall).text || 'text-white/80'}`}>{getStyles(currentBall).label}</span>
            <span className={`text-6xl font-black italic tracking-tighter leading-none ${getStyles(currentBall).text || 'text-white'}`}>{currentBall}</span>
          </div>
        </div>
      )}
    </div>
  );
};

const BingoGame: React.FC<{ mode: RoomMode; user: User; onBalanceUpdate: (newBalance: number) => void; onOpenRecharge: () => void }> = ({ mode, user, onBalanceUpdate, onOpenRecharge }) => {
  const config = ROOM_CONFIGS[mode];
  const [activeRound, setActiveRound] = useState<ActiveRound | null>(null);
  const [cards, setCards] = useState<BingoCard[]>([]);
  const [timerDisplay, setTimerDisplay] = useState(0);
  const [isCageSpinning, setIsCageSpinning] = useState(false);
  const [settings, setSettings] = useState(db.getSettings());
  const lastSpokenBall = useRef<number | null>(null);

  useEffect(() => {
    const syncGame = () => {
      let round = db.getActiveRound(mode);
      const now = Date.now();
      setSettings(db.getSettings());

      if (!round || (round.status === 'RESULT' && now > round.startTime + BUYING_DURATION + (round.ballSequence.length * BALL_INTERVAL) + RESULT_DURATION)) {
        const sequence = Array.from({ length: 75 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
        round = {
          id: `RD-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
          mode,
          status: 'BUYING',
          startTime: now,
          pot: mode === 'FULL_CARD' ? 35000 : 15000,
          calledNumbers: [],
          ballSequence: sequence,
          winners: [],
          patternName: ALL_PATTERNS[Math.floor(Math.random() * ALL_PATTERNS.length)].name
        };
        db.saveActiveRound(round);
        lastSpokenBall.current = null; // Reset de audio para nueva ronda
      }
      setActiveRound(round);
      setCards(db.getUserCards(user.username, round.id));
    };

    syncGame();
    const interval = setInterval(syncGame, 1000);
    return () => clearInterval(interval);
  }, [mode, user.username]);

  const currentPattern = activeRound ? ALL_PATTERNS.find(p => p.name === activeRound.patternName) || ALL_PATTERNS[0] : ALL_PATTERNS[0];

  const getRemainingCount = useCallback((card: BingoCard): number => {
    let missing = 0;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (mode === 'FULL_CARD' || currentPattern.matrix[r][c]) {
          if (!card.marked[r][c]) missing++;
        }
      }
    }
    return missing;
  }, [mode, currentPattern]);

  useEffect(() => {
    if (!activeRound) return;
    const now = Date.now();
    const elapsed = now - activeRound.startTime;

    if (elapsed < BUYING_DURATION) {
      if (activeRound.status !== 'BUYING') db.saveActiveRound({ ...activeRound, status: 'BUYING' });
      setTimerDisplay(Math.ceil((BUYING_DURATION - elapsed) / 1000));
    } else {
      const playElapsed = elapsed - BUYING_DURATION;
      const ballsCount = Math.min(Math.floor(playElapsed / BALL_INTERVAL), 75);
      const currentBall = ballsCount > 0 ? activeRound.ballSequence[ballsCount - 1] : null;

      // DISPARADOR DE AUDIO IA
      if (currentBall && currentBall !== lastSpokenBall.current && activeRound.status === 'PLAYING') {
        lastSpokenBall.current = currentBall;
        gemini.playBingoAudio(currentBall);
      }

      if (activeRound.status === 'BUYING') db.saveActiveRound({ ...activeRound, status: 'PLAYING' });

      const updatedCards = cards.map(card => {
        if (card.isWinner) return card;
        const ballsCalled = activeRound.ballSequence.slice(0, ballsCount);
        const newMarked = [...card.marked.map(row => [...row])];
        let changed = false;
        ballsCalled.forEach(num => {
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
              if (card.numbers[r][c] === num && !newMarked[r][c]) {
                newMarked[r][c] = true;
                changed = true;
              }
            }
          }
        });
        if (changed) {
          const isNowWinner = getRemainingCount({ ...card, marked: newMarked }) === 0;
          if (isNowWinner) {
            const prize = activeRound.pot * (PRIZE_WEIGHTS[activeRound.winners.length] || 0.05);
            db.saveActiveRound({ ...activeRound, winners: [...activeRound.winners, { username: user.username, prize, roundId: activeRound.id, timestamp: Date.now() }] });
            db.addTransaction({ username: user.username, amount: prize, type: 'WIN_PRIZE', description: `¡BINGO ${mode}!`, timestamp: Date.now(), roundId: activeRound.id });
            onBalanceUpdate(db.getUserByUsername(user.username)!.balance);
            return { ...card, marked: newMarked, isWinner: true };
          }
          return { ...card, marked: newMarked };
        }
        return card;
      });

      if (settings.enableBots && activeRound.status === 'PLAYING' && ballsCount > 15 && activeRound.winners.length < WINNERS_LIMIT && Math.random() < 0.01) {
         const botName = BOT_POOL[Math.floor(Math.random() * BOT_POOL.length)];
         if (!activeRound.winners.some(w => w.username === botName)) {
            const prize = activeRound.pot * (PRIZE_WEIGHTS[activeRound.winners.length] || 0.05);
            db.saveActiveRound({ ...activeRound, winners: [...activeRound.winners, { username: botName, prize, roundId: activeRound.id, timestamp: Date.now() }] });
         }
      }

      if (JSON.stringify(updatedCards) !== JSON.stringify(cards)) setCards(updatedCards);
      setTimerDisplay(ballsCount);
      setIsCageSpinning((playElapsed % BALL_INTERVAL) < 1500);

      if (activeRound.winners.length >= WINNERS_LIMIT || ballsCount >= 75) {
        if (activeRound.status !== 'RESULT') db.saveActiveRound({ ...activeRound, status: 'RESULT' });
      }
    }
  }, [activeRound, cards, getRemainingCount, mode, user.username, onBalanceUpdate, settings.enableBots]);

  const handleBuy = (quantity: number) => {
    if (!activeRound || activeRound.status !== 'BUYING') return;
    const count = Math.min(quantity, 25 - cards.length);
    if (count <= 0) return;
    const cost = config.entryFee * count;
    if (user.balance < cost) { onOpenRecharge(); return; }
    if (db.addTransaction({ username: user.username, amount: -cost, type: 'BUY_CARD', description: `Compra x${count} cartillas`, timestamp: Date.now(), roundId: activeRound.id })) {
      const newCards = Array(count).fill(null).map(() => {
        const columns = Array(5).fill(null).map((_, c) => {
          const used = new Set();
          const nums = [];
          while (nums.length < 5) {
            let n = Math.floor(Math.random() * 15) + 1 + (c * 15);
            if (!used.has(n)) { used.add(n); nums.push(n); }
          }
          return nums.sort((a, b) => a - b);
        });
        const card: BingoCard = {
          id: Math.random().toString(36).substr(2, 6).toUpperCase(),
          username: user.username,
          roundId: activeRound.id,
          numbers: Array(5).fill(null).map((_, r) => Array(5).fill(null).map((_, c) => c === 2 && r === 2 ? 0 : columns[c][r])),
          marked: Array(5).fill(null).map((_, r) => Array(5).fill(false).map((_, c) => r === 2 && c === 2)),
          isWinner: false
        };
        db.saveUserCard(card);
        return card;
      });
      setCards(prev => [...prev, ...newCards]);
      db.saveActiveRound({ ...activeRound, pot: activeRound.pot + (cost * 0.85) });
      onBalanceUpdate(db.getUserByUsername(user.username)!.balance);
    }
  };

  if (!activeRound) return <div className="p-20 text-center animate-pulse text-zinc-500">Sincronizando...</div>;
  const currentBall = activeRound.status === 'PLAYING' ? activeRound.ballSequence[timerDisplay - 1] : null;

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-100px)] overflow-hidden max-w-7xl mx-auto">
      <header className="bg-zinc-950/80 border border-zinc-800 p-6 flex items-center justify-between shadow-2xl backdrop-blur-3xl rounded-[50px] relative min-h-[160px]">
        <div className="flex items-center gap-10">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] mb-2">Pozo Acumulado</span>
            <span className="text-4xl font-black text-amber-500 italic">S/ {activeRound.pot.toFixed(0)}</span>
          </div>
          <div className="hidden lg:flex flex-col border-l border-zinc-800 pl-8">
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Tráfico Estimado</span>
            <p className="text-xs font-bold text-blue-500 flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              {settings.enableBots ? '50+ JUGADORES IA ACTIVOS' : 'SOLO HUMANOS'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-12">
           <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-3xl flex flex-col items-center">
              <span className="text-[10px] font-black text-amber-500 uppercase mb-3 tracking-[0.2em]">{activeRound.patternName}</span>
              <div className="grid grid-cols-5 gap-[3px] w-20 h-20">
                {(mode === 'FULL_CARD' ? Array(5).fill(Array(5).fill(true)) : currentPattern.matrix).map((row, r) => row.map((isActive, c) => (
                  <div key={`${r}-${c}`} className={`w-full h-full rounded-[3px] ${isActive ? 'bg-red-500 shadow-lg' : 'bg-zinc-800 opacity-20'}`} />
                )))}
              </div>
           </div>
           <BingoCage isSpinning={isCageSpinning} currentBall={currentBall} />
        </div>
        <div className="text-right">
          <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em] mb-3">{activeRound.status === 'BUYING' ? 'COMPRAS' : 'BOLA'}</span>
          <div className="bg-zinc-900/80 px-8 py-3 rounded-2xl border border-zinc-800">
            <p className="text-3xl font-black italic tabular-nums text-white">
              {activeRound.status === 'BUYING' ? `${timerDisplay}s` : activeRound.status === 'RESULT' ? 'FINAL' : `#${timerDisplay}`}
            </p>
          </div>
        </div>
      </header>

      <div className="flex-1 flex gap-4 overflow-hidden">
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cards.map(card => {
                const remaining = getRemainingCount(card);
                return (
                  <div key={card.id} className={`bg-white rounded-[32px] overflow-hidden shadow-xl border-[3px] transition-all relative ${card.isWinner ? 'opacity-30' : 'border-zinc-800/10'}`}>
                    <div className="flex justify-around py-2 bg-red-600 shadow-inner">
                      {['B','I','N','G','O'].map(l => <span key={l} className="text-white text-xl font-black italic">{l}</span>)}
                    </div>
                    <div className="p-4 bg-white grid grid-cols-5 gap-2">
                      {card.numbers.map((row, r) => row.map((num, c) => (
                        <div key={`${r}-${c}`} className={`aspect-square rounded-xl flex items-center justify-center text-sm font-black border-2 ${card.marked[r][c] ? 'bg-red-600 text-white border-red-800' : 'bg-zinc-50 text-zinc-900'}`}>
                          {num === 0 ? '⭐' : num}
                        </div>
                      )))}
                    </div>
                    {card.isWinner && <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20"><span className="text-amber-500 font-black text-2xl rotate-[-15deg]">¡GANADOR!</span></div>}
                  </div>
                );
              })}
            </div>
          </div>
        </main>
        <aside className="w-72 flex flex-col gap-4">
          <div className="bg-zinc-900/95 border border-zinc-800 rounded-[40px] p-6 shadow-2xl">
             <button onClick={() => handleBuy(1)} disabled={activeRound.status !== 'BUYING'} className="w-full py-5 rounded-3xl text-sm font-black uppercase tracking-[0.2em] bg-red-600 text-white shadow-xl disabled:opacity-30">COMPRAR CARTILLA</button>
          </div>
          <div className="bg-zinc-950 border border-zinc-800 rounded-[40px] p-6 flex-1 flex flex-col shadow-inner overflow-hidden">
             <h3 className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] mb-4 text-center">Tabla de Posiciones</h3>
             <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
                {activeRound.winners.map((w, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex justify-between items-center">
                    <span className="text-[10px] font-black text-white italic">{w.username}</span>
                    <span className="text-xs font-black text-amber-500">S/ {w.prize.toFixed(0)}</span>
                  </div>
                ))}
             </div>
          </div>
        </aside>
      </div>

      <style>{`
        @keyframes ball-pop-up { 0% { transform: scale(0); } 100% { transform: scale(1); } }
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #222; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default BingoGame;
