'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function FlyTo({ to }: { to: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (!to) return;
    map.flyTo(to, Math.max(map.getZoom(), 14), { duration: 0.8 });
  }, [to, map]);
  return null;
}

function ClickToDraft({ onDraft }: { onDraft: (latlng: L.LatLng) => void }) {
  const map = useMap();
  useEffect(() => {
    const handleClick = (e: any) => {
      const target = e?.originalEvent?.target as HTMLElement | undefined;
      if (target && target.closest('.no-map')) return;
      onDraft(e.latlng);
    };
    map.on('click', handleClick);
    return () => map.off('click', handleClick);
  }, [map, onDraft]);
  return null;
}

export type Game = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  when?: string;
  skill?: 'open' | 'beginner' | 'intermediate' | 'advanced';
  size?: number;
};

export default function CityMap({
  center = [34.0522, -118.2437],
  zoom = 12,
}: {
  center?: [number, number];
  zoom?: number;
}) {
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [hasAsked, setHasAsked] = useState(false);

  const [games, setGames] = useState<Game[]>([]);
  const [draftPos, setDraftPos] = useState<[number, number] | null>(null);
  const draftRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (hasAsked) return;
    if (!('geolocation' in navigator)) {
      setGeoError('Geolocation not supported by this browser.');
      return;
    }
    setHasAsked(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
      (err) => setGeoError(err.message || 'Unable to get your location.'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [hasAsked]);

  useEffect(() => {
    if (draftPos && draftRef.current) {
      try {
        // @ts-ignore leaflet instance is forwarded
        draftRef.current.openPopup();
      } catch {}
    }
  }, [draftPos]);

  const points: [number, number][] = useMemo(() => {
    const gamePts = games.map((g) => [g.lat, g.lng] as [number, number]);
    return userPos ? [userPos, ...gamePts] : gamePts;
  }, [games, userPos]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border bg-white shadow-sm">
      {/* overlay controls */}
      <div className="no-map absolute right-3 top-3 z-[10000] flex flex-col gap-2">
        <button
          type="button"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            if (!('geolocation' in navigator)) {
              setGeoError('Geolocation not supported.');
              return;
            }
            navigator.geolocation.getCurrentPosition(
              (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
              (err) => setGeoError(err.message || 'Unable to get your location.'),
              { enableHighAccuracy: true, timeout: 8000 }
            );
          }}
          className="rounded-xl border bg-white/90 px-3 py-2 text-xs font-medium shadow-md backdrop-blur hover:bg-white"
        >
          📍 Use my location
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            if (userPos) setDraftPos(userPos);
            else setGeoError('Click 📍 Use my location or tap the map first.');
          }}
          className="rounded-xl border bg-white/90 px-3 py-2 text-xs font-medium shadow-md backdrop-blur hover:bg-white"
        >
          🏀 Start a game here
        </button>

        {geoError && (
          <div className="max-w-[260px] rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 shadow">
            {geoError}
          </div>
        )}
      </div>

      <MapContainer
        center={(userPos ?? center) as [number, number]}
        zoom={userPos ? Math.max(zoom, 13) : zoom}
        scrollWheelZoom
        style={{ height: '70vh', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {userPos && <FlyTo to={userPos} />}

        {/* user location */}
        {userPos && (
          <>
            <CircleMarker center={userPos} radius={8} pathOptions={{ color: '#2563eb' }} />
            <Marker position={userPos}>
              <Popup>You are here</Popup>
            </Marker>
          </>
        )}

        <ClickToDraft onDraft={(latlng) => setDraftPos([latlng.lat, latlng.lng])} />

        {/* draft */}
        {draftPos && (
          <Marker
            position={draftPos}
            draggable
            ref={draftRef as any}
            eventHandlers={{
              dragend: (e) => {
                const m = e.target as L.Marker;
                const ll = m.getLatLng();
                setDraftPos([ll.lat, ll.lng]);
              },
            }}
          >
            <Popup>
              <GameForm
                position={draftPos}
                onCancel={() => setDraftPos(null)}
                onCreate={(data) => {
                  const [lat, lng] = draftPos;
                  setGames((gs) => [
                    ...gs,
                    {
                      id: (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`),
                      title: data.title,
                      when: data.when,
                      skill: data.skill,
                      size: data.size,
                      lat,
                      lng,
                    },
                  ]);
                  setDraftPos(null);
                }}
              />
            </Popup>
          </Marker>
        )}

        {/* games */}
        {games.map((g) => (
          <Marker key={g.id} position={[g.lat, g.lng]}>
            <Popup>
              <div className="space-y-1">
                <div className="font-semibold">{g.title}</div>
                <div className="text-xs text-gray-600">
                  Lat {g.lat.toFixed(4)}, Lng {g.lng.toFixed(4)}
                </div>
                {g.when && <div className="text-xs">When: {g.when}</div>}
                {g.skill && <div className="text-xs">Skill: {g.skill}</div>}
                {g.size && <div className="text-xs">Max players: {g.size}</div>}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

function GameForm({
  position,
  onCancel,
  onCreate,
}: {
  position: [number, number];
  onCancel: () => void;
  onCreate: (data: { title: string; when?: string; skill?: Game['skill']; size?: number }) => void;
}) {
  const [title, setTitle] = useState('Pick-up run');
  const [when, setWhen] = useState('Today 6:00 PM');
  const [skill, setSkill] = useState<Game['skill']>('open');
  const [size, setSize] = useState<number | ''>('');
  return (
    <div className="w-[220px] space-y-2">
      <div className="text-sm font-semibold">Start a game here</div>
      <div className="text-[11px] text-gray-600">
        Lat {position[0].toFixed(4)}, Lng {position[1].toFixed(4)}
      </div>
      <label className="block">
        <span className="text-xs">Title</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded border px-2 py-1 text-xs" />
      </label>
      <label className="block">
        <span className="text-xs">When</span>
        <input value={when} onChange={(e) => setWhen(e.target.value)} className="mt-1 w-full rounded border px-2 py-1 text-xs" />
      </label>
      <label className="block">
        <span className="text-xs">Skill</span>
        <select value={skill ?? 'open'} onChange={(e) => setSkill(e.target.value as Game['skill'])} className="mt-1 w-full rounded border px-2 py-1 text-xs">
          <option value="open">Open</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </label>
      <label className="block">
        <span className="text-xs">Max players</span>
        <input type="number" min={2} max={30} value={size as any} onChange={(e) => setSize(e.target.value ? parseInt(e.target.value) : '')} className="mt-1 w-full rounded border px-2 py-1 text-xs" />
      </label>
      <div className="flex gap-2 pt-1">
        <button onClick={onCancel} className="flex-1 rounded border px-2 py-1 text-xs">Cancel</button>
        <button onClick={() => onCreate({ title, when, skill, size: typeof size === 'number' ? size : undefined })} className="flex-1 rounded border bg-blue-600 px-2 py-1 text-xs text-white">Create</button>
      </div>
    </div>
  );
}
