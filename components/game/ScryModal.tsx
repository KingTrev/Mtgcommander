'use client';

import { useState } from 'react';
import type { GameCard } from '@/types/mtg';
import { useGameStore } from '@/lib/store/gameStore';
import CardComponent from './CardComponent';

interface Props {
  playerId: string;
  library: GameCard[];
}

export default function ScryModal({ playerId, library }: Props) {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(1);
  const { putOnTopOfLibrary, putOnBottomOfLibrary, shuffleLibrary, log } = useGameStore();

  const peek = library.slice(0, count);

  const done = () => {
    log(`${playerId} finished scrying ${count}`, playerId);
    setOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-[10px] text-gray-500 hover:text-emerald-400 px-1.5 py-0.5 bg-[#0d1f15] rounded border border-gray-700"
      >
        Scry
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-[#0d1f15] border border-emerald-900 rounded-2xl shadow-2xl max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-800">
              <h2 className="text-lg font-bold text-gray-100">Scry / Look at Top of Library</h2>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-white text-xl">✕</button>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <label className="text-sm text-gray-400">Look at top</label>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, library.length)}
                  value={count}
                  onChange={(e) => setCount(Math.max(1, Math.min(library.length, parseInt(e.target.value) || 1)))}
                  className="w-16 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-center text-white text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <label className="text-sm text-gray-400">card(s)</label>
                <span className="text-xs text-gray-600">({library.length} in library)</span>
              </div>

              {peek.length === 0 ? (
                <p className="text-gray-600 italic text-sm">Library is empty</p>
              ) : (
                <>
                  <p className="text-xs text-gray-500 mb-3">
                    Right-click any card to put it on top or bottom. Cards stay in current order until you move them.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {peek.map((card, i) => (
                      <div key={card.instanceId} className="flex flex-col items-center gap-1">
                        <span className="text-[9px] text-gray-600">#{i + 1}</span>
                        <CardComponent card={card} playerId={playerId} size="lg" showFace />
                        <div className="flex gap-1">
                          <button
                            onClick={() => putOnTopOfLibrary(playerId, card.instanceId)}
                            className="text-[9px] bg-emerald-900/60 hover:bg-emerald-800 text-emerald-300 px-1.5 py-0.5 rounded"
                          >
                            Top
                          </button>
                          <button
                            onClick={() => putOnBottomOfLibrary(playerId, card.instanceId)}
                            className="text-[9px] bg-gray-800 hover:bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded"
                          >
                            Bottom
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="flex gap-2 pt-3 border-t border-gray-800">
                <button
                  onClick={done}
                  className="flex-1 py-2 bg-emerald-700 hover:bg-emerald-600 rounded-lg text-sm text-white font-medium"
                >
                  Done
                </button>
                <button
                  onClick={() => { shuffleLibrary(playerId); setOpen(false); }}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300"
                >
                  Shuffle Library
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
