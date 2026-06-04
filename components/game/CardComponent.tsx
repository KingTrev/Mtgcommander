'use client';

import { useState } from 'react';
import type { GameCard, CardZone } from '@/types/mtg';
import { useGameStore } from '@/lib/store/gameStore';
import clsx from 'clsx';

interface Props {
  card: GameCard;
  playerId: string;
  showFace?: boolean;
  size?: 'sm' | 'md' | 'lg';
  draggable?: boolean;
}

const W = { sm: 44, md: 63, lg: 90 };
const H = { sm: 62, md: 88, lg: 126 };

function CardBack({ w, h }: { w: number; h: number }) {
  return (
    <div
      className="card-img w-full h-full flex items-center justify-center"
      style={{
        width: w,
        height: h,
        background: 'linear-gradient(135deg, #1e3a5f 0%, #0f2040 50%, #1a3060 100%)',
        border: '2px solid #3b5998',
        boxShadow: 'inset 0 0 12px rgba(0,0,0,0.5)',
      }}
    >
      <div
        style={{
          width: w * 0.65,
          height: h * 0.65,
          border: '1px solid #4a6fa5',
          borderRadius: '50%',
          background: 'radial-gradient(circle, #2a4a7f 0%, #0d1f40 100%)',
        }}
      />
    </div>
  );
}

function counterLabel(card: GameCard) {
  const parts: string[] = [];
  if (card.plusCounters)    parts.push(`+${card.plusCounters}/+${card.plusCounters}`);
  if (card.minusCounters)   parts.push(`-${card.minusCounters}/-${card.minusCounters}`);
  if (card.loyaltyCounters) parts.push(`${card.loyaltyCounters}★`);
  if (card.chargeCounters)  parts.push(`${card.chargeCounters}c`);
  if (card.otherCounters)   parts.push(`${card.otherCounters}x`);
  return parts.join(' ');
}

