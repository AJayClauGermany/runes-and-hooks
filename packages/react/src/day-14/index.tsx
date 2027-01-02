'use client';

import { useState } from 'react';
import { Snowfall } from './Snowfall';

export interface Day14Props {
  label?: string;
}

export function Day14({ label = 'React' }: Day14Props) {
  const [count, setCount] = useState(50);
  const [speed, setSpeed] = useState(1);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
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
      <div className="relative h-64 rounded bg-gradient-to-b from-slate-900 to-slate-600">
        <Snowfall count={count} speed={speed} />
      </div>
    </section>
  );
}
