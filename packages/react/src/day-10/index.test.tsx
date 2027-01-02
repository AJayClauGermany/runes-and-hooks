import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day10 } from '.';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

const wait = (time: number) => act(() => vi.advanceTimersByTime(time));
const popup = () => screen.queryByRole('dialog', { name: 'A greeting from Santa' });
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

test('comes in after the delay, without taking the focus', () => {
  render(<Day10 delay={100} message="Ho ho ho" />);
  wait(99);
  expect(popup()).toBeNull();
  wait(1);
  expect(popup()!.textContent).toContain('Ho ho ho');
  expect(document.activeElement).toBe(document.body);
  expect(screen.queryByRole('button', { name: 'Show again' })).toBeNull();
});

test('closes, stays closed, and can be shown again at once', () => {
  render(<Day10 delay={100} />);
  wait(100);
  press('Close');
  expect(popup()).toBeNull();
  wait(1000);
  expect(popup()).toBeNull();

  press('Show again');
  expect(popup()).toBeTruthy();
});

test('closes on Escape while the focus is inside, and on no other key', () => {
  render(<Day10 delay={100} />);
  wait(100);
  const close = screen.getByRole('button', { name: 'Close' });
  fireEvent.keyDown(document.body, { key: 'Escape' });
  fireEvent.keyDown(close, { key: 'a' });
  expect(popup()).toBeTruthy();
  fireEvent.keyDown(close, { key: 'Escape' });
  expect(popup()).toBeNull();
});

test('does not wait on when it goes away', () => {
  const { unmount } = render(<Day10 />);
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
