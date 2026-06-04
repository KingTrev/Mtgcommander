'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  GameState,
  Player,
  GameCard,
  CardZone,
  TurnPhase,
  PlayerSetup,
  LogEntry,
} from '@/types/mtg';
import { PHASE_ORDER } from '@/types/mtg';
import { importDeck } from '@/lib/api/deck';
import { fetchCardsByNames } from '@/lib/api/scryfall';
import { buildPlayer } from '@/lib/game/engine';

let _logId = 0;
const logId = () => `log-${Date.now()}-${++_logId}`;

interface GameStore {
  gameState: GameState | null;
  isLoading: boolean;
  loadingMessage: string;
  error: string | null;

  initGame: (setups: PlayerSetup[]) => Promise<void>;
  resetGame: () => void;

  nextPhase: () => void;
  prevPhase: () => void;
  endTurn: () => void;

  moveCard: (playerId: string, cardId: string, toZone: CardZone) => void;
  tapCard: (playerId: string, cardId: string) => void;
  untapAll: (playerId: string) => void;
  drawCards: (playerId: string, count: number) => void;
  shuffleLibrary: (playerId: string) => void;
  flipCard: (playerId: string, cardId: string) => void;

  // Put a library card on top or bottom
  putOnTopOfLibrary: (playerId: string, cardId: string) => void;
  putOnBottomOfLibrary: (playerId: string, cardId: string) => void;

  addCounter: (
    playerId: string,
    cardId: string,
    type: 'plus' | 'minus' | 'loyalty' | 'charge' | 'other',
    delta: number
  ) => void;

  changeLife: (playerId: string, delta: number) => void;
  setLife: (playerId: string, value: number) => void;
  addCommanderDamage: (fromPlayerId: string, toPlayerId: string, amount: number) => void;
  addPoison: (playerId: string, amount: number) => void;
  addEnergy: (playerId: string, amount: number) => void;

  castCommanderFromZone: (playerId: string, cardId: string) => void;
  returnCommanderToZone: (playerId: string, cardId: string) => void;

  createToken: (playerId: string, name: string, typeLine?: string) => void;
  eliminatePlayer: (playerId: string) => void;

  log: (message: string, playerId?: string) => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      gameState: null,
      isLoading: false,
      loadingMessage: '',
      error: null,

      async initGame(setups) {
        set({ isLoading: true, error: null, loadingMessage: 'Importing decks…' });
        try {
          const rawDecks = await Promise.all(
            setups.map(async (s) => {
              try {
                return await importDeck(s.deckUrl);
              } catch {
                throw new Error(`Failed to import deck for ${s.name}`);
              }
            })
          );

          set({ loadingMessage: 'Fetching card images from Scryfall…' });
          const allNames = rawDecks.flatMap((d) => d.cards.map((c) => c.name));
          const scryfallMap = await fetchCardsByNames(allNames);

          const players: Player[] = rawDecks.map((deck, i) =>
            buildPlayer(setups[i].name, setups[i].deckUrl, deck, scryfallMap, `player-${i + 1}`, i)
          );

          const gameState: GameState = {
            id: `game-${Date.now()}`,
            players,
            activePlayerIndex: 0,
            turnNumber: 1,
            phase: 'untap',
            log: [{ id: logId(), timestamp: Date.now(), message: 'Game started! Draw your opening hands.' }],
            startedAt: Date.now(),
          };

          set({ gameState, isLoading: false, loadingMessage: '' });
        } catch (err) {
          set({
            isLoading: false,
            loadingMessage: '',
            error: err instanceof Error ? err.message : 'Unknown error',
          });
        }
      },

      resetGame() {
        set({ gameState: null, error: null });
      },

      nextPhase() {
        const gs = get().gameState;
        if (!gs) return;
        const idx = PHASE_ORDER.indexOf(gs.phase);
        if (idx < PHASE_ORDER.length - 1) {
          set({ gameState: { ...gs, phase: PHASE_ORDER[idx + 1] } });
        } else {
          get().endTurn();
        }
      },

      prevPhase() {
        const gs = get().gameState;
        if (!gs) return;
        const idx = PHASE_ORDER.indexOf(gs.phase);
        if (idx > 0) set({ gameState: { ...gs, phase: PHASE_ORDER[idx - 1] } });
      },

