import { fireEvent, render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import Day06 from './index.svelte';

let now = 0;

beforeEach(() => {
  now = 1000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
});

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
const bpm = () => document.querySelector('output')?.textContent;

test('measures the beat and names the closest song', async () => {
  const user = userEvent.setup();
  render(Day06);
  expect(bpm()).toBe('–');
  expect(screen.getByText('Tap along to a song')).toBeTruthy();

  await user.click(button('Tap'));
  expect(bpm()).toBe('–');

  now += 500;
  await user.click(button('Tap'));
  expect(bpm()).toBe('120');
  expect(screen.getByText('Close to Jingle Bells (120)')).toBeTruthy();
});

test('counts a press when it starts, and only once', async () => {
  const user = userEvent.setup();
  render(Day06);
  for (const time of [1000, 1500]) {
    now = time;
    await user.pointer({ keys: '[MouseLeft>]', target: button('Tap') });
    now = time + 200;
    await user.pointer({ keys: '[/MouseLeft]' });
  }
  expect(bpm()).toBe('120');
});

test('works with the keyboard, and ignores a key that is held', async () => {
  const user = userEvent.setup();
  render(Day06);
  button('Tap').focus();
  await user.keyboard(' ');
  now += 1000;
  await user.keyboard('{Enter}');
  expect(bpm()).toBe('60');

  // `fireEvent` answers false when the browser is told not to click.
  expect(await fireEvent.keyDown(button('Tap'), { key: 'Enter', repeat: true })).toBe(false);
  expect(await fireEvent.keyDown(button('Tap'), { key: 'Tab', repeat: true })).toBe(true);
});

test('starts again after a long pause, or when it is reset', async () => {
  const user = userEvent.setup();
  render(Day06);
  expect(button('Reset').disabled).toBe(true);
  await user.click(button('Tap'));
  now += 1000;
  await user.click(button('Tap'));
  expect(bpm()).toBe('60');

  now += 5000;
  await user.click(button('Tap'));
  expect(bpm()).toBe('–');

  await user.click(button('Reset'));
  expect(button('Reset').disabled).toBe(true);
});