export default function CardComponent({ card, playerId, showFace = true, size = 'md', draggable = true }: Props) {
  const { tapCard, moveCard, addCounter, returnCommanderToZone, putOnTopOfLibrary, putOnBottomOfLibrary } = useGameStore();
  const [showMenu, setShowMenu] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const w = W[size];
  const h = H[size];

  const imgUrl =
    !showFace || card.faceDown
      ? null
      : card.flipped && card.backImageUrl
      ? card.backImageUrl
      : card.imageUrl;

  const counters = counterLabel(card);

  const menuItems: { label: string; action: () => void }[] = [];

  if (card.zone === 'battlefield') {
    menuItems.push({ label: card.tapped ? '↺ Untap' : '↻ Tap', action: () => tapCard(playerId, card.instanceId) });
    menuItems.push({ label: '+1/+1 counter', action: () => addCounter(playerId, card.instanceId, 'plus', 1) });
    menuItems.push({ label: 'Remove +1/+1', action: () => addCounter(playerId, card.instanceId, 'plus', -1) });
    menuItems.push({ label: '-1/-1 counter', action: () => addCounter(playerId, card.instanceId, 'minus', 1) });
    menuItems.push({ label: 'Loyalty +1', action: () => addCounter(playerId, card.instanceId, 'loyalty', 1) });
    menuItems.push({ label: 'Loyalty -1', action: () => addCounter(playerId, card.instanceId, 'loyalty', -1) });
    menuItems.push({ label: 'Charge counter', action: () => addCounter(playerId, card.instanceId, 'charge', 1) });
    menuItems.push({ label: 'Remove charge', action: () => addCounter(playerId, card.instanceId, 'charge', -1) });
    menuItems.push({ label: '→ Hand', action: () => moveCard(playerId, card.instanceId, 'hand') });
    menuItems.push({ label: '→ Graveyard', action: () => moveCard(playerId, card.instanceId, 'graveyard') });
    menuItems.push({ label: '→ Exile', action: () => moveCard(playerId, card.instanceId, 'exile') });
    if (card.isCommander)
      menuItems.push({ label: '→ Command Zone', action: () => returnCommanderToZone(playerId, card.instanceId) });
  } else if (card.zone === 'hand') {
    menuItems.push({ label: '→ Battlefield', action: () => moveCard(playerId, card.instanceId, 'battlefield') });
    menuItems.push({ label: '→ Graveyard (discard)', action: () => moveCard(playerId, card.instanceId, 'graveyard') });
    menuItems.push({ label: '→ Exile', action: () => moveCard(playerId, card.instanceId, 'exile') });
    menuItems.push({ label: '→ Library (top)', action: () => putOnTopOfLibrary(playerId, card.instanceId) });
    menuItems.push({ label: '→ Library (bottom)', action: () => putOnBottomOfLibrary(playerId, card.instanceId) });
  } else if (card.zone === 'graveyard' || card.zone === 'exile') {
    menuItems.push({ label: '→ Hand', action: () => moveCard(playerId, card.instanceId, 'hand') });
    menuItems.push({ label: '→ Battlefield', action: () => moveCard(playerId, card.instanceId, 'battlefield') });
    menuItems.push({ label: '→ Library (top)', action: () => putOnTopOfLibrary(playerId, card.instanceId) });
    menuItems.push({ label: '→ Library (bottom)', action: () => putOnBottomOfLibrary(playerId, card.instanceId) });
    if (card.zone === 'graveyard')
      menuItems.push({ label: '→ Exile', action: () => moveCard(playerId, card.instanceId, 'exile') });
    else
      menuItems.push({ label: '→ Graveyard', action: () => moveCard(playerId, card.instanceId, 'graveyard') });
  } else if (card.zone === 'command') {
    menuItems.push({ label: '→ Battlefield (cast)', action: () => moveCard(playerId, card.instanceId, 'battlefield') });
  } else if (card.zone === 'library') {
    menuItems.push({ label: '→ Hand', action: () => moveCard(playerId, card.instanceId, 'hand') });
    menuItems.push({ label: '→ Battlefield', action: () => moveCard(playerId, card.instanceId, 'battlefield') });
    menuItems.push({ label: '→ Graveyard', action: () => moveCard(playerId, card.instanceId, 'graveyard') });
    menuItems.push({ label: '→ Exile', action: () => moveCard(playerId, card.instanceId, 'exile') });
    menuItems.push({ label: 'Put on top', action: () => putOnTopOfLibrary(playerId, card.instanceId) });
    menuItems.push({ label: 'Put on bottom', action: () => putOnBottomOfLibrary(playerId, card.instanceId) });
  }

  return (
    <div className="relative inline-block" style={{ width: card.tapped ? h : w }}>
      <div
        className={clsx('relative cursor-pointer select-none card-lift', card.tapped && 'tapped')}
        style={{ width: w, height: h }}
        onClick={() => card.zone === 'battlefield' && tapCard(playerId, card.instanceId)}
        onContextMenu={(e) => { e.preventDefault(); setShowMenu((v) => !v); }}
        draggable={draggable}
        onDragStart={(e) => {
          e.dataTransfer.setData('cardId', card.instanceId);
          e.dataTransfer.setData('playerId', playerId);
        }}
        onMouseEnter={() => setShowPreview(true)}
        onMouseLeave={() => { setShowPreview(false); setShowMenu(false); }}
      >
        {imgUrl ? (
          <img src={imgUrl} alt={card.name} className="card-img" style={{ width: w, height: h }} draggable={false} />
        ) : showFace && !card.faceDown ? (
          <div
            className="card-img flex items-center justify-center p-1"
            style={{
              width: w, height: h,
              background: 'linear-gradient(135deg, #1e3a2a, #0d1f15)',
              border: '1px solid #2d5a3d',
            }}
          >
            <span className="text-center text-[9px] text-emerald-300 leading-tight font-medium">{card.name}</span>
          </div>
        ) : (
          <CardBack w={w} h={h} />
        )}

        {counters && (
          <div className="absolute bottom-0.5 left-0 right-0 flex justify-center">
            <span className="bg-black/80 text-yellow-300 text-[8px] rounded px-0.5 font-bold leading-3">
              {counters}
            </span>
          </div>
        )}

        {card.isCommander && card.zone === 'battlefield' && (
          <div className="absolute top-0.5 left-0.5 bg-yellow-400 text-black text-[7px] font-black rounded px-0.5 leading-3">
            ★
          </div>
        )}
      </div>

      {/* Large preview fixed to bottom-left */}
      {showPreview && showFace && !card.faceDown && (
        <div className="fixed z-50 pointer-events-none" style={{ bottom: 12, left: 12 }}>
          {imgUrl ? (
            <img src={imgUrl} alt={card.name} className="card-img shadow-2xl" style={{ width: 200, height: 280 }} />
          ) : (
            <div
              className="card-img shadow-2xl flex items-center justify-center p-3"
              style={{ width: 200, height: 280, background: '#1e3a2a', border: '1px solid #2d5a3d' }}
            >
              <p className="text-emerald-300 text-sm font-medium text-center">{card.name}</p>
            </div>
          )}
          {(card.oracleText || card.typeLine) && (
            <div className="mt-1 bg-gray-950/95 border border-gray-700 rounded-lg p-2 max-w-[200px]">
              {card.typeLine && <p className="text-[10px] text-gray-400 italic mb-1">{card.typeLine}</p>}
              {card.manaCost && <p className="text-[10px] text-gray-400 mb-1">{card.manaCost}</p>}
              {card.oracleText && (
                <p className="text-[10px] text-gray-200 whitespace-pre-wrap leading-tight">{card.oracleText}</p>
              )}
              {card.isCommander && card.commanderCastCount > 0 && (
                <p className="text-[10px] text-yellow-400 mt-1 font-bold">
                  Commander tax: +{card.commanderCastCount * 2} (cast {card.commanderCastCount}×)
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {showMenu && (
        <div
          className="absolute z-50 bg-gray-950 border border-gray-700 rounded-xl shadow-2xl py-1.5 min-w-[170px]"
          style={{ top: '100%', left: 0 }}
          onMouseLeave={() => setShowMenu(false)}
        >
          <div className="px-3 py-1 text-[10px] font-bold text-gray-500 border-b border-gray-800 truncate mb-1">
            {card.name}
          </div>
          {menuItems.map((item, i) => (
            <button
              key={i}
              className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
              onClick={() => { item.action(); setShowMenu(false); }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
