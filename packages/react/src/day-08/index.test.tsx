import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day08 } from '.';

beforeEach(() => {
  vi.useFakeTimers();
  // With this, two pairs are dealt as 1, 2, 2, 1.
  vi.spyOn(Math, 'random').mockReturnValue(0);
  localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const wait = (time: number) => act(() => vi.advanceTimersByTime(time));
const open = (position: number) =>
  fireEvent.click(screen.getByRole('button', { name: `Card ${position}` }));
const pictures = () => screen.queryAllByRole('img').map((image) => image.getAttribute('alt'));

test('has closed, disabled cards until they are dealt in the browser', () => {
  const page = document.createElement('div');
  page.innerHTML = renderToString(<Day08 pairs={2} />);
  const cards = page.querySelectorAll<HTMLButtonElement>('button[aria-label^="Card"]');
  expect([...cards].map((card) => card.disabled)).toEqual([true, true, true, true]);
});

test('closes two cards that differ, and opens no other until then', () => {
  render(<Day08 pairs={2} />);
  open(1);
  expect(pictures()).toHaveLength(1);
  open(2);
  expect(pictures()).toHaveLength(2);
  expect(screen.getByText('Moves: 1')).toBeTruthy();

  open(3);
  expect(pictures()).toHaveLength(2);

  wait(800);
  expect(pictures()).toEqual([]);
  open(3);
  expect(pictures()).toHaveLength(1);
});

test('keeps a pair open, and counts the time up to the last one', () => {
  render(<Day08 pairs={2} />);
  wait(5000);
  expect(screen.getByText('Time: 0:00')).toBeTruthy();

  open(1);
  wait(2000);
  open(4);
  const [pair] = screen.getAllByRole('img');
  expect(pair!.closest('button')!.disabled).toBe(true);
  expect(pair!.closest('button')!.className).toContain('opacity-50');
  expect(screen.queryByRole('status')).toBeNull();

  open(2);
  wait(1000);
  open(3);
  expect(screen.getByRole('status').textContent).toBe('All 2 pairs found!');
  expect(screen.getByText('Best: 2 moves in 0:03')).toBeTruthy();

  wait(5000);
  expect(screen.getByText('Time: 0:03')).toBeTruthy();
});

test('remembers the best score, and replaces it only with a better one', () => {
  const first = render(<Day08 pairs={1} />);
  expect(screen.getByText('Best: –')).toBeTruthy();
  open(1);
  wait(3000);
  open(2);
  first.unmount();

  render(<Day08 pairs={1} />);
  expect(screen.getByText('Best: 1 moves in 0:03')).toBeTruthy();
  open(1);
  wait(9000);
  open(2);
  expect(screen.getByText('Best: 1 moves in 0:03')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'New game' }));
  open(1);
  wait(1000);
  open(2);
  expect(screen.getByText('Best: 1 moves in 0:01')).toBeTruthy();
});

test('starts again with a new game, and stops when it goes away', () => {
  const { unmount } = render(<Day08 pairs={2} />);
  open(1);
  wait(2000);
  open(2);
  fireEvent.click(screen.getByRole('button', { name: 'New game' }));
  expect(pictures()).toEqual([]);
  expect(screen.getByText('Moves: 0')).toBeTruthy();
  expect(screen.getByText('Time: 0:00')).toBeTruthy();
  expect(vi.getTimerCount()).toBe(0);

  open(1);
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
