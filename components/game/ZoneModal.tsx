'use client';

import { useState } from 'react';
import type { GameCard, CardZone } from '@/types/mtg';
import CardComponent from './CardComponent';

interface Props {
  cards: GameCard[];
  zone: CardZone;
  playerId: string;
  label: string;
  trigger: React.ReactNode;
}

export default function ZoneModal({ cards, playerId, label, trigger }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div onClick={() => setOpen(true)} className="cursor-pointer">{trigger}</div>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-[#0d1f15] border border-emerald-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-800">
              <h2 className="text-lg font-bold text-gray-100">
                {label}
                <span className="ml-2 text-sm text-gray-500 font-normal">({cards.length} cards)</span>
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="text-gray-500 hover:text-white text-xl leading-none"
              >
                ✕
              </button>
            </div>

            {cards.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-gray-600 text-sm italic py-10">
                Empty
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-5">
                <div className="flex flex-wrap gap-2">
                  {cards.map((card) => (
                    <CardComponent
                      key={card.instanceId}
                      card={card}
                      playerId={playerId}
                      size="lg"
                      showFace
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
