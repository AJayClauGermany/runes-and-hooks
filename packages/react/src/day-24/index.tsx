'use client';

import 'leaflet/dist/leaflet.css';
import { formatNumber } from '@repo/exercises/data';
import {
  formatClock,
  getFlight,
  landing,
  linesThrough,
  sleighAt,
  speeds,
  takeoff,
  tiles,
  type Destination,
  type Location,
} from '@repo/exercises/day-24';
import type { Map as LeafletMap, Marker, Polyline } from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import { Snowfall } from '../day-14/Snowfall';

const minute = 60_000;

type Leaflet = typeof import('leaflet');

export interface Day24Props {
  label?: string;
  interval?: number;
}

export function Day24({ label = 'React', interval = 100 }: Day24Props) {
  const [loaded, setLoaded] = useState<{ leaflet: Leaflet; flight: Destination[] }>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    // Leaflet touches `window` when it is imported, so that cannot happen on the server.
    Promise.all([import('leaflet'), getFlight(controller.signal)])
      .then(([library, flight]) => setLoaded({ leaflet: library.default, flight }))
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      {!loaded && !failed && <p role="status">Loading…</p>}
      {failed && <p role="alert">Could not load the data.</p>}
      {loaded && <Replay {...loaded} interval={interval} />}
    </section>
  );
}

interface ReplayProps {
  leaflet: Leaflet;
  flight: Destination[];
  interval: number;
}

function Replay({ leaflet, flight, interval }: ReplayProps) {
  const start = takeoff(flight);
  const end = landing(flight);
  const [time, setTime] = useState(start);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(60);

  const ended = time >= end;
  const ticking = playing && !ended;

  useEffect(() => {
    if (!ticking) return;
    // A speed of 60 minutes a second is 60 minutes of flight for each 1000 ms.
    const passed = speed * minute * (interval / 1000);
    const timer = setInterval(() => {
      setTime((current) => Math.min(current + passed, end));
    }, interval);
    return () => clearInterval(timer);
  }, [ticking, speed, interval, end]);

  function replay() {
    setTime(start);
    setPlaying(true);
  }

  const sleigh = sleighAt(flight, time);
  if (!sleigh) return null;
  const last = flight[sleigh.last]!;
  const { city, region } = sleigh.next ?? last;

  return (
    <>
      <div className="relative isolate">
        <FlightMap
          leaflet={leaflet}
          flight={flight}
          last={sleigh.last}
          location={sleigh.location}
        />
        {/* Above Leaflet's map, which has 400, and below its buttons and links, which have 1000. */}
        <div className="pointer-events-none absolute inset-0 z-[500]">
          <Snowfall count={30} />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <output className="text-2xl">{formatClock(time)}</output>
        {ended ? (
          <button type="button" className="btn preset-filled-primary-500" onClick={replay}>
            Replay
          </button>
        ) : (
          <button
            type="button"
            className="btn preset-filled-primary-500"
            onClick={() => setPlaying(!playing)}
          >
            {playing ? 'Pause' : 'Play'}
          </button>
        )}
      </div>
      <p>
        {sleigh.next ? 'On the way to' : 'In'} {city}, {region}
      </p>
      <p>Presents delivered: {formatNumber(last.presentsDelivered)}</p>
      <label className="label">
        <span className="label-text">Time</span>
        <input
          type="range"
          className="w-full"
          min={start}
          max={end}
          step={minute}
          value={time}
          onChange={(event) => setTime(Number(event.target.value))}
        />
      </label>
      <label className="label">
        <span className="label-text">Speed</span>
        <select
          className="select"
          value={speed}
          onChange={(event) => setSpeed(Number(event.target.value))}
        >
          {speeds.map((minutes) => (
            <option key={minutes} value={minutes}>
              {minutes} minutes a second
            </option>
          ))}
        </select>
      </label>
    </>
  );
}

interface FlightMapProps {
  leaflet: Leaflet;
  flight: Destination[];
  /** Index of the last stop that was reached. */
  last: number;
  location: Location;
}

/** Leaflet draws the map by itself. React only tells it what has changed. */
function FlightMap({ leaflet, flight, last, location }: FlightMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [layers, setLayers] = useState<{ map: LeafletMap; santa: Marker; route: Polyline }>();

  useEffect(() => {
    const map = leaflet.map(containerRef.current!).setView(flight[0]!.location, 2);
    leaflet.tileLayer(tiles.url, { attribution: tiles.attribution }).addTo(map);
    const icon = leaflet.divIcon({ html: '🎅', className: 'text-3xl', iconSize: [36, 36] });
    setLayers({
      map,
      santa: leaflet
        .marker(flight[0]!.location, { icon, interactive: false, keyboard: false })
        .addTo(map),
      route: leaflet.polyline([], { interactive: false }).addTo(map),
    });
    return () => {
      map.remove();
    };
  }, [leaflet, flight]);

  useEffect(() => {
    if (!layers) return;
    layers.santa.setLatLng(location);
    // Moves the map only when Santa would leave it.
    layers.map.panInside(location, { padding: [40, 40], animate: false });
  }, [layers, location]);

  useEffect(() => {
    layers?.route.setLatLngs(linesThrough(flight.slice(0, last + 1)));
  }, [layers, flight, last]);

  return <div ref={containerRef} className="h-80 rounded" />;
}
