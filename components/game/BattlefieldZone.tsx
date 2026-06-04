'use client';

import { useState } from 'react';
import type { GameCard } from '@/types/mtg';
import { useGameStore } from '@/lib/store/gameStore';
import CardComponent from './CardComponent';
import clsx from 'clsx';

function categorize(card: GameCard) {
  const t = card.typeLine.toLowerCase();
  if (t.includes('land')) return 'land';
  if (t.includes('creature')) return 'creature';
  if (t.includes('planeswalker')) return 'planeswalker';
  return 'other';
}

interface Props { cards: GameCard[]; playerId: string; playerColor: string }

export default function BattlefieldZone({ cards, playerId, playerColor }: Props) {
  const { moveCard, untapAll, createToken } = useGameStore();
  const [dragOver, setDragOver] = useState(false);
  const [tokenName, setTokenName] = useState('');
  const [showTokenInput, setShowTokenInput] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const cardId = e.dataTransfer.getData('cardId');
    const pid = e.dataTransfer.getData('playerId');
    if (cardId && pid === playerId) moveCard(playerId, cardId, 'battlefield');
  };

  const lands = cards.filter((c) => categorize(c) === 'land');
  const creatures = cards.filter((c) => categorize(c) === 'creature');
  const walkers = cards.filter((c) => categorize(c) === 'planeswalker');
  const other = cards.filter((c) => categorize(c) === 'other');

  return (
    <div
      className={clsx(
        'flex-1 rounded-xl border-2 p-2 min-h-[190px] transition-colors',
        dragOver ? 'border-emerald-500 bg-emerald-950/10' : 'border-transparent'
      )}
      style={{ background: `${playerColor}08`, borderColor: dragOver ? undefined : `${playerColor}25` }}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wide">
          Battlefield ({cards.length})
        </span>
        <div className="flex gap-1">
          <button
            onClick={() => untapAll(playerId)}
            className="text-[10px] text-gray-600 hover:text-emerald-400 px-1.5 py-0.5 bg-[#0d1f15] rounded border border-gray-800"
          >
            Untap All
          </button>
          {showTokenInput ? (
            <div className="flex gap-1">
              <input
                autoFocus
                type="text"
                value={tokenName}
                onChange={(e) => setTokenName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && tokenName.trim()) {
                    createToken(playerId, tokenName.trim());
                    setTokenName(''); setShowTokenInput(false);
                  }
                  if (e.key === 'Escape') setShowTokenInput(false);
                }}
                placeholder="Token name…"
                className="bg-[#0d1f15] border border-gray-700 rounded px-1.5 py-0.5 text-[10px] text-gray-100 placeholder-gray-700 w-28 focus:outline-none"
              />
              <button
                onClick={() => {
                  if (tokenName.trim()) { createToken(playerId, tokenName.trim()); setTokenName(''); }
                  setShowTokenInput(false);
                }}
                className="text-[10px] bg-emerald-800 hover:bg-emerald-700 text-white px-1.5 py-0.5 rounded"
              >
                +
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowTokenInput(true)}
              className="text-[10px] text-gray-600 hover:text-emerald-400 px-1.5 py-0.5 bg-[#0d1f15] rounded border border-gray-800"
            >
              + Token
            </button>
          )}
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="flex items-center justify-center h-28 text-gray-800 text-xs italic">
          Drag cards here to play them
        </div>
      ) : (
        <div className="space-y-2">
          {creatures.length > 0 && (
            <div>
              <div className="text-[9px] text-gray-700 uppercase mb-1">Creatures ({creatures.length})</div>
              <div className="flex flex-wrap gap-1">{creatures.map((c) => <CardComponent key={c.instanceId} card={c} playerId={playerId} size="md" />)}</div>
            </div>
          )}
          {walkers.length > 0 && (
            <div>
              <div className="text-[9px] text-gray-700 uppercase mb-1">Planeswalkers ({walkers.length})</div>
              <div className="flex flex-wrap gap-1">{walkers.map((c) => <CardComponent key={c.instanceId} card={c} playerId={playerId} size="md" />)}</div>
            </div>
          )}
          {other.length > 0 && (
            <div>
              <div className="text-[9px] text-gray-700 uppercase mb-1">Artifacts / Enchantments / Spells ({other.length})</div>
              <div className="flex flex-wrap gap-1">{other.map((c) => <CardComponent key={c.instanceId} card={c} playerId={playerId} size="md" />)}</div>
            </div>
          )}
          {lands.length > 0 && (
            <div>
              <div className="text-[9px] text-gray-700 uppercase mb-1">Lands ({lands.length})</div>
              <div className="flex flex-wrap gap-1">{lands.map((c) => <CardComponent key={c.instanceId} card={c} playerId={playerId} size="md" />)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
