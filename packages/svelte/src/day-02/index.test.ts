import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import Day02 from './index.svelte';

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
const count = () => document.querySelector('output')?.textContent;
const row = () => document.querySelector('p[aria-hidden]')?.textContent?.match(/🍪/g)?.length ?? 0;

test('counts cookies, and Santa cheers up', async () => {
  const user = userEvent.setup();
  render(Day02);
  expect(screen.getByRole('img', { name: 'Santa is hungry' })).toBeTruthy();
  expect(button('Remove').disabled).toBe(true);
  expect(button('Reset').disabled).toBe(true);

  for (let eaten = 0; eaten < 5; eaten++) await user.click(button('Eat a cookie'));

  expect(screen.getByRole('img', { name: 'Santa is merry' })).toBeTruthy();
  expect(row()).toBe(5);
  await waitFor(() => expect(count()).toBe('5'));
});

test('takes cookies back', async () => {
  const user = userEvent.setup();
  render(Day02);
  for (let eaten = 0; eaten < 3; eaten++) await user.click(button('Eat a cookie'));

  await user.click(button('Remove'));
  await waitFor(() => expect(row()).toBe(2));
  await waitFor(() => expect(count()).toBe('2'));

  await user.click(button('Reset'));
  await waitFor(() => expect(row()).toBe(0));
  await waitFor(() => expect(count()).toBe('0'));
  expect(button('Reset').disabled).toBe(true);
});

test('counts on, but shows at most 20 cookies', async () => {
  const user = userEvent.setup();
  render(Day02);
  for (let eaten = 0; eaten < 22; eaten++) await user.click(button('Eat a cookie'));

  expect(row()).toBe(20);
  expect(screen.getByRole('img', { name: 'Santa needs a lie-down' })).toBeTruthy();
  await waitFor(() => expect(count()).toBe('22'));
});
