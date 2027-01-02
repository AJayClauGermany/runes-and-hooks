import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day06 } from '.';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['performance'] });
});

afterEach(() => {
  vi.useRealTimers();
});

const pass = (time: number) => vi.advanceTimersByTime(time);
const bpm = () => screen.getByRole('status').textContent;
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });

test('measures the beat from the second tap, and names the closest song', async () => {
  const user = userEvent.setup();
  render(<Day06 />);
  expect(bpm()).toBe('–');
  expect(screen.getByText('Tap along to a song')).toBeTruthy();

  await user.click(button('Tap'));
  expect(bpm()).toBe('–');

  pass(500);
  await user.click(button('Tap'));
  expect(bpm()).toBe('120');
  expect(screen.getByText('Close to Jingle Bells (120)')).toBeTruthy();
});

test('taps as the pointer goes down, and once for each press', async () => {
  const user = userEvent.setup();
  render(<Day06 />);
  await user.click(button('Tap'));
  pass(1000);
  await user.pointer({ keys: '[MouseLeft>]', target: button('Tap') });
  expect(bpm()).toBe('60');

  // The click that ends the press would make it 80 if it counted.
  pass(500);
  await user.pointer('[/MouseLeft]');
  expect(bpm()).toBe('60');
});

test('taps by keyboard', async () => {
  const user = userEvent.setup();
  render(<Day06 />);
  await user.tab();
  await user.keyboard(' ');
  pass(1000);
  await user.keyboard('{Enter}');
  expect(bpm()).toBe('60');
});

test('does not tap again while a key is held down', () => {
  render(<Day06 />);
  // `fireEvent` answers false when the browser is told not to click.
  expect(fireEvent.keyDown(button('Tap'), { key: 'Enter' })).toBe(true);
  expect(fireEvent.keyDown(button('Tap'), { key: 'Enter', repeat: true })).toBe(false);
  expect(fireEvent.keyDown(button('Tap'), { key: 'Tab', repeat: true })).toBe(true);
});

test('resets', async () => {
  const user = userEvent.setup();
  render(<Day06 />);
  expect(button('Reset').disabled).toBe(true);
  await user.click(button('Tap'));
  pass(500);
  await user.click(button('Tap'));
  await user.click(button('Reset'));
  expect(bpm()).toBe('–');
  expect(button('Reset').disabled).toBe(true);
});
