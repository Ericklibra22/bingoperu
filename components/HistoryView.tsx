
import React, { useMemo } from 'react';
import { db } from '../services/database';
import { User, Transaction } from '../types';

interface HistoryViewProps {
  user: User;
}

const HistoryView: React.FC<HistoryViewProps> = ({ user }) => {
  const transactions = useMemo(() => {
    return db.getTransactionsByUsername(user.username).sort((a, b) => b.timestamp - a.timestamp);
  }, [user.username]);

  const stats = useMemo(() => {
    return transactions.reduce((acc, tx) => {
      if (tx.amount > 0) acc.totalWon += tx.amount;
      else acc.totalSpent += Math.abs(tx.amount);
      return acc;
    }, { totalWon: 0, totalSpent: 0 });
  }, [transactions]);

  const netProfit = stats.totalWon - stats.totalSpent;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* PANEL DE ESTADÍSTICAS AVANZADAS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-[32px] backdrop-blur-xl shadow-xl">
          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Total en Premios</p>
          <p className="text-4xl font-black text-green-400 italic tabular-nums">S/ {stats.totalWon.toFixed(2)}</p>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-[32px] backdrop-blur-xl shadow-xl">
          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Inversión Total</p>
          <p className="text-4xl font-black text-red-500 italic tabular-nums">S/ {stats.totalSpent.toFixed(2)}</p>
        </div>
        <div className={`p-8 rounded-[32px] backdrop-blur-xl shadow-2xl border ${netProfit >= 0 ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Balance Neto</p>
          <p className={`text-4xl font-black italic tabular-nums ${netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {netProfit >= 0 ? '+' : ''}S/ {netProfit.toFixed(2)}
          </p>
        </div>
      </div>

      {/* LIBRO CONTABLE DETALLADO */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-[40px] overflow-hidden shadow-2xl">
        <div className="px-10 py-8 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/40">
          <h3 className="text-xl font-black uppercase tracking-tighter italic text-white">Libro Contable VIP</h3>
          <div className="flex gap-4">
             <span className="text-[10px] font-bold text-zinc-500 uppercase px-4 py-1.5 bg-zinc-900 rounded-full border border-zinc-800">
               {transactions.length} Operaciones
             </span>
             <span className="text-[10px] font-bold text-amber-500 uppercase px-4 py-1.5 bg-amber-500/10 rounded-full border border-amber-500/20">
               {user.totalWins || 0} Bingo's Ganados
             </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-950/60">
                <th className="px-10 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Fecha / Auditoría</th>
                <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Concepto Detallado</th>
                <th className="px-6 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest">ID Operación</th>
                <th className="px-10 py-5 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Impacto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-zinc-800/30 transition-colors group">
                  <td className="px-10 py-6">
                    <p className="text-xs font-bold text-zinc-300">
                      {new Date(tx.timestamp).toLocaleDateString()}
                    </p>
                    <p className="text-[10px] text-zinc-600 font-medium font-mono">
                      {new Date(tx.timestamp).toLocaleTimeString()}
                    </p>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full blur-[1px] ${tx.type === 'WIN_PRIZE' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : tx.type === 'BUY_CARD' ? 'bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.6)]' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]'}`} />
                      <div>
                        <p className="text-sm font-bold text-zinc-100 italic">{tx.description}</p>
                        <p className="text-[9px] font-black text-zinc-600 uppercase tracking-wider">Ronda: {tx.roundId || 'Sistema'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <span className="font-mono text-[10px] text-zinc-400 bg-black/60 px-3 py-1.5 rounded-lg border border-zinc-800/50">
                      {tx.id}
                    </span>
                  </td>
                  <td className={`px-10 py-6 text-right font-black text-sm tabular-nums ${tx.amount > 0 ? 'text-green-400' : 'text-red-500'}`}>
                    {tx.amount > 0 ? '+' : ''}S/ {tx.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-10 py-24 text-center">
                    <div className="opacity-20 flex flex-col items-center">
                      <span className="text-6xl mb-4">📉</span>
                      <p className="text-sm font-black uppercase tracking-[0.5em] text-zinc-500">Sin historial económico</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HistoryView;
