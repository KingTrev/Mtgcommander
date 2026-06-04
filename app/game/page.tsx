'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/lib/store/gameStore';
import GameBoard from '@/components/game/GameBoard';

export default function GamePage() {
  const router = useRouter();
  const { gameState, isLoading } = useGameStore();

  useEffect(() => {
    if (!isLoading && !gameState) router.replace('/');
  }, [gameState, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-emerald-400 text-xl animate-pulse">Loading game…</p>
      </div>
    );
  }

  if (!gameState) return null;
  return <GameBoard />;
}
