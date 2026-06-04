import type { RawDeck } from '@/types/mtg';

export async function importDeck(url: string): Promise<RawDeck> {
  const res = await fetch('/api/deck', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Failed to import deck' }));
    throw new Error(err.error ?? 'Failed to import deck');
  }
  return res.json();
}

export function parseManualDecklist(text: string): RawDeck {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const cards: RawDeck['cards'] = [];
  let nextIsCommander = false;

  for (const line of lines) {
    const low = line.toLowerCase();
    if (low === 'commander' || low === '// commander' || low === '// commanders') {
      nextIsCommander = true;
      continue;
    }
    if (line.startsWith('//')) continue;

    const match = line.match(/^(\d+)x?\s+(.+)$/);
    if (match) {
      const quantity = parseInt(match[1], 10);
      const name = match[2].trim();
      cards.push({ name, quantity, isCommander: nextIsCommander });
      nextIsCommander = false;
    }
  }

  return { name: 'Manual Deck', cards };
}
