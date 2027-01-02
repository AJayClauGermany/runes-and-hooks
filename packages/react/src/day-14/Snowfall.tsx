import { flakes } from '@repo/exercises/day-14';
import type { CSSProperties } from 'react';

export interface SnowfallProps {
  count?: number;
  /** 2 falls twice as fast. */
  speed?: number;
}

/** Fills its nearest positioned parent with snow. */
export function Snowfall({ count = 50, speed = 1 }: SnowfallProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {flakes(count).map(({ left, drift, size, opacity, duration, delay }, index) => (
        <div
          key={index}
          className="animate-snowfall absolute inset-y-0 motion-reduce:[animation-play-state:paused]"
          style={
            {
              left: `${left}%`,
              '--drift': `${drift}px`,
              animationDuration: `${duration / speed}s`,
              animationDelay: `${delay / speed}s`,
            } as CSSProperties
          }
        >
          <span
            className="block rounded-full bg-white"
            style={{ width: size, height: size, opacity }}
          />
        </div>
      ))}
    </div>
  );
}
