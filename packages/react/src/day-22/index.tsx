'use client';

import { downloadSvg, snowflake, snowflakeFileName } from '@repo/exercises/day-22';
import { useRef, useState } from 'react';

export interface Day22Props {
  label?: string;
  initialName?: string;
}

export function Day22({ label = 'React', initialName = 'Svelte Bot' }: Day22Props) {
  const [name, setName] = useState(initialName);
  const svgRef = useRef<SVGSVGElement>(null);

  const isBlank = !name.trim();
  const { arm, rotations, hue } = snowflake(name);

  function download() {
    if (svgRef.current) downloadSvg(svgRef.current, snowflakeFileName(name));
  }

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      <label className="label">
        <span className="label-text">Name</span>
        <input className="input" value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      {isBlank ? (
        <p>Type a name.</p>
      ) : (
        <svg
          ref={svgRef}
          viewBox="-100 -100 200 200"
          role="img"
          aria-label={`Snowflake for ${name}`}
          xmlns="http://www.w3.org/2000/svg"
          className="mx-auto size-64"
        >
          {rotations.map((rotation) => (
            <path
              key={rotation}
              d={arm}
              transform={`rotate(${rotation})`}
              fill="none"
              stroke={`hsl(${hue} 70% 60%)`}
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
        </svg>
      )}
      <button
        type="button"
        className="btn preset-filled-primary-500"
        disabled={isBlank}
        onClick={download}
      >
        Download SVG
      </button>
    </section>
  );
}
