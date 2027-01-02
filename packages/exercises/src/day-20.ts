import { dataUrl, getJson } from './data';

export const getJokes = (signal?: AbortSignal) => getJson<string[]>(dataUrl(20), signal);

/** Everything up to the question mark, and the rest. */
export function splitJoke(joke: string) {
  const end = joke.indexOf('?') + 1;
  return { question: joke.slice(0, end).trim(), punchline: joke.slice(end).trim() };
}

/** A random index that is not `current`, so that the button always does something. */
export function pickOther(count: number, current?: number, random: () => number = Math.random) {
  if (current === undefined || count < 2) return Math.floor(random() * count);
  const index = Math.floor(random() * (count - 1));
  return index < current ? index : index + 1;
}
