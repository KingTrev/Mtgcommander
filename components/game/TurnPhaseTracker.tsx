'use client';

import type { GameState } from '@/types/mtg';
import { PHASE_ORDER, PHASE_LABELS } from '@/types/mtg';
import { useGameStore } from '@/lib/store/gameStore';

export default function TurnPhaseTracker({ gameState }: { gameState: GameState }) {
  const { nextPhase, prevPhase, endTurn } = useGameStore();
  const active = gameState.players[gameState.activePlayerIndex];
  const phaseIdx = PHASE_ORDER.indexOf(gameState.phase);

  return (
    <div className="bg-[#0d1f15] rounded-xl border border-gray-800 p-3">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="text-[10px] text-gray-600">Turn {gameState.turnNumber}</div>
          <div className="text-sm font-bold" style={{ color: active.playerColor }}>{active.name}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-gray-600">Phase</div>
          <div className="text-sm font-semibold text-emerald-300">{PHASE_LABELS[gameState.phase]}</div>
        </div>
      </div>

      {/* Phase progress bar */}
      <div className="flex gap-0.5 mb-3">
        {PHASE_ORDER.map((ph, i) => (
          <div
            key={ph}
            title={PHASE_LABELS[ph]}
            className={`h-1 flex-1 rounded-full ${
              i < phaseIdx ? 'bg-emerald-800' : i === phaseIdx ? 'bg-emerald-400' : 'bg-gray-800'
            }`}
          />
        ))}
      </div>

      <div className="flex gap-1.5">
        <button
          onClick={prevPhase}
          className="flex-1 py-1.5 bg-[#122a1c] hover:bg-[#183524] border border-gray-700 rounded-lg text-xs text-gray-400"
        >
          ← Back
        </button>
        <button
          onClick={nextPhase}
          className="flex-1 py-1.5 bg-emerald-700 hover:bg-emerald-600 rounded-lg text-xs text-white font-semibold"
        >
          Next →
        </button>
        <button
          onClick={endTurn}
          className="flex-1 py-1.5 bg-blue-800 hover:bg-blue-700 rounded-lg text-xs text-white font-semibold"
        >
          End Turn
        </button>
      </div>
    </div>
  );
}
