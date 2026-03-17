'use client';
import dynamic from 'next/dynamic';

const CityMap = dynamic(() => import('./CityMap'), { ssr: false });

export default function MapPage() {
  return (
    <main className="mx-auto max-w-7xl p-4">
      <h1 className="mb-2 text-2xl font-bold">Find or Start a Game</h1>
      <p className="mb-3 text-sm text-gray-600">Click the map to draft a game, or use the button to start one at your current location.</p>
      <CityMap />
    </main>
  );
}
