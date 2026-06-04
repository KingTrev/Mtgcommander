'use client';

import { useRouter } from 'next/navigation';
import DeckSetup from '@/components/DeckSetup';

export default function HomePage() {
  const router = useRouter();
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold tracking-tight text-emerald-400 mb-2">
            MTG Commander
          </h1>
          <p className="text-gray-400 text-lg">
            Import decks from Moxfield or Archidekt and play at the digital table
          </p>
        </div>
        <DeckSetup onStart={() => router.push('/game')} />
      </div>
    </main>
  );
}
