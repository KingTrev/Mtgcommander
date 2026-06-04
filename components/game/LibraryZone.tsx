'use client';

import { useState } from 'react';
import type { GameCard } from '@/types/mtg';
import { useGameStore } from '@/lib/store/gameStore';
import ScryModal from './ScryModal';
import clsx from 'clsx';

export default function LibraryZone({ cards, playerId }: { cards: GameCard[]; playerId: string }) {
  const { drawCards, shuffleLibrary, moveCard } = useGameStore();
  const [dragOver, setDragOver] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[9px] font-bold text-gray-600 uppercase tracking-wide">Library</span>

      <div
        className={clsx(
          'relative rounded-lg cursor-pointer border transition-colors',
          dragOver ? 'border-emerald-500' : 'border-gray-700'
        )}
        style={{ width: 50, height: 70 }}
        onClick={() => setMenuOpen((v) => !v)}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault(); setDragOver(false);
          const cardId = e.dataTransfer.getData('cardId');
          const pid = e.dataTransfer.getData('playerId');
          if (cardId && pid === playerId) moveCard(playerId, cardId, 'library');
        }}
      >
        {cards.length > 0 ? (
          <>
            {cards.length > 3 && <div className="absolute inset-0 rounded-lg bg-blue-950 border border-blue-800" style={{ transform: 'translate(4px,4px)' }} />}
            {cards.length > 1 && <div className="absolute inset-0 rounded-lg bg-blue-950 border border-blue-800" style={{ transform: 'translate(2px,2px)' }} />}
            <div className="relative w-full h-full rounded-lg flex flex-col items-center justify-center gap-0.5"
              style={{ background: 'linear-gradient(135deg,#1e3a5f,#0f2040)', border: '2px solid #3b5998' }}>
              <span className="text-white text-lg font-bold">{cards.length}</span>
              <span className="text-blue-400 text-[8px]">cards</span>
            </div>
          </>
        ) : (
          <div className="w-full h-full rounded-lg border-2 border-dashed border-gray-800 flex items-center justify-center">
            <span className="text-gray-700 text-xs">0</span>
          </div>
        )}
      </div>

      {menuOpen && (
        <div
          className="absolute z-50 bg-gray-950 border border-gray-700 rounded-xl shadow-2xl py-1.5 min-w-[150px]"
          onMouseLeave={() => setMenuOpen(false)}
        >
          <div className="px-3 py-1 text-[10px] font-bold text-gray-500 border-b border-gray-800 mb-1">
            Library ({cards.length})
          </div>
          {[1, 2, 3, 7].map((n) => (
            <button
              key={n}
              className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800"
              onClick={() => { drawCards(playerId, n); setMenuOpen(false); }}
            >
              Draw {n}
            </button>
          ))}
          <button
            className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800"
            onClick={() => { shuffleLibrary(playerId); setMenuOpen(false); }}
          >
            Shuffle
          </button>
          <div className="px-2 py-1">
            <ScryModal playerId={playerId} library={cards} />
          </div>
        </div>
      )}
    </div>
  );
}
