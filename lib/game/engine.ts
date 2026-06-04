import type { GameCard, Player, RawDeck, ScryfallCard } from '@/types/mtg';
import { getImageUrl, getBackImageUrl } from '@/lib/api/scryfall';

let _idCounter = 0;
function uid(): string {
  return `card-${Date.now()}-${++_idCounter}-${Math.random().toString(36).slice(2, 7)}`;
}

const PLAYER_COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b'];

export function buildPlayer(
  name: string,
  deckUrl: string,
  rawDeck: RawDeck,
  scryfallMap: Map<string, ScryfallCard>,
  playerId: string,
  colorIndex: number
): Player {
  const commandCards: GameCard[] = [];
  const libraryCards: GameCard[] = [];

  for (const raw of rawDeck.cards) {
    const sf = scryfallMap.get(raw.name.toLowerCase());
    for (let i = 0; i < raw.quantity; i++) {
      const card: GameCard = {
        instanceId: uid(),
        name: raw.name,
        imageUrl: sf ? getImageUrl(sf) : null,
        backImageUrl: sf ? getBackImageUrl(sf) : null,
        typeLine: sf?.type_line ?? '',
        manaCost: sf?.mana_cost ?? sf?.card_faces?.[0]?.mana_cost ?? '',
        oracleText:
          sf?.oracle_text ??
          sf?.card_faces?.map((f) => f.oracle_text ?? '').join('\n---\n') ??
          '',
        cmc: sf?.cmc ?? 0,
        zone: raw.isCommander ? 'command' : 'library',
        tapped: false,
        faceDown: false,
        flipped: false,
        plusCounters: 0,
        minusCounters: 0,
        loyaltyCounters: 0,
        chargeCounters: 0,
        otherCounters: 0,
        isCommander: raw.isCommander,
        commanderCastCount: 0,
        ownerId: playerId,
        controllerId: playerId,
      };
      if (raw.isCommander) commandCards.push(card);
      else libraryCards.push(card);
    }
  }

  // Fisher-Yates shuffle — operates on the array of references, not properties
  for (let i = libraryCards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [libraryCards[i], libraryCards[j]] = [libraryCards[j], libraryCards[i]];
  }

  return {
    id: playerId,
    name,
    life: 40,
    poisonCounters: 0,
    energyCounters: 0,
    commanderDamage: {},
    // commanders first so they're easy to find; then shuffled library
    cards: [...commandCards, ...libraryCards],
    commanderIds: commandCards.map((c) => c.instanceId),
    deckUrl,
    playerColor: PLAYER_COLORS[colorIndex % PLAYER_COLORS.length],
    isEliminated: false,
  };
}

export function isLand(card: GameCard): boolean {
  return card.typeLine.toLowerCase().includes('land');
}

export function isCreature(card: GameCard): boolean {
  return card.typeLine.toLowerCase().includes('creature');
}
