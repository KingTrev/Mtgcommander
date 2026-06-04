'use client';

import { useState } from 'react';
import type { Player } from '@/types/mtg';
import { useGameStore } from '@/lib/store/gameStore';

export default function LifeCounter({ player, isActive }: { player: Player; isActive: boolean }) {
  const { changeLife, setLife, addPoison, addEnergy, eliminatePlayer } = useGameStore();
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(String(player.life));
  const [showExtra, setShowExtra] = useState(false);

  const commit = () => {
    const n = parseInt(val, 10);
    if (!isNaN(n)) setLife(player.id, n);
    setEditing(false);
  };

  const lifeColor =
    player.life <= 0 ? 'text-red-400'
    : player.life <= 10 ? 'text-orange-400'
    : player.life <= 20 ? 'text-yellow-300'
    : 'text-white';

  return (
    <div
      className={`rounded-xl border p-3 select-none ${player.isEliminated ? 'opacity-40' : ''}`}
      style={{ borderColor: player.playerColor, background: `${player.playerColor}15` }}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-bold truncate max-w-[110px]" style={{ color: player.playerColor }}>
          {player.name}
          {player.isEliminated && <span className="ml-1 text-red-400 text-xs">☠ Out</span>}
        </span>
        <div className="flex items-center gap-1">
          {isActive && !player.isEliminated && (
            <span className="text-[10px] bg-emerald-700 text-white px-1.5 py-0.5 rounded-full">Active</span>
          )}
          <button onClick={() => setShowExtra((v) => !v)} className="text-gray-600 hover:text-gray-400 text-xs px-1">···</button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => changeLife(player.id, -1)}
          className="w-8 h-8 rounded-lg bg-red-900/50 hover:bg-red-800 text-red-300 font-bold text-xl flex items-center justify-center"
        >−</button>

        {editing ? (
          <input
            type="number"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && commit()}
            autoFocus
            className="w-16 text-center bg-[#0d1f15] border border-emerald-700 rounded text-white text-xl font-bold focus:outline-none"
          />
        ) : (
          <span
            className={`text-3xl font-bold cursor-pointer min-w-[48px] text-center ${lifeColor}`}
            onClick={() => { setEditing(true); setVal(String(player.life)); }}
          >
            {player.life}
          </span>
        )}

        <button
          onClick={() => changeLife(player.id, 1)}
          className="w-8 h-8 rounded-lg bg-green-900/50 hover:bg-green-800 text-green-300 font-bold text-xl flex items-center justify-center"
        >+</button>
      </div>

      {(player.poisonCounters > 0 || player.energyCounters > 0) && (
        <div className="flex gap-3 mt-1 text-xs">
          {player.poisonCounters > 0 && (
            <span className={player.poisonCounters >= 10 ? 'text-purple-300 font-bold' : 'text-purple-400'}>
              ☠ {player.poisonCounters}/10
            </span>
          )}
          {player.energyCounters > 0 && (
            <span className="text-yellow-400">⚡ {player.energyCounters}</span>
          )}
        </div>
      )}

      {showExtra && (
        <div className="mt-2 grid grid-cols-2 gap-1 text-xs border-t border-gray-800 pt-2">
          {[-5, -3, -2, 2, 3, 5].map((n) => (
            <button
              key={n}
              onClick={() => changeLife(player.id, n)}
              className={`rounded px-2 py-1 font-medium ${n < 0 ? 'bg-red-900/40 hover:bg-red-900/60 text-red-300' : 'bg-green-900/40 hover:bg-green-900/60 text-green-300'}`}
            >
              {n > 0 ? '+' : ''}{n}
            </button>
          ))}
          <button onClick={() => addPoison(player.id, 1)} className="bg-purple-900/40 hover:bg-purple-900/60 rounded px-2 py-1 text-purple-300">+Poison</button>
          <button onClick={() => addPoison(player.id, -1)} className="bg-purple-900/40 hover:bg-purple-900/60 rounded px-2 py-1 text-purple-300">−Poison</button>
          <button onClick={() => addEnergy(player.id, 1)} className="bg-yellow-900/40 hover:bg-yellow-900/60 rounded px-2 py-1 text-yellow-300">+Energy</button>
          <button onClick={() => addEnergy(player.id, -1)} className="bg-yellow-900/40 hover:bg-yellow-900/60 rounded px-2 py-1 text-yellow-300">−Energy</button>
          <button onClick={() => setLife(player.id, 40)} className="col-span-2 bg-[#0d1f15] hover:bg-[#122a1c] rounded px-2 py-1 text-gray-500 border border-gray-700">Reset to 40</button>
          {!player.isEliminated && (
            <button
              onClick={() => { if (confirm(`Eliminate ${player.name}?`)) eliminatePlayer(player.id); }}
              className="col-span-2 bg-red-900/40 hover:bg-red-900/70 rounded px-2 py-1 text-red-400 border border-red-900"
            >
              ☠ Eliminate Player
            </button>
          )}
        </div>
      )}
    </div>
  );
}
