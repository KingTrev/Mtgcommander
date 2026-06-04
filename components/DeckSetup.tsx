'use client';

import { useState } from 'react';
import { useGameStore } from '@/lib/store/gameStore';
import type { PlayerSetup } from '@/types/mtg';
import { parseManualDecklist } from '@/lib/api/deck';

const BORDER = ['border-blue-500', 'border-red-500', 'border-green-500', 'border-amber-500'];
const LABEL  = ['text-blue-400',  'text-red-400',  'text-green-400',  'text-amber-400'];

export default function DeckSetup({ onStart }: { onStart: () => void }) {
  const { initGame, isLoading, loadingMessage, error } = useGameStore();
  const [playerCount, setPlayerCount] = useState(2);
  const [players, setPlayers] = useState<PlayerSetup[]>([
    { name: 'Player 1', deckUrl: '' },
    { name: 'Player 2', deckUrl: '' },
    { name: 'Player 3', deckUrl: '' },
    { name: 'Player 4', deckUrl: '' },
  ]);
  const [manualMode, setManualMode] = useState<number | null>(null);
  const [manualText, setManualText] = useState('');

  const update = (i: number, field: keyof PlayerSetup, val: string) => {
    const next = [...players];
    next[i] = { ...next[i], [field]: val };
    setPlayers(next);
  };

  const importManual = (i: number) => {
    const deck = parseManualDecklist(manualText);
    if (!deck.cards.length) { alert('No cards parsed — check format'); return; }
    update(i, 'deckUrl', `manual:${JSON.stringify(deck)}`);
    setManualMode(null);
    setManualText('');
  };

  const handleStart = async () => {
    const setups = players.slice(0, playerCount);
    if (setups.some((p) => !p.deckUrl.trim() || !p.name.trim())) {
      alert('Fill in all player names and deck URLs');
      return;
    }
    await initGame(setups);
    if (!useGameStore.getState().error) onStart();
  };

  return (
    <div className="bg-[#183524] rounded-2xl border border-emerald-900 p-8 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-200">Game Setup</h2>
        <div className="flex gap-2">
          {[2, 3, 4].map((n) => (
            <button
              key={n}
              onClick={() => setPlayerCount(n)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                playerCount === n ? 'bg-emerald-600 text-white' : 'bg-[#0d1f15] text-gray-400 hover:text-white'
              }`}
            >
              {n} Players
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        {Array.from({ length: playerCount }).map((_, i) => (
          <div key={i} className={`border rounded-xl p-4 ${BORDER[i]}`}>
            <label className={`block text-sm font-bold mb-2 ${LABEL[i]}`}>Player {i + 1}</label>
            <input
              type="text"
              placeholder={`Player ${i + 1} name`}
              value={players[i].name}
              onChange={(e) => update(i, 'name', e.target.value)}
              className="w-full bg-[#0d1f15] border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-600 mb-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="https://www.moxfield.com/decks/... or archidekt.com/decks/..."
                value={players[i].deckUrl.startsWith('manual:') ? '✓ Manual decklist imported' : players[i].deckUrl}
                readOnly={players[i].deckUrl.startsWith('manual:')}
                onChange={(e) => update(i, 'deckUrl', e.target.value)}
                className="flex-1 bg-[#0d1f15] border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                onClick={() => { setManualMode(i); setManualText(''); }}
                className="px-3 py-2 bg-[#0d1f15] border border-gray-700 rounded-lg text-xs text-gray-400 hover:text-white"
              >
                Paste List
              </button>
            </div>

            {manualMode === i && (
              <div className="mt-3">
                <p className="text-xs text-gray-500 mb-1">
                  Format: "1 Card Name" per line. Put "COMMANDER" on its own line before your commander.
                </p>
                <textarea
                  rows={9}
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder={`COMMANDER\n1 Atraxa, Praetors' Voice\n\n1 Sol Ring\n1 Command Tower\n1 Arcane Signet\n...`}
                  className="w-full bg-[#0d1f15] border border-gray-700 rounded-lg px-3 py-2 text-xs text-gray-100 placeholder-gray-600 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => importManual(i)}
                    className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 rounded-lg text-sm text-white"
                  >
                    Import
                  </button>
                  <button
                    onClick={() => setManualMode(null)}
                    className="px-3 py-1.5 bg-[#0d1f15] border border-gray-700 rounded-lg text-sm text-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-900/40 border border-red-700 rounded-lg text-red-300 text-sm">
          {error}
        </div>
      )}

      <button
        onClick={handleStart}
        disabled={isLoading}
        className="mt-6 w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl text-lg transition-colors"
      >
        {isLoading ? (loadingMessage || 'Loading…') : 'Start Game'}
      </button>

      <p className="mt-3 text-center text-xs text-gray-600">
        Card images via Scryfall · Fan-made, not affiliated with Wizards of the Coast
      </p>
    </div>
  );
}
