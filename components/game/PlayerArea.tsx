'use client';

import { useState } from 'react';
import type { Player } from '@/types/mtg';
import { useGameStore } from '@/lib/store/gameStore';
import CardComponent from './CardComponent';
import BattlefieldZone from './BattlefieldZone';
import LibraryZone from './LibraryZone';
import ZoneModal from './ZoneModal';
import clsx from 'clsx';

export default function PlayerArea({
  player,
  isActive,
  startCollapsed = false,
}: {
  player: Player;
  isActive: boolean;
  startCollapsed?: boolean;
}) {
  const { drawCards, moveCard } = useGameStore();
  const [collapsed, setCollapsed] = useState(startCollapsed);

  const library = player.cards.filter((c) => c.zone === 'library');
  const hand = player.cards.filter((c) => c.zone === 'hand');
  const battlefield = player.cards.filter((c) => c.zone === 'battlefield');
  const graveyard = player.cards.filter((c) => c.zone === 'graveyard');
  const exile = player.cards.filter((c) => c.zone === 'exile');
  const commandZone = player.cards.filter((c) => c.zone === 'command');

  return (
    <div
      className={clsx('rounded-xl border-2 transition-all', player.isEliminated && 'opacity-50')}
      style={{
        borderColor: isActive ? player.playerColor : `${player.playerColor}40`,
        background: `${player.playerColor}06`,
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-2 cursor-pointer"
        onClick={() => setCollapsed((v) => !v)}
      >
        <div className="flex items-center gap-3">
          <span className="font-bold text-base" style={{ color: player.playerColor }}>
            {player.name}
          </span>
          {isActive && !player.isEliminated && (
            <span className="text-xs bg-emerald-700 text-white px-2 py-0.5 rounded-full">Active</span>
          )}
          {player.isEliminated && (
            <span className="text-xs bg-red-900 text-red-300 px-2 py-0.5 rounded-full">Eliminated</span>
          )}
          <span className="text-lg font-bold text-white">{player.life}</span>
          {player.poisonCounters > 0 && (
            <span className="text-xs text-purple-300">☠ {player.poisonCounters}</span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-600">
          <span>Hand: {hand.length}</span>
          <span>Lib: {library.length}</span>
          <span>BF: {battlefield.length}</span>
          <span>GY: {graveyard.length}</span>
          <span>{collapsed ? '▼' : '▲'}</span>
        </div>
      </div>

      {!collapsed && (
        <div className="px-4 pb-4 space-y-3">
          {/* Top row: commander, library, graveyard, exile */}
          <div className="flex flex-wrap items-end gap-3">
            {/* Commanders */}
            {commandZone.map((card) => (
              <div key={card.instanceId} className="flex flex-col items-center gap-0.5">
                <div className="text-[9px] text-yellow-500 font-bold uppercase">
                  Commander {card.commanderCastCount > 0 && `(+${card.commanderCastCount * 2} tax)`}
                </div>
                <CardComponent card={card} playerId={player.id} size="md" />
              </div>
            ))}

            {/* Library */}
            <LibraryZone cards={library} playerId={player.id} />

            {/* Graveyard modal */}
            <ZoneModal
              cards={graveyard}
              zone="graveyard"
              playerId={player.id}
              label="Graveyard"
              trigger={
                <div className="flex flex-col items-center gap-0.5 cursor-pointer group">
                  <span className="text-[9px] font-bold text-gray-600 uppercase tracking-wide">Graveyard</span>
                  <div
                    className="rounded-lg border border-gray-700 flex items-center justify-center group-hover:border-gray-500 transition-colors"
                    style={{ width: 50, height: 70, background: '#0d1f15' }}
                  >
                    {graveyard.length > 0 && graveyard[graveyard.length - 1].imageUrl ? (
                      <img
                        src={graveyard[graveyard.length - 1].imageUrl!}
                        alt="top of graveyard"
                        className="card-img w-full h-full object-cover opacity-80 group-hover:opacity-100"
                      />
                    ) : (
                      <span className="text-gray-600 text-sm font-bold">{graveyard.length}</span>
                    )}
                  </div>
                  <span className="text-[9px] text-gray-700">{graveyard.length} cards</span>
                </div>
              }
            />

            {/* Exile modal */}
            <ZoneModal
              cards={exile}
              zone="exile"
              playerId={player.id}
              label="Exile"
              trigger={
                <div className="flex flex-col items-center gap-0.5 cursor-pointer group">
                  <span className="text-[9px] font-bold text-gray-600 uppercase tracking-wide">Exile</span>
                  <div
                    className="rounded-lg border border-gray-700 flex items-center justify-center group-hover:border-gray-500 transition-colors"
                    style={{ width: 50, height: 70, background: '#0d1f15' }}
                  >
                    <span className="text-gray-600 text-sm font-bold">{exile.length}</span>
                  </div>
                  <span className="text-[9px] text-gray-700">{exile.length} cards</span>
                </div>
              }
            />
          </div>

          {/* Hand */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wide">
                Hand ({hand.length})
              </span>
              <button
                onClick={() => drawCards(player.id, 1)}
                className="text-[10px] text-gray-600 hover:text-emerald-400 px-1.5 py-0.5 bg-[#0d1f15] rounded border border-gray-800"
              >
                Draw 1
              </button>
            </div>
            <div
              className="flex flex-wrap gap-1 min-h-[76px] rounded-lg border border-gray-800 p-1 bg-[#0d1f15]/50"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const cardId = e.dataTransfer.getData('cardId');
                const pid = e.dataTransfer.getData('playerId');
                if (cardId && pid === player.id) moveCard(player.id, cardId, 'hand');
              }}
            >
              {hand.map((card) => (
                <CardComponent key={card.instanceId} card={card} playerId={player.id} size="md" showFace />
              ))}
              {hand.length === 0 && (
                <span className="text-gray-800 text-xs italic self-center ml-2">Empty — draw to start</span>
              )}
            </div>
          </div>

          {/* Battlefield */}
          <BattlefieldZone cards={battlefield} playerId={player.id} playerColor={player.playerColor} />
        </div>
      )}
    </div>
  );
}
