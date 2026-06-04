'use client';

import { useState } from 'react';
import { useGameStore } from '@/lib/store/gameStore';

const DICE = [4, 6, 8, 10, 12, 20];

interface Roll { die: number | 'coin'; result: number | 'H' | 'T'; ts: number }

export default function DiceRoller() {
  const { log, gameState } = useGameStore();
  const [rolls, setRolls] = useState<Roll[]>([]);

  const roll = (sides: number) => {
    const result = Math.floor(Math.random() * sides) + 1;
    const r: Roll = { die: sides, result, ts: Date.now() };
    setRolls((prev) => [r, ...prev.slice(0, 9)]);
    const activePlayer = gameState?.players[gameState.activePlayerIndex];
    log(`${activePlayer?.name ?? 'Someone'} rolled d${sides}: ${result}${result === sides ? ' (MAX!)' : result === 1 ? ' (min)' : ''}`, activePlayer?.id);
  };

  const flip = () => {
    const result: 'H' | 'T' = Math.random() < 0.5 ? 'H' : 'T';
    const r: Roll = { die: 'coin', result, ts: Date.now() };
    setRolls((prev) => [r, ...prev.slice(0, 9)]);
    const activePlayer = gameState?.players[gameState.activePlayerIndex];
    log(`${activePlayer?.name ?? 'Someone'} flipped a coin: ${result === 'H' ? 'Heads' : 'Tails'}`, activePlayer?.id);
  };

  return (
    <div className="bg-[#0d1f15] rounded-xl border border-gray-800 p-3">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Dice & Coin</h3>
      <div className="grid grid-cols-3 gap-1 mb-2">
        {DICE.map((d) => (
          <button
            key={d}
            onClick={() => roll(d)}
            className="py-1.5 bg-[#122a1c] hover:bg-[#183524] border border-gray-700 hover:border-emerald-700 rounded-lg text-xs text-gray-300 hover:text-white font-medium transition-colors"
          >
            d{d}
          </button>
        ))}
      </div>
      <button
        onClick={flip}
        className="w-full py-1.5 bg-[#122a1c] hover:bg-[#183524] border border-gray-700 hover:border-yellow-700 rounded-lg text-xs text-yellow-400 hover:text-yellow-300 font-medium transition-colors mb-2"
      >
        🪙 Flip Coin
      </button>

      {rolls.length > 0 && (
        <div className="space-y-0.5 border-t border-gray-800 pt-2">
          {rolls.map((r, i) => {
            const isMax = r.die !== 'coin' && r.result === r.die;
            const isMin = r.die !== 'coin' && r.result === 1;
            return (
              <div
                key={r.ts}
                className={`flex justify-between text-xs px-1 ${
                  i === 0 ? 'text-white font-bold' : 'text-gray-600'
                }`}
              >
                <span>{r.die === 'coin' ? 'Coin' : `d${r.die}`}</span>
                <span className={isMax ? 'text-emerald-400' : isMin ? 'text-red-400' : ''}>
                  {r.result}
                  {isMax ? ' ★' : isMin ? ' ✗' : ''}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
