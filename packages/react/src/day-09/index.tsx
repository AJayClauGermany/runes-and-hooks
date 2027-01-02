'use client';

import { nextChristmas, timeUntil } from '@repo/exercises/day-09';
import { useEffect, useState } from 'react';

export interface Day09Props {
  label?: string;
  target?: Date;
}

interface Part {
  unit: string;
  value: number | '–';
}

/** The server and the browser have different clocks, so the first render reads neither. */
const unknown: Part[] = ['days', 'hours', 'minutes', 'seconds'].map((unit) => ({
  unit,
  value: '–',
}));

export function Day09({ label = 'React', target }: Day09Props) {
  const [parts, setParts] = useState(unknown);

  useEffect(() => {
    const end = target ?? nextChristmas(new Date());
    let timer: number;

    // Each tick waits for the next whole second that is left, so late ticks do not add up.
    function tick() {
      const now = new Date();
      setParts(timeUntil(end, now));
      const left = end.getTime() - now.getTime();
      if (left > 0) timer = window.setTimeout(tick, left % 1000 || 1000);
    }

    tick();
    return () => clearTimeout(timer);
  }, [target]);

  const arrived = parts.every(({ value }) => value === 0);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      {arrived ? (
        <p>Merry Christmas! 🎄</p>
      ) : (
        <div role="timer" className="grid grid-cols-4 gap-2 text-center">
          {parts.map(({ unit, value }) => (
            <div key={unit} className="card preset-tonal py-2">
              <div className="text-2xl tabular-nums sm:text-3xl">{value}</div>
              <div className="text-xs sm:text-base">{unit}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
