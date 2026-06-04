import type { ScryfallCard } from '@/types/mtg';

const BASE = 'https://api.scryfall.com';

export async function fetchCardsByNames(names: string[]): Promise<Map<string, ScryfallCard>> {
  const unique = Array.from(new Set(names));
  const result = new Map<string, ScryfallCard>();

  for (let i = 0; i < unique.length; i += 75) {
    const batch = unique.slice(i, i + 75);
    const res = await fetch(`${BASE}/cards/collection`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifiers: batch.map((name) => ({ name })) }),
    });
    if (!res.ok) continue;
    const data = await res.json();
    for (const card of data.data ?? []) {
      result.set((card.name as string).toLowerCase(), card as ScryfallCard);
    }
    if (i + 75 < unique.length) await new Promise((r) => setTimeout(r, 100));
  }

  return result;
}

export function getImageUrl(card: ScryfallCard): string | null {
  if (card.image_uris?.normal) return card.image_uris.normal;
  if (card.card_faces?.[0]?.image_uris?.normal) return card.card_faces[0].image_uris.normal;
  return null;
}

export function getBackImageUrl(card: ScryfallCard): string | null {
  if (card.card_faces?.[1]?.image_uris?.normal) return card.card_faces[1].image_uris.normal;
  return null;
}
