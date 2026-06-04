'use client';

import { useState } from 'react';
import type { Player } from '@/types/mtg';
import { useGameStore } from '@/lib/store/gameStore';

export default function CommanderDamageTracker({ players }: { players: Player[] }) {
  const { addCommanderDamage } = useGameStore();
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="bg-[#0d1f15] rounded-xl border border-gray-800">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-3 py-2 text-left text-xs font-bold text-gray-400 flex items-center justify-between"
      >
        Commander Damage
        <span className="text-gray-600">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div className="px-3 pb-3 overflow-x-auto">
          <p className="text-[9px] text-gray-700 mb-2">Row = attacker's commander → Column = defender. 21+ is lethal.</p>
          <table className="text-xs w-full">
            <thead>
              <tr>
                <th className="text-left text-gray-600 pb-1 pr-2 text-[10px]">From ↓ To →</th>
                {players.map((p) => (
                  <th key={p.id} className="text-center pb-1 px-1 text-[10px]" style={{ color: p.playerColor }}>
                    {p.name.slice(0, 5)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {players.map((from) => (
                <tr key={from.id}>
                  <td className="pr-2 text-[10px] font-medium py-0.5" style={{ color: from.playerColor }}>
                    {from.name.slice(0, 8)}
                  </td>
                  {players.map((to) => {
                    if (from.id === to.id)
                      return <td key={to.id} className="text-center px-1 text-gray-800">—</td>;
                    const dmg = to.commanderDamage[from.id] ?? 0;
                    return (
                      <td key={to.id} className="text-center px-0.5 py-0.5">
                        <div className="flex items-center justify-center gap-0.5">
                          <button
                            onClick={() => addCommanderDamage(from.id, to.id, -1)}
                            className="text-gray-700 hover:text-red-400 w-3.5 h-3.5 flex items-center justify-center text-[10px]"
                          >−</button>
                          <span
                            className={`font-bold text-[11px] min-w-[16px] text-center ${
                              dmg >= 21 ? 'text-red-400' : dmg >= 15 ? 'text-yellow-400' : 'text-gray-400'
                            }`}
                          >
                            {dmg}
                          </span>
                          <button
                            onClick={() => addCommanderDamage(from.id, to.id, 1)}
                            className="text-gray-700 hover:text-green-400 w-3.5 h-3.5 flex items-center justify-center text-[10px]"
                          >+</button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
