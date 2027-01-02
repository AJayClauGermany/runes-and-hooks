import { seeded } from './data';

export interface Flake {
  /** Percentages of the width. */
  left: number;
  drift: number;
  /** Pixels. */
  size: number;
  opacity: number;
  /** Seconds at normal speed. The delay is negative, so that snow is already falling. */
  duration: number;
  delay: number;
}

/** The same flakes every time, so that the server and the browser agree. */
export function flakes(count: number): Flake[] {
  const random = seeded(24);
  return Array.from({ length: count }, () => {
    const duration = 6 + random() * 8;
    return {
      left: Math.round(random() * 1000) / 10,
      drift: Math.round(random() * 20 - 10),
      size: Math.round(6 + random() * 12),
      opacity: Math.round(40 + random() * 60) / 100,
      duration: Math.round(duration * 10) / 10,
      delay: -Math.round(random() * duration * 10) / 10,
    };
  });
}
