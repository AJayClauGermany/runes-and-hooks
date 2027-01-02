import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import Day10 from './index.svelte';

const popup = () => screen.queryByRole('dialog', { name: 'A greeting from Santa' });
const gone = () => waitFor(() => expect(popup()).toBeNull());

test('pops up after a while, and does not take the focus', async () => {
  render(Day10, { delay: 20, message: 'Ho ho ho' });
  expect(popup()).toBeNull();
  expect(screen.queryByRole('button', { name: 'Show again' })).toBeNull();

  expect(await screen.findByText('Ho ho ho')).toBeTruthy();
  expect(popup()).toBeTruthy();
  expect(document.activeElement).toBe(document.body);
});

test('closes, and can be shown again', async () => {
  const user = userEvent.setup();
  render(Day10, { delay: 0 });
  await user.click(await screen.findByRole('button', { name: 'Close' }));
  await gone();

  await user.click(screen.getByRole('button', { name: 'Show again' }));
  expect(popup()).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Show again' })).toBeNull();
});

test('closes with Escape, only while the focus is inside', async () => {
  const user = userEvent.setup();
  render(Day10, { delay: 0 });
  const close = await screen.findByRole('button', { name: 'Close' });
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('button', { name: 'Show again' })).toBeNull();

  close.focus();
  await user.keyboard('{Escape}');
  await gone();
});

test('does not pop up once it has gone away', () => {
  vi.useFakeTimers();
  const { unmount } = render(Day10);
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
  vi.useRealTimers();
});
