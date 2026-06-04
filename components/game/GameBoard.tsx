'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/lib/store/gameStore';
import PlayerArea from './PlayerArea';
import LifeCounter from './LifeCounter';
import TurnPhaseTracker from './TurnPhaseTracker';
import CommanderDamageTracker from './CommanderDamageTracker';
import GameLogPanel from './GameLogPanel';
import DiceRoller from './DiceRoller';

export default function GameBoard() {
  const { gameState, resetGame } = useGameStore();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (!gameState) return null;
  const { players, activePlayerIndex } = gameState;

  const handleReset = () => {
    if (confirm('End the game and return to setup?')) {
      resetGame();
      router.push('/');
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#122a1c' }}>
      {/* Sidebar */}
      {sidebarOpen && (
        <aside className="w-72 flex-shrink-0 bg-[#0d1f15] border-r border-gray-900 flex flex-col overflow-y-auto">
          <div className="p-3 border-b border-gray-900 flex items-center justify-between flex-shrink-0">
            <h1 className="text-emerald-400 font-bold text-base tracking-tight">MTG Commander</h1>
            <button
              onClick={handleReset}
              className="text-[11px] text-gray-600 hover:text-red-400 px-2 py-1 rounded border border-gray-800"
            >
              End Game
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            <TurnPhaseTracker gameState={gameState} />

            <div className="space-y-2">
              <h3 className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">Life Totals</h3>
              {players.map((p, i) => (
                <LifeCounter key={p.id} player={p} isActive={i === activePlayerIndex} />
              ))}
            </div>

            <CommanderDamageTracker players={players} />
            <DiceRoller />
            <GameLogPanel log={gameState.log} players={players} />
          </div>
        </aside>
      )}

      {/* Sidebar toggle */}
      <button
        onClick={() => setSidebarOpen((v) => !v)}
        className="fixed top-1/2 -translate-y-1/2 z-20 bg-[#0d1f15] border border-gray-800 rounded-r-lg px-1 py-4 text-gray-600 hover:text-gray-300 text-xs transition-all"
        style={{ left: sidebarOpen ? 288 : 0 }}
      >
        {sidebarOpen ? '◀' : '▶'}
      </button>

      {/* Main board */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        {players.map((player, i) => (
          <PlayerArea
            key={player.id}
            player={player}
            isActive={i === activePlayerIndex}
            startCollapsed={players.length > 2 && i !== activePlayerIndex}
          />
        ))}
      </main>
    </div>
  );
}
