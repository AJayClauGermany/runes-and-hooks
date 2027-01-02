import { dataUrl, shuffle } from './data';

export interface Card {
  id: number;
  /** Two cards share each picture, from 1 to 24. */
  picture: number;
}

export interface Score {
  moves: number;
  seconds: number;
}

export const pictureUrl = (picture: number) => dataUrl(8, `/${picture}.png`);

export const deal = (pairs: number, random?: () => number): Card[] =>
  shuffle(
    Array.from({ length: pairs * 2 }, (_, id) => ({ id, picture: Math.floor(id / 2) + 1 })),
    random,
  );

/** How long two cards that do not match stay open, in milliseconds. */
export const openFor = 800;

/** Fewer moves win; the time decides between equals. */
export const isBetter = (score: Score, best: Score | undefined) =>
  !best || score.moves < best.moves || (score.moves === best.moves && score.seconds < best.seconds);

const key = (player: string, pairs: number) => `day-08:${player}:${pairs}`;

export function loadBest(player: string, pairs: number): Score | undefined {
  try {
    const stored = localStorage.getItem(key(player, pairs));
    return stored ? (JSON.parse(stored) as Score) : undefined;
  } catch {
    return undefined;
  }
}

export function saveBest(player: string, pairs: number, score: Score) {
  try {
    localStorage.setItem(key(player, pairs), JSON.stringify(score));
  } catch {
    // Storage can be full or forbidden; the game goes on without it.
  }
}
