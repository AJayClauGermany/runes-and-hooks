import { render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Day09 from './index.svelte';

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2024, 11, 23, 22, 58, 57) });
});

afterEach(() => {
  vi.useRealTimers();
});

const wait = async (milliseconds: number) => {
  await vi.advanceTimersByTimeAsync(milliseconds);
  await tick();
};

const parts = () =>
  [...screen.getByRole('timer').children].map((part) => part.textContent?.replace(/\s+/g, ' '));

test('counts down to Christmas, in step with the clock', async () => {
  render(Day09);
  await tick();
  expect(parts()).toEqual(['1 days', '1 hours', '1 minutes', '3 seconds']);

  await wait(4000);
  expect(parts()).toEqual(['1 days', '1 hours', '0 minutes', '59 seconds']);

  // As after a laptop's sleep: the ticks stopped, and the clock did not.
  vi.setSystemTime(new Date(2024, 11, 24, 23, 0, 0));
  await wait(1000);
  expect(parts()).toEqual(['0 days', '0 hours', '59 minutes', '59 seconds']);
});

test('greets when Christmas comes, and does not start again for the next', async () => {
  vi.setSystemTime(new Date(2024, 11, 24, 23, 59, 58));
  render(Day09);
  await wait(1000);
  expect(parts()[3]).toBe('1 seconds');

  await wait(5000);
  expect(screen.getByText('Merry Christmas! 🎄')).toBeTruthy();
  expect(screen.queryByRole('timer')).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
});

test('changes on the whole second that is left, also for a target between two', async () => {
  vi.setSystemTime(new Date(2024, 0, 1, 0, 0, 0, 0));
  render(Day09, { props: { target: new Date(2024, 0, 1, 0, 0, 2, 300) } });
  await tick();
  expect(parts()[3]).toBe('3 seconds');
  await wait(300);
  expect(parts()[3]).toBe('2 seconds');
  await wait(2000);
  expect(screen.getByText('Merry Christmas! 🎄')).toBeTruthy();
});

test('counts down to another date', async () => {
  render(Day09, { props: { target: new Date(2024, 11, 23, 23, 0, 0) } });
  await tick();
  expect(parts()).toEqual(['0 days', '0 hours', '1 minutes', '3 seconds']);
});

test('stops the clock when it goes away', async () => {
  const { unmount } = render(Day09);
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
