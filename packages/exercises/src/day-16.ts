import { dataUrl, getJson, withIds } from './data';

export interface Position {
  x: number;
  y: number;
}

export interface Gift extends Position {
  id: number;
  name: string;
}

/** The data counts from 0 to 20, so the hangar is 21 squares wide. */
export const size = 21;
export const start: Position = { x: 0, y: 0 };

export const getGifts = async (signal?: AbortSignal): Promise<Gift[]> =>
  withIds(await getJson<Omit<Gift, 'id'>[]>(dataUrl(16), signal));

const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export type Program = { steps: Position[]; error?: never } | { steps?: never; error: string };

/** Turns "right 3, down 2" into one step for each square. */
export function parseProgram(text: string): Program {
  const steps: Position[] = [];
  for (const command of text.toLowerCase().split(/[,\n]/)) {
    if (!command.trim()) continue;
    const match = /^\s*(up|down|left|right)(?:\s+(\d{1,2}))?\s*$/.exec(command);
    if (!match) return { error: `“${command.trim()}” is not a command` };
    const direction = directions[match[1] as keyof typeof directions];
    for (let i = 0; i < Number(match[2] ?? 1); i++) steps.push(direction);
  }
  return steps.length ? { steps } : { error: 'Write at least one command' };
}

const clamp = (value: number) => Math.min(size - 1, Math.max(0, value));

/** The walls stop the robot. */
export const move = (from: Position, step: Position): Position => ({
  x: clamp(from.x + step.x),
  y: clamp(from.y + step.y),
});

export const isAt = (a: Position, b: Position) => a.x === b.x && a.y === b.y;

/** Each square that holds gifts, with how many are stacked on it. */
export function stacks(gifts: readonly Gift[]) {
  const counts = new Map<number, number>();
  for (const { x, y } of gifts) counts.set(y * size + x, (counts.get(y * size + x) ?? 0) + 1);
  return [...counts].map(([square, count]) => ({
    x: square % size,
    y: Math.floor(square / size),
    count,
  }));
}
