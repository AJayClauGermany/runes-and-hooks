'use client';

import { layLights, palettes, patterns, type Pattern } from '@repo/exercises/day-19';
import { useState } from 'react';

export interface Day19Props {
  label?: string;
}

export function Day19({ label = 'React' }: Day19Props) {
  const [paletteName, setPaletteName] = useState<string>(palettes[0].name);
  const [pattern, setPattern] = useState<Pattern>(patterns[0]);
  const [count, setCount] = useState(20);
  const [cycle, setCycle] = useState(2);
  const [brightness, setBrightness] = useState(100);
  const [isOn, setIsOn] = useState(true);

  const { colours } = palettes.find(({ name }) => name === paletteName)!;
  const animated = isOn && pattern !== 'steady';

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label">
          <span className="label-text">Colours</span>
          <select
            className="select"
            value={paletteName}
            onChange={(event) => setPaletteName(event.target.value)}
          >
            {palettes.map(({ name }) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="label">
          <span className="label-text">Pattern</span>
          <select
            className="select"
            value={pattern}
            onChange={(event) => setPattern(event.target.value as Pattern)}
          >
            {patterns.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="label">
          <span className="label-text">Lights: {count}</span>
          <input
            type="range"
            className="w-full"
            min={5}
            max={50}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
          />
        </label>
        <label className="label">
          <span className="label-text">Cycle: {cycle} s</span>
          <input
            type="range"
            className="w-full"
            min={0.5}
            max={5}
            step={0.5}
            value={cycle}
            onChange={(event) => setCycle(Number(event.target.value))}
          />
        </label>
        <label className="label">
          <span className="label-text">Brightness: {brightness}%</span>
          <input
            type="range"
            className="w-full"
            min={10}
            max={100}
            step={10}
            value={brightness}
            onChange={(event) => setBrightness(Number(event.target.value))}
          />
        </label>
      </div>
      <button
        type="button"
        className="btn preset-filled-primary-500"
        onClick={() => setIsOn(!isOn)}
      >
        {isOn ? 'Turn off' : 'Turn on'}
      </button>
      <div role="img" aria-label="String of lights" className="relative h-40 rounded bg-slate-900">
        {/* An animation starts with its element, so the key makes all the lights start together. */}
        <div key={count} style={{ opacity: brightness / 100 }}>
          {layLights(count, colours, pattern).map(({ colour, x, y, delay }, index) => (
            <span
              key={index}
              className={`absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                animated ? 'animate-glow motion-reduce:animate-none' : ''
              }`}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                backgroundColor: colour,
                boxShadow: isOn ? `0 0 1rem ${colour}` : undefined,
                opacity: isOn ? undefined : 0.2,
                animationDuration: animated ? `${cycle}s` : undefined,
                animationDelay: animated ? `${-delay * cycle}s` : undefined,
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
