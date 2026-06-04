'use client';

import { useEffect, useRef, useState } from 'react';
import type { LogEntry, Player } from '@/types/mtg';

export default function GameLogPanel({ log, players }: { log: LogEntry[]; players: Player[] }) {
  const [expanded, setExpanded] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const playerMap = Object.fromEntries(players.map((p) => [p.id, p]));

  useEffect(() => {
    if (expanded) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [log.length, expanded]);

  return (
    <div className="bg-[#0d1f15] rounded-xl border border-gray-800">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-3 py-2 text-left text-xs font-bold text-gray-400 flex items-center justify-between"
      >
        Game Log ({log.length})
        <span className="text-gray-600">{expanded ? '▲' : '▼'}</span>
      </button>

      {!expanded && (
        <div className="px-3 pb-2 space-y-0.5">
          {log.slice(-4).reverse().map((entry) => (
            <p key={entry.id} className="text-[10px] text-gray-600 leading-4 truncate">{entry.message}</p>
          ))}
        </div>
      )}

      {expanded && (
        <div className="px-3 pb-3 max-h-56 overflow-y-auto">
          {log.map((entry) => {
            const p = entry.playerId ? playerMap[entry.playerId] : null;
            return (
              <div key={entry.id} className="py-0.5 border-b border-gray-900">
                {p && (
                  <span className="text-[10px] font-semibold mr-1" style={{ color: p.playerColor }}>
                    {p.name}:
                  </span>
                )}
                <span className="text-[10px] text-gray-500">{entry.message}</span>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
