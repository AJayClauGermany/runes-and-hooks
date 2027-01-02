export const patterns = ['steady', 'blink', 'chase', 'twinkle'] as const;
export type Pattern = (typeof patterns)[number];

export const palettes = [
  { name: 'Classic', colours: ['#ef4444', '#22c55e', '#facc15', '#3b82f6'] },
  { name: 'Ice', colours: ['#e0f2fe', '#7dd3fc', '#38bdf8'] },
  { name: 'Candy cane', colours: ['#ef4444', '#f8fafc'] },
] as const;

export interface Light {
  colour: string;
  /** Percentages of the picture: the wire hangs in waves. */
  x: number;
  y: number;
  /** Shares of one cycle of the animation. */
  delay: number;
}

const delays: Record<Pattern, (index: number, count: number) => number> = {
  steady: () => 0,
  blink: () => 0,
  chase: (index, count) => index / count,
  // Steps of the golden ratio look random and are the same every time.
  twinkle: (index) => (index * 0.618034) % 1,
};

export const layLights = (count: number, colours: readonly string[], pattern: Pattern): Light[] =>
  Array.from({ length: count }, (_, index) => ({
    colour: colours[index % colours.length]!,
    x: Math.round(((index + 0.5) / count) * 1000) / 10,
    y: Math.round((50 + 25 * Math.sin((index / count) * Math.PI * 6)) * 10) / 10,
    delay: Math.round(delays[pattern](index, count) * 1000) / 1000,
  }));