      endTurn() {
        const gs = get().gameState;
        if (!gs) return;
        // Skip eliminated players
        let nextIdx = (gs.activePlayerIndex + 1) % gs.players.length;
        let safety = gs.players.length;
        while (gs.players[nextIdx].isEliminated && safety-- > 0) {
          nextIdx = (nextIdx + 1) % gs.players.length;
        }
        const nextTurn = nextIdx <= gs.activePlayerIndex ? gs.turnNumber + 1 : gs.turnNumber;
        const entry: LogEntry = {
          id: logId(),
          timestamp: Date.now(),
          message: `Turn ${nextTurn} — ${gs.players[nextIdx].name}'s turn begins`,
        };
        set({
          gameState: {
            ...gs,
            activePlayerIndex: nextIdx,
            turnNumber: nextTurn,
            phase: 'untap',
            log: [...gs.log.slice(-199), entry],
          },
        });
      },

      moveCard(playerId, cardId, toZone) {
        const gs = get().gameState;
        if (!gs) return;
        let logMsg = '';
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          const newCards = p.cards.map((c) => {
            if (c.instanceId !== cardId) return c;
            logMsg = `${p.name} moved ${c.name} → ${toZone}`;
            return { ...c, zone: toZone, tapped: false };
          });
          return { ...p, cards: newCards };
        });
        if (logMsg) get().log(logMsg, playerId);
        set({ gameState: { ...gs, players: newPlayers } });
      },

      tapCard(playerId, cardId) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          return {
            ...p,
            cards: p.cards.map((c) =>
              c.instanceId === cardId ? { ...c, tapped: !c.tapped } : c
            ),
          };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      untapAll(playerId) {
        const gs = get().gameState;
        if (!gs) return;
        const player = gs.players.find((p) => p.id === playerId);
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          return {
            ...p,
            cards: p.cards.map((c) =>
              c.zone === 'battlefield' ? { ...c, tapped: false } : c
            ),
          };
        });
        get().log(`${player?.name} untapped all permanents`, playerId);
        set({ gameState: { ...gs, players: newPlayers } });
      },

      drawCards(playerId, count) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          const library = p.cards.filter((c) => c.zone === 'library');
          const toDraw = Math.min(count, library.length);
          const drawIds = new Set(library.slice(0, toDraw).map((c) => c.instanceId));
          return {
            ...p,
            cards: p.cards.map((c) =>
              drawIds.has(c.instanceId) ? { ...c, zone: 'hand' as CardZone } : c
            ),
          };
        });
        const player = gs.players.find((p) => p.id === playerId);
        get().log(`${player?.name} drew ${count} card(s)`, playerId);
        set({ gameState: { ...gs, players: newPlayers } });
      },

      shuffleLibrary(playerId) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          const library = p.cards.filter((c) => c.zone === 'library');
          // Fisher-Yates on the reference array
          for (let i = library.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [library[i], library[j]] = [library[j], library[i]];
          }
          const nonLib = p.cards.filter((c) => c.zone !== 'library');
          return { ...p, cards: [...nonLib, ...library] };
        });
        const player = gs.players.find((p) => p.id === playerId);
        get().log(`${player?.name} shuffled their library`, playerId);
        set({ gameState: { ...gs, players: newPlayers } });
      },

      flipCard(playerId, cardId) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          return {
            ...p,
            cards: p.cards.map((c) =>
              c.instanceId === cardId ? { ...c, flipped: !c.flipped } : c
            ),
          };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      putOnTopOfLibrary(playerId, cardId) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          const card = p.cards.find((c) => c.instanceId === cardId);
          if (!card) return p;
          const updated = { ...card, zone: 'library' as CardZone, tapped: false };
          const rest = p.cards.filter((c) => c.instanceId !== cardId && c.zone !== 'library');
          const lib = p.cards.filter((c) => c.instanceId !== cardId && c.zone === 'library');
          return { ...p, cards: [...rest, updated, ...lib] };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      putOnBottomOfLibrary(playerId, cardId) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          const card = p.cards.find((c) => c.instanceId === cardId);
          if (!card) return p;
          const updated = { ...card, zone: 'library' as CardZone, tapped: false };
          const rest = p.cards.filter((c) => c.instanceId !== cardId && c.zone !== 'library');
          const lib = p.cards.filter((c) => c.instanceId !== cardId && c.zone === 'library');
          return { ...p, cards: [...rest, ...lib, updated] };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      addCounter(playerId, cardId, type, delta) {
        const gs = get().gameState;
        if (!gs) return;
        const key =
          type === 'plus' ? 'plusCounters'
          : type === 'minus' ? 'minusCounters'
          : type === 'loyalty' ? 'loyaltyCounters'
          : type === 'charge' ? 'chargeCounters'
          : 'otherCounters';
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          return {
            ...p,
            cards: p.cards.map((c) =>
              c.instanceId === cardId
                ? { ...c, [key]: Math.max(0, c[key as keyof GameCard] as number + delta) }
                : c
            ),
          };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      changeLife(playerId, delta) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          const newLife = p.life + delta;
          get().log(`${p.name}: ${p.life} → ${newLife} (${delta > 0 ? '+' : ''}${delta})`, playerId);
          return { ...p, life: newLife };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      setLife(playerId, value) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          get().log(`${p.name}: life set to ${value}`, playerId);
          return { ...p, life: value };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      addCommanderDamage(fromPlayerId, toPlayerId, amount) {
        const gs = get().gameState;
        if (!gs) return;
        const from = gs.players.find((p) => p.id === fromPlayerId);
        const newPlayers = gs.players.map((p) => {
          if (p.id !== toPlayerId) return p;
          const current = p.commanderDamage[fromPlayerId] ?? 0;
          const next = Math.max(0, current + amount);
          if (amount > 0)
            get().log(
              `${from?.name}'s commander dealt ${amount} damage to ${p.name} (total: ${next})`,
              fromPlayerId
            );
          return {
            ...p,
            life: p.life - amount,
            commanderDamage: { ...p.commanderDamage, [fromPlayerId]: next },
          };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      addPoison(playerId, amount) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          const next = Math.max(0, p.poisonCounters + amount);
          get().log(`${p.name} has ${next} poison counters`, playerId);
          return { ...p, poisonCounters: next };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      addEnergy(playerId, amount) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          return { ...p, energyCounters: Math.max(0, p.energyCounters + amount) };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      castCommanderFromZone(playerId, cardId) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          return {
            ...p,
            cards: p.cards.map((c) => {
              if (c.instanceId !== cardId) return c;
              const tax = c.commanderCastCount * 2;
              get().log(
                `${p.name} cast ${c.name} from command zone (tax was +${tax})`,
                playerId
              );
              return {
                ...c,
                zone: 'battlefield' as CardZone,
                commanderCastCount: c.commanderCastCount + 1,
                tapped: false,
              };
            }),
          };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      returnCommanderToZone(playerId, cardId) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          return {
            ...p,
            cards: p.cards.map((c) => {
              if (c.instanceId !== cardId) return c;
              get().log(`${p.name} returned ${c.name} to command zone`, playerId);
              return { ...c, zone: 'command' as CardZone, tapped: false };
            }),
          };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      createToken(playerId, name, typeLine) {
        const gs = get().gameState;
        if (!gs) return;
        const token: GameCard = {
          instanceId: `token-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name,
          imageUrl: null,
          backImageUrl: null,
          typeLine: typeLine ?? 'Token Creature',
          manaCost: '',
          oracleText: '',
          cmc: 0,
          zone: 'battlefield',
          tapped: false,
          faceDown: false,
          flipped: false,
          plusCounters: 0,
          minusCounters: 0,
          loyaltyCounters: 0,
          chargeCounters: 0,
          otherCounters: 0,
          isCommander: false,
          commanderCastCount: 0,
          ownerId: playerId,
          controllerId: playerId,
        };
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          get().log(`${p.name} created a ${name} token`, playerId);
          return { ...p, cards: [...p.cards, token] };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      eliminatePlayer(playerId) {
        const gs = get().gameState;
        if (!gs) return;
        const newPlayers = gs.players.map((p) => {
          if (p.id !== playerId) return p;
          get().log(`${p.name} has been eliminated!`);
          return { ...p, isEliminated: true };
        });
        set({ gameState: { ...gs, players: newPlayers } });
      },

      log(message, playerId) {
        const gs = get().gameState;
        if (!gs) return;
        const entry: LogEntry = { id: logId(), timestamp: Date.now(), message, playerId };
        set({ gameState: { ...gs, log: [...gs.log.slice(-199), entry] } });
      },
    }),
    {
      name: 'mtg-commander-game',
      partialize: (state) => ({ gameState: state.gameState }),
    }
  )
);
