'use client';

import { addTap, beatsPerMinute, closestSong, songs } from '@repo/exercises/day-06';
import { useState, type KeyboardEvent, type MouseEvent } from 'react';

export interface Day06Props {
  label?: string;
}

export function Day06({ label = 'React' }: Day06Props) {
  const [taps, setTaps] = useState<number[]>([]);
  const bpm = beatsPerMinute(taps);
  const song = bpm === undefined ? undefined : closestSong(bpm);

  function tap() {
    const time = performance.now();
    setTaps((current) => addTap(current, time));
  }

  // A pointer has already tapped on its way down. The keyboard and screen readers only click, and
  // their clicks have a detail of 0.
  function handleClick(event: MouseEvent) {
    if (event.detail === 0) tap();
  }

  // Enter clicks again and again while it is held down.
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
  }

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      <p className="text-center text-5xl">
        <output>{bpm ?? '–'}</output>
      </p>
      <p className="text-center">
        {song ? `Close to ${song.title} (${song.bpm})` : 'Tap along to a song'}
      </p>
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          className="btn btn-lg preset-filled-primary-500 touch-manipulation"
          onPointerDown={tap}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
        >
          Tap
        </button>
        <button
          type="button"
          className="btn preset-tonal"
          disabled={taps.length === 0}
          onClick={() => setTaps([])}
        >
          Reset
        </button>
      </div>
      <ul>
        {songs.map(({ title, bpm }) => (
          <li key={title} className="flex justify-between">
            <span>{title}</span>
            <span>{bpm} bpm</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
