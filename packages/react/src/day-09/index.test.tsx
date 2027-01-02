import { act, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day09 } from '.';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

const wait = (time: number) => act(() => vi.advanceTimersByTime(time));
const timer = () => screen.getByRole('timer').textContent;

test('knows nothing of the time until it is in the browser', () => {
  expect(renderToString(<Day09 />).match(/–/g)).toHaveLength(4);
});

test('counts down to the next Christmas', () => {
  vi.setSystemTime(new Date(2024, 11, 23, 21, 58, 57));
  render(<Day09 />);
  expect(timer()).toBe('1days2hours1minutes3seconds');
  wait(4000);
  expect(timer()).toBe('1days2hours0minutes59seconds');
});

test('follows the clock, however late a tick comes', () => {
  vi.setSystemTime(new Date(2024, 11, 24, 23, 0, 0, 400));
  render(<Day09 />);
  expect(timer()).toBe('0days1hours0minutes0seconds');

  // The next whole second is 600 ms away.
  wait(600);
  expect(timer()).toBe('0days0hours59minutes59seconds');

  vi.setSystemTime(new Date(2024, 11, 24, 23, 30));
  wait(1000);
  expect(timer()).toBe('0days0hours29minutes59seconds');
});

test('says Merry Christmas when the time comes', () => {
  vi.setSystemTime(new Date(2024, 11, 24, 23, 59, 58));
  render(<Day09 />);
  wait(1000);
  expect(screen.queryByText('Merry Christmas! 🎄')).toBeNull();
  wait(1000);
  expect(screen.getByText('Merry Christmas! 🎄')).toBeTruthy();
  expect(screen.queryByRole('timer')).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
});

test('changes on the whole second that is left, also for a target between two', () => {
  vi.setSystemTime(new Date(2024, 0, 1, 0, 0, 0, 0));
  render(<Day09 target={new Date(2024, 0, 1, 0, 0, 2, 300)} />);
  expect(timer()).toBe('0days0hours0minutes3seconds');
  wait(300);
  expect(timer()).toBe('0days0hours0minutes2seconds');
  wait(2000);
  expect(screen.getByText('Merry Christmas! 🎄')).toBeTruthy();
});

test('counts down to a target of its own, and stops when it goes away', () => {
  vi.setSystemTime(new Date(2024, 0, 1));
  const { unmount } = render(<Day09 target={new Date(2024, 0, 3)} />);
  expect(timer()).toBe('2days0hours0minutes0seconds');
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
