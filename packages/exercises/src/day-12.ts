import { dataUrl } from './data';

export interface Decoration {
  id: number;
  picture: number;
  /** The centre, as a percentage of the card. */
  x: number;
  y: number;
}

export const pictures = Array.from({ length: 11 }, (_, index) => index + 1);
export const pictureUrl = (picture: number) => dataUrl(12, `/${picture}.png`);

export const fonts = [
  { name: 'Serif', family: 'Georgia, serif' },
  { name: 'Script', family: '"Brush Script MT", "Snell Roundhand", cursive' },
  { name: 'Sans', family: 'system-ui, sans-serif' },
] as const;

export const clampPercent = (value: number) => Math.min(100, Math.max(0, value));

/** Where a pointer is on the card, as percentages. */
export const positionOn = (card: DOMRect, clientX: number, clientY: number) => ({
  x: clampPercent(((clientX - card.left) / card.width) * 100),
  y: clampPercent(((clientY - card.top) / card.height) * 100),
});

const steps: Record<string, [number, number]> = {
  ArrowLeft: [-2, 0],
  ArrowRight: [2, 0],
  ArrowUp: [0, -2],
  ArrowDown: [0, 2],
};

/** Where an arrow key moves a decoration, or undefined for any other key. */
export const nudge = ({ x, y }: { x: number; y: number }, key: string) => {
  const step = steps[key];
  return step && { x: clampPercent(x + step[0]), y: clampPercent(y + step[1]) };
};
