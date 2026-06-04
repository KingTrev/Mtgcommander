import { NextRequest, NextResponse } from 'next/server';
import type { RawDeck, RawDeckCard } from '@/types/mtg';

function extractMoxfieldId(url: string): string | null {
  const m = url.match(/moxfield\.com\/decks\/([A-Za-z0-9_-]+)/);
  return m ? m[1] : null;
}

function extractArchidektId(url: string): string | null {
  const m = url.match(/archidekt\.com\/decks\/(\d+)/);
  return m ? m[1] : null;
}

async function fetchMoxfield(publicId: string): Promise<RawDeck> {
  const res = await fetch(`https://api2.moxfield.com/v3/decks/all/${publicId}`, {
    headers: { 'User-Agent': 'MTGCommander/1.0', Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Moxfield returned ${res.status}`);

  const data = await res.json();
  const cards: RawDeckCard[] = [];

  for (const [name, entry] of Object.entries(data.commanders?.cards ?? {})) {
    const e = entry as { quantity: number };
    cards.push({ name, quantity: e.quantity, isCommander: true });
  }

  for (const section of ['mainboard', 'sideboard']) {
    for (const [name, entry] of Object.entries((data[section]?.cards ?? {}) as Record<string, { quantity: number }>)) {
      cards.push({ name, quantity: entry.quantity, isCommander: false });
    }
  }

  return { name: data.name ?? 'Moxfield Deck', cards };
}

async function fetchArchidekt(id: string): Promise<RawDeck> {
  const res = await fetch(`https://archidekt.com/api/decks/${id}/`, {
    headers: { 'User-Agent': 'MTGCommander/1.0', Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Archidekt returned ${res.status}`);

  const data = await res.json();
  const cards: RawDeckCard[] = [];

  for (const entry of data.cards ?? []) {
    const name: string = entry.card?.oracleCard?.name ?? entry.card?.name ?? 'Unknown';
    const quantity: number = entry.quantity ?? 1;
    const cats: string[] = (entry.categories ?? []).map((c: string) => c.toLowerCase());
    const isCommander = cats.includes('commander') || cats.includes('commanders');
    cards.push({ name, quantity, isCommander });
  }

  return { name: data.name ?? 'Archidekt Deck', cards };
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url || typeof url !== 'string')
      return NextResponse.json({ error: 'Missing url' }, { status: 400 });

    if (url.startsWith('manual:')) {
      const deck: RawDeck = JSON.parse(url.slice('manual:'.length));
      return NextResponse.json(deck);
    }

    const moxId = extractMoxfieldId(url);
    if (moxId) return NextResponse.json(await fetchMoxfield(moxId));

    const archId = extractArchidektId(url);
    if (archId) return NextResponse.json(await fetchArchidekt(archId));

    return NextResponse.json(
      { error: 'URL must be from moxfield.com or archidekt.com' },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to import deck' },
      { status: 500 }
    );
  }
}
