import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Day14 } from '.';
import { Snowfall } from './Snowfall';

const flakes = (container: HTMLElement) => [
  ...container.querySelectorAll<HTMLElement>('.animate-snowfall'),
];
const slide = (name: RegExp, value: number) =>
  fireEvent.change(screen.getByRole('slider', { name }), { target: { value } });

test('lets as many flakes fall as asked', () => {
  const { container } = render(<Day14 />);
  expect(screen.getByText('Snowflakes: 50')).toBeTruthy();
  expect(flakes(container)).toHaveLength(50);

  slide(/Snowflakes/, 120);
  expect(screen.getByText('Snowflakes: 120')).toBeTruthy();
  expect(flakes(container)).toHaveLength(120);

  slide(/Snowflakes/, 0);
  expect(flakes(container)).toHaveLength(0);
});

test('keeps the same flakes, in the same elements, when there are more', () => {
  const { container } = render(<Day14 />);
  const before = flakes(container);
  const style = before[49]!.getAttribute('style');
  slide(/Snowflakes/, 51);
  expect(flakes(container).slice(0, 50)).toEqual(before);
  expect(before[49]!.getAttribute('style')).toBe(style);
});

test('falls twice as fast at twice the speed', () => {
  const { container } = render(<Day14 />);
  const [flake] = flakes(container);
  const { animationDuration, animationDelay } = flake!.style;

  slide(/Speed/, 2);
  expect(screen.getByText('Speed: 2×')).toBeTruthy();
  expect(parseFloat(flake!.style.animationDuration)).toBeCloseTo(parseFloat(animationDuration) / 2);
  expect(parseFloat(flake!.style.animationDelay)).toBeCloseTo(parseFloat(animationDelay) / 2);
});

test('is hidden from screen readers, and has each flake’s place, drift, size and opacity', () => {
  const { container } = render(<Snowfall count={1} />);
  expect(container.firstElementChild!.getAttribute('aria-hidden')).toBe('true');
  const [flake] = flakes(container);
  expect(flake!.style.left).toMatch(/%$/);
  expect(flake!.style.getPropertyValue('--drift')).toMatch(/px$/);
  const { width, height, opacity } = flake!.querySelector('span')!.style;
  expect(width).toMatch(/px$/);
  expect(height).toBe(width);
  expect(Number(opacity)).toBeGreaterThan(0);
});
