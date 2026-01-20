
import React, { useState, useEffect, useCallback } from 'react';
import { gemini } from '../services/gemini';
import { BingoCard, BingoRoom, OnlinePlayer } from '../types';

const BingoView: React.FC = () => {
  const [currentRoom, setCurrentRoom] = useState<BingoRoom | null>(null);
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'result'>('lobby');
  const [myCard, setMyCard] = useState<BingoCard | null>(null);
  const [calledNumbers, setCalledNumbers] = useState<number[]>([]);
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [phrase, setPhrase] = useState('¡Preparen sus cartones!');
  const [players, setPlayers] = useState<OnlinePlayer[]>([]);
  const [isWinner, setIsWinner] = useState(false);

  // Generar cartón de Bingo (90 números o 75)
  // Fix: Renamed 'matrix' to 'numbers' to match BingoCard type definition
  const generateCard = (): BingoCard => {
    const numbers: number[][] = Array(5).fill(null).map(() => Array(5).fill(0));
    const used = new Set<number>();
    
    // Rellenar columnas B-I-N-G-O (1-15, 16-30, etc.)
    for (let col = 0; col < 5; col++) {
      for (let row = 0; row < 5; row++) {
        if (col === 2 && row === 2) {
          numbers[row][col] = 0; // FREE SPACE
          continue;
        }
        let num;
        do {
          num = Math.floor(Math.random() * 15) + 1 + (col * 15);
        } while (used.has(num));
        used.add(num);
        numbers[row][col] = num;
      }
    }

    // Added missing required properties (username, roundId) to match updated BingoCard interface
    return {
      id: Math.random().toString(36).substr(2, 9),
      username: 'anonymous',
      roundId: 'lobby-round',
      numbers,
      marked: Array(5).fill(null).map((_, rIdx) => 
        Array(5).fill(false).map((_, cIdx) => rIdx === 2 && cIdx === 2)
      ),
      isWinner: false,
      cost: 5.00
    };
  };

  const rooms: BingoRoom[] = [
    { id: '1', name: 'Sala Lima Central', activePlayers: 124, jackpot: 5000, status: 'waiting' },
    { id: '2', name: 'Sala Cusco Imperial', activePlayers: 89, jackpot: 3500, status: 'playing' },
    { id: '3', name: 'Sala Arequipa Volcánica', activePlayers: 56, jackpot: 2000, status: 'waiting' },
  ];

  const joinRoom = (room: BingoRoom) => {
    setCurrentRoom(room);
    setGameState('playing');
    setMyCard(generateCard());
    setCalledNumbers([]);
    setCurrentNumber(null);
    setPlayers([
      { id: 'p1', name: 'Juan de Surco', avatar: '👨‍🦱', isReady: true, status: 'playing' },
      { id: 'p2', name: 'Maria de Trujillo', avatar: '👩‍🦰', isReady: true, status: 'playing' },
      { id: 'p3', name: 'Cuto16', avatar: '🦁', isReady: true, status: 'playing' },
    ]);
  };

  const markNumber = (row: number, col: number) => {
    if (!myCard || !currentNumber) return;
    const num = myCard.numbers[row][col];
    if (num === 0 || (num !== null && calledNumbers.includes(num))) {
      const newMarked = [...myCard.marked];
      newMarked[row][col] = true;
      setMyCard({ ...myCard, marked: newMarked });
      checkWin(newMarked);
    }
  };

  const checkWin = (marked: boolean[][]) => {
    // Check rows
    for (let r = 0; r < 5; r++) {
      if (marked[r].every(v => v)) {
        handleWin('LÍNEA');
        return;
      }
    }
    // Check Bingo (all marked)
    if (marked.flat().every(v => v)) {
      handleWin('BINGO');
    }
  };

  const handleWin = async (type: string) => {
    setIsWinner(true);
    // Fix: chat() is now correctly implemented in GeminiService
    const winPhrase = await gemini.chat(`¡Alguien cantó ${type}! Genera un mensaje de felicitación muy peruano y festivo.`);
    setPhrase(winPhrase.text);
  };

  const callNextNumber = useCallback(async () => {
    if (calledNumbers.length >= 75 || isWinner) return;
    
    let next;
    do {
      next = Math.floor(Math.random() * 75) + 1;
    } while (calledNumbers.includes(next));

    // Fix: generateBingoPhrase() is now correctly implemented in GeminiService
    const aiPhrase = await gemini.generateBingoPhrase(next);
    setPhrase(aiPhrase);
    setCurrentNumber(next);
    setCalledNumbers(prev => [next, ...prev]);
  }, [calledNumbers, isWinner]);

  // Simulación de juego online (número cada 5 segundos)
  useEffect(() => {
    let interval: any;
    if (gameState === 'playing' && !isWinner) {
      interval = setInterval(() => {
        callNextNumber();
      }, 7000);
    }
    return () => clearInterval(interval);
  }, [gameState, isWinner, callNextNumber]);

  if (gameState === 'lobby') {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
        <div className="text-center">
          <h2 className="text-4xl font-black text-zinc-100 mb-2">Salas de Juego Online</h2>
          <p className="text-zinc-500">Selecciona una sala para empezar a jugar con otros peruanos.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {rooms.map(room => (
            <div key={room.id} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 hover:border-red-500/50 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3">
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${room.status === 'waiting' ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'}`}>
                  {room.status === 'waiting' ? 'DISPONIBLE' : 'EN JUEGO'}
                </span>
              </div>
              <h3 className="text-xl font-bold text-zinc-100 mb-4">{room.name}</h3>
              <div className="space-y-2 mb-6">
                <p className="text-sm text-zinc-400 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                  {room.activePlayers} jugadores
                </p>
                <p className="text-sm text-amber-500 font-bold flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  Pozo: S/ {room.jackpot.toLocaleString()}
                </p>
              </div>
              <button 
                onClick={() => joinRoom(room)}
                className="w-full py-3 bg-zinc-800 group-hover:bg-red-600 rounded-xl text-zinc-300 group-hover:text-white font-bold transition-all"
              >
                Unirse a la Sala
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in zoom-in-95 duration-500">
      
      {/* Sidebar: Players & Chat */}
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 backdrop-blur-md">
          <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Jugadores en Vivo</h4>
          <div className="space-y-4">
            {players.map(p => (
              <div key={p.id} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-xl shadow-inner">
                  {p.avatar}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-zinc-200">{p.name}</p>
                  <p className="text-[10px] text-zinc-500 uppercase">{p.status}</p>
                </div>
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              </div>
            ))}
            <div className="flex items-center gap-3 opacity-50">
              <div className="w-10 h-10 rounded-full bg-indigo-600/20 flex items-center justify-center text-indigo-400">
                <span className="text-xs font-bold">TU</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-indigo-400 italic">Tú (Jugando)</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="lg:col-span-6 space-y-8">
        {/* Caller Section */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-600 via-white to-red-600" />
          <div className="flex justify-between items-center mb-6">
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{currentRoom?.name}</span>
            <span className="text-xs font-bold text-red-500">EN VIVO</span>
          </div>
          
          <div className="flex items-center justify-center gap-8 mb-4">
            <div className="w-32 h-32 rounded-full bg-zinc-950 border-4 border-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.3)] flex items-center justify-center">
              <span className="text-6xl font-black text-zinc-100">{currentNumber || '--'}</span>
            </div>
          </div>
          
          <p className="text-lg font-bold text-zinc-300 italic min-h-[3rem]">
            "{phrase}"
          </p>
        </div>

        {/* My Card Section */}
        <div className="bg-white rounded-3xl p-6 shadow-2xl relative">
          <div className="flex justify-between items-center mb-4 px-2">
            <h3 className="text-zinc-900 font-black italic text-2xl">BINGO PERÚ</h3>
            <div className="flex gap-1">
              {['B','I','N','G','O'].map(l => (
                <span key={l} className="w-8 h-8 rounded bg-red-600 text-white flex items-center justify-center font-bold">{l}</span>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-5 gap-2 md:gap-4">
            {myCard?.numbers.map((row, rIdx) => 
              row.map((num, cIdx) => (
                <button
                  key={`${rIdx}-${cIdx}`}
                  onClick={() => markNumber(rIdx, cIdx)}
                  disabled={num === 0}
                  className={`aspect-square rounded-xl md:rounded-2xl flex flex-col items-center justify-center transition-all transform active:scale-90 border-2 ${
                    myCard.marked[rIdx][cIdx]
                      ? 'bg-red-600 border-red-700 shadow-inner'
                      : 'bg-zinc-100 border-zinc-200 hover:border-red-400'
                  }`}
                >
                  {num === 0 ? (
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">FREE</span>
                  ) : (
                    <>
                      <span className={`text-xl md:text-3xl font-black ${myCard.marked[rIdx][cIdx] ? 'text-white' : 'text-zinc-800'}`}>
                        {num}
                      </span>
                    </>
                  )}
                  {myCard.marked[rIdx][cIdx] && num !== 0 && (
                    <div className="w-2 h-2 rounded-full bg-white/50 mt-1" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Right Sidebar: Controls & Stats */}
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
          <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Últimos Números</h4>
          <div className="grid grid-cols-4 gap-2">
            {calledNumbers.slice(1, 13).map((n, i) => (
              <div key={i} className="bg-zinc-800 rounded-lg p-2 text-center text-xs font-bold text-zinc-400">
                {n}
              </div>
            ))}
          </div>
        </div>

        <button 
          onClick={() => setGameState('lobby')}
          className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl text-zinc-400 font-bold transition-all flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
          Salir de la Sala
        </button>

        {isWinner && (
          <div className="bg-amber-500 p-6 rounded-3xl text-zinc-950 animate-bounce">
            <p className="font-black text-center text-2xl uppercase tracking-tighter">¡BINGO!</p>
            <p className="text-xs font-bold text-center mt-1">Has ganado esta ronda</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default BingoView;
