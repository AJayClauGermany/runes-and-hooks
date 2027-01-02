'use client';

import { moodFor } from '@repo/exercises/day-02';
import { useEffect, useRef, useState } from 'react';

const mostShown = 20;

export interface Day02Props {
  label?: string;
}

export function Day02({ label = 'React' }: Day02Props) {
  const [cookies, setCookies] = useState(0);
  const counted = useSmoothNumber(cookies);
  const mood = moodFor(cookies);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      <p className="text-center">
        {/* A new key makes a new element, which plays the animation again. */}
        <span
          key={mood.text}
          className="animate-pop-in inline-block text-6xl"
          role="img"
          aria-label={mood.text}
        >
          {mood.emoji}
        </span>
      </p>
      <output className="block text-center text-4xl">{Math.round(counted)}</output>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          className="btn preset-tonal"
          disabled={cookies === 0}
          onClick={() => setCookies((current) => current - 1)}
        >
          Remove
        </button>
        <button
          type="button"
          className="btn preset-filled-primary-500"
          onClick={() => setCookies((current) => current + 1)}
        >
          Eat a cookie
        </button>
        <button
          type="button"
          className="btn preset-tonal"
          disabled={cookies === 0}
          onClick={() => setCookies(0)}
        >
          Reset
        </button>
      </div>
      <p className="min-h-8 text-center text-2xl" aria-hidden="true">
        {Array.from({ length: Math.min(cookies, mostShown) }, (_, index) => (
          <span key={index} className="animate-pop-in inline-block">
            🍪
          </span>
        ))}
      </p>
    </section>
  );
}

/** Moves to each new target over `duration` milliseconds, from wherever it has got to. */
function useSmoothNumber(target: number, duration = 300) {
  const [value, setValue] = useState(target);
  const latest = useRef(target);

  useEffect(() => {
    const from = latest.current;
    const start = performance.now();
    let frame = requestAnimationFrame(step);

    function step() {
      const progress = Math.min((performance.now() - start) / duration, 1);
      latest.current = from + (target - from) * progress;
      setValue(latest.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    }

    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}
