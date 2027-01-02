import { openFor } from '@repo/exercises/day-08';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Day08 from './index.svelte';

beforeEach(() => {
  vi.useFakeTimers();
  // Nothing moves in the shuffle, so cards 1 and 2 are a pair, and so are cards 3 and 4.
  vi.spyOn(Math, 'random').mockReturnValue(0.999);
  localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
});

const wait = async (milliseconds: number) => {
  await vi.advanceTimersByTimeAsync(milliseconds);
  await tick();
};

const open = (position: number) =>
  fireEvent.click(screen.getByRole('button', { name: `Card ${position}` }));
const closed = () => screen.queryAllByRole('button', { name: /^Card/ }).length;
const pictures = () => screen.queryAllByRole('img').map((image) => image.getAttribute('alt'));

test('keeps a pair open, and disables it', async () => {
  render(Day08, { pairs: 2 });
  expect(closed()).toBe(4);
  await open(1);
  await open(2);
  expect(pictures()).toEqual(['Picture 1', 'Picture 1']);
  expect(screen.getByText('Moves: 1')).toBeTruthy();

  await wait(openFor);
  expect(pictures()).toHaveLength(2);
  const card = screen.getAllByRole<HTMLButtonElement>('button', { name: 'Picture 1' })[0];
  expect(card?.disabled).toBe(true);
  expect(card?.classList.contains('opacity-50')).toBe(true);
});

test('closes two that differ after a while, and opens no third before that', async () => {
  render(Day08, { pairs: 2 });
  await open(1);
  await open(3);
  await open(4);
  expect(pictures()).toEqual(['Picture 1', 'Picture 2']);

  await wait(openFor);
  expect(closed()).toBe(4);
  expect(screen.getByText('Moves: 1')).toBeTruthy();
});

test('times the game from the first card to the last pair, and keeps the best', async () => {
  const { unmount } = render(Day08, { pairs: 2 });
  await wait(5000);
  expect(screen.getByText('Time: 0:00')).toBeTruthy();
  expect(screen.getByText('Best: –')).toBeTruthy();

  await open(1);
  await wait(3000);
  expect(screen.getByText('Time: 0:03')).toBeTruthy();
  await open(2);
  await open(3);
  await open(4);
  expect(screen.getByText('All 2 pairs found!')).toBeTruthy();
  expect(screen.getByText('Best: 2 moves in 0:03')).toBeTruthy();

  await wait(5000);
  expect(screen.getByText('Time: 0:03')).toBeTruthy();
  unmount();
  render(Day08, { pairs: 2 });
  await tick();
  expect(screen.getByText('Best: 2 moves in 0:03')).toBeTruthy();
});

test('starts a new game, also while two cards are open', async () => {
  render(Day08, { pairs: 2 });
  await open(1);
  await open(3);
  await fireEvent.click(screen.getByRole('button', { name: 'New game' }));
  expect(closed()).toBe(4);
  expect(screen.getByText('Moves: 0')).toBeTruthy();

  await open(1);
  await wait(openFor);
  expect(pictures()).toEqual(['Picture 1']);
});

test('stops its timers when it goes away', async () => {
  const { unmount } = render(Day08, { pairs: 2 });
  await open(1);
  await open(3);
  expect(vi.getTimerCount()).toBe(2);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
