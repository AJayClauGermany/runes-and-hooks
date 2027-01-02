/** A pause longer than this, in milliseconds, starts a new count. */
const longestGap = 2000;
const longestHistory = 9;

/** `time` is in milliseconds, from `performance.now()`. */
export const addTap = (taps: readonly number[], time: number) => {
  const last = taps.at(-1);
  if (time === last) return [...taps];
  return last !== undefined && time - last > longestGap
    ? [time]
    : [...taps, time].slice(-longestHistory);
};

/** Undefined until there are two taps to measure between. */
export const beatsPerMinute = (taps: readonly number[]) =>
  taps.length < 2
    ? undefined
    : Math.round((60_000 * (taps.length - 1)) / (taps.at(-1)! - taps[0]!));

export const songs = [
  { title: 'Silent Night', bpm: 60 },
  { title: 'Let It Snow', bpm: 92 },
  { title: 'Deck the Halls', bpm: 110 },
  { title: 'Jingle Bells', bpm: 120 },
  { title: 'Feliz Navidad', bpm: 148 },
] as const;

export const closestSong = (bpm: number) =>
  songs.reduce((best, song) => (Math.abs(song.bpm - bpm) < Math.abs(best.bpm - bpm) ? song : best));
