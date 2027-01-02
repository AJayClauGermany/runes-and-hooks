import { fireEvent, render, screen } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import Day14 from './index.svelte';
import Snowfall from './Snowfall.svelte';

const snow = () =>
  [...(document.querySelector('[aria-hidden=true]')?.children ?? [])] as HTMLElement[];
const move = (slider: RegExp, value: number) =>
  fireEvent.input(screen.getByLabelText(slider), { target: { value } });

test('lets as much snow fall as is asked for', async () => {
  render(Day14);
  expect(snow()).toHaveLength(50);

  const first = snow()[0];
  await move(/^Snowflakes/, 120);
  expect(screen.getByText('Snowflakes: 120')).toBeTruthy();
  expect(snow()).toHaveLength(120);
  // The snow that is already falling is left alone.
  expect(snow()[0]).toBe(first);

  await move(/^Snowflakes/, 0);
  expect(snow()).toHaveLength(0);
});

test('falls faster', async () => {
  render(Day14);
  const duration = parseFloat(snow()[0]!.style.animationDuration);
  const delay = parseFloat(snow()[0]!.style.animationDelay);
  await move(/^Speed/, 2);
  expect(screen.getByText('Speed: 2×')).toBeTruthy();
  expect(parseFloat(snow()[0]!.style.animationDuration)).toBeCloseTo(duration / 2);
  expect(parseFloat(snow()[0]!.style.animationDelay)).toBeCloseTo(delay / 2);
});

test('is a component of its own', () => {
  render(Snowfall, { count: 3 });
  expect(snow()).toHaveLength(3);
});
