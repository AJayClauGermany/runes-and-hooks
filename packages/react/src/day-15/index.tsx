'use client';

import { scenes, skies } from '@repo/exercises/day-15';
import { useEffect, useRef, useState } from 'react';
import { Snowfall } from '../day-14/Snowfall';

export interface Day15Props {
  label?: string;
}

export function Day15({ label = 'React' }: Day15Props) {
  const [sceneName, setSceneName] = useState<string>(scenes[0].name);
  const [sky, setSky] = useState<string>(skies[0].colour);
  const [base, setBase] = useState('#7c2d12');
  const [inscription, setInscription] = useState('Merry Christmas');
  const [count, setCount] = useState(60);
  const [speed, setSpeed] = useState(1);
  const [background, setBackground] = useState<string>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scene = scenes.find(({ name }) => name === sceneName)!;

  // Frees each picture's memory once another takes its place, or the globe goes away.
  useEffect(() => {
    if (!background) return;
    return () => URL.revokeObjectURL(background);
  }, [background]);

  function chooseBackground(file: File | undefined) {
    setBackground(file && URL.createObjectURL(file));
  }

  function removeBackground() {
    setBackground(undefined);
    // A file input keeps its own state, which only the DOM can clear.
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label">
          <span className="label-text">Scene</span>
          <select
            className="select"
            value={sceneName}
            onChange={(event) => setSceneName(event.target.value)}
          >
            {scenes.map(({ name }) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="label">
          <span className="label-text">Sky</span>
          <select className="select" value={sky} onChange={(event) => setSky(event.target.value)}>
            {skies.map(({ name, colour }) => (
              <option key={name} value={colour}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="label">
          <span className="label-text">Base</span>
          <input
            type="color"
            className="input"
            value={base}
            onChange={(event) => setBase(event.target.value)}
          />
        </label>
        <label className="label">
          <span className="label-text">Inscription</span>
          <input
            className="input"
            value={inscription}
            onChange={(event) => setInscription(event.target.value)}
          />
        </label>
        <label className="label">
          <span className="label-text">Snowflakes: {count}</span>
          <input
            type="range"
            className="w-full"
            min={0}
            max={200}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
          />
        </label>
        <label className="label">
          <span className="label-text">Speed: {speed}×</span>
          <input
            type="range"
            className="w-full"
            min={0.5}
            max={3}
            step={0.5}
            value={speed}
            onChange={(event) => setSpeed(Number(event.target.value))}
          />
        </label>
        <label className="label">
          <span className="label-text">Your own background</span>
          <input
            ref={fileInputRef}
            type="file"
            className="input"
            accept="image/*"
            onChange={(event) => chooseBackground(event.target.files?.[0])}
          />
        </label>
      </div>
      {background && (
        <button type="button" className="btn preset-tonal" onClick={removeBackground}>
          Remove background
        </button>
      )}
      <div role="img" aria-label={`Snow globe with a ${scene.name.toLowerCase()}`}>
        <div
          className="relative mx-auto size-64 overflow-hidden rounded-full border-4 border-white/50 bg-cover bg-center"
          style={{ backgroundColor: sky, backgroundImage: background && `url(${background})` }}
        >
          <div className="absolute inset-x-0 bottom-4 text-center text-8xl">{scene.emoji}</div>
          <Snowfall count={count} speed={speed} />
        </div>
        <div
          className="relative mx-auto -mt-6 w-56 rounded-lg p-4 text-center text-white"
          style={{ backgroundColor: base }}
        >
          {inscription}
        </div>
      </div>
    </section>
  );
}
