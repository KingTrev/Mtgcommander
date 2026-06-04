export type CardZone =
  | 'library'
  | 'hand'
  | 'battlefield'
  | 'graveyard'
  | 'exile'
  | 'command';

export type TurnPhase =
  | 'untap'
  | 'upkeep'
  | 'draw'
  | 'main1'
  | 'beginCombat'
  | 'declareAttackers'
  | 'declareBlockers'
  | 'combatDamage'
  | 'endCombat'
  | 'main2'
  | 'end'
  | 'cleanup';

export const PHASE_LABELS: Record<TurnPhase, string> = {
  untap: 'Untap',
  upkeep: 'Upkeep',
  draw: 'Draw',
  main1: 'Main Phase 1',
  beginCombat: 'Begin Combat',
  declareAttackers: 'Declare Attackers',
  declareBlockers: 'Declare Blockers',
  combatDamage: 'Combat Damage',
  endCombat: 'End Combat',
  main2: 'Main Phase 2',
  end: 'End Step',
  cleanup: 'Cleanup',
};

export const PHASE_ORDER: TurnPhase[] = [
  'untap',
  'upkeep',
  'draw',
  'main1',
  'beginCombat',
  'declareAttackers',
  'declareBlockers',
  'combatDamage',
  'endCombat',
  'main2',
  'end',
  'cleanup',
];

export interface GameCard {
  instanceId: string;
  name: string;
  imageUrl: string | null;
  backImageUrl: string | null;
  typeLine: string;
  manaCost: string;
  oracleText: string;
  cmc: number;
  zone: CardZone;
  tapped: boolean;
  faceDown: boolean;
  flipped: boolean;
  plusCounters: number;
  minusCounters: number;
  loyaltyCounters: number;
  chargeCounters: number;
  otherCounters: number;
  isCommander: boolean;
  commanderCastCount: number;
  ownerId: string;
  controllerId: string;
}

export interface Player {
  id: string;
  name: string;
  life: number;
  poisonCounters: number;
  energyCounters: number;
  commanderDamage: Record<string, number>;
  cards: GameCard[];
  commanderIds: string[];
  deckUrl: string;
  playerColor: string;
  isEliminated: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  message: string;
  playerId?: string;
}

export interface GameState {
  id: string;
  players: Player[];
  activePlayerIndex: number;
  turnNumber: number;
  phase: TurnPhase;
  log: LogEntry[];
  startedAt: number;
}

export interface PlayerSetup {
  name: string;
  deckUrl: string;
}

export interface RawDeckCard {
  name: string;
  quantity: number;
  isCommander: boolean;
}

export interface RawDeck {
  name: string;
  cards: RawDeckCard[];
}

export interface ScryfallCard {
  id: string;
  name: string;
  image_uris?: { small: string; normal: string; large: string; art_crop: string };
  card_faces?: Array<{
    image_uris?: { small: string; normal: string; large: string };
    oracle_text?: string;
    mana_cost?: string;
  }>;
  oracle_text?: string;
  type_line: string;
  mana_cost?: string;
  cmc: number;
}
