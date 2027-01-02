import { snowflake } from '@repo/exercises/day-22';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import Day22 from './index.svelte';

const arms = () => [...document.querySelectorAll('path')].map((path) => path.getAttribute('d'));

test('draws the flake of a name, and follows while typing', async () => {
  const user = userEvent.setup();
  render(Day22, { initialName: 'Ada' });
  expect(screen.getByRole('img', { name: 'Snowflake for Ada' })).toBeTruthy();
  expect(arms()).toEqual(Array(6).fill(snowflake('Ada').arm));

  await user.type(screen.getByLabelText('Name'), 'm');
  expect(screen.getByRole('img', { name: 'Snowflake for Adam' })).toBeTruthy();
  expect(arms()[0]).toBe(snowflake('Adam').arm);
});

test('asks for a name when there is none', async () => {
  const user = userEvent.setup();
  render(Day22);
  const download = screen.getByRole<HTMLButtonElement>('button', { name: 'Download SVG' });
  expect(download.disabled).toBe(false);

  await user.clear(screen.getByLabelText('Name'));
  await user.type(screen.getByLabelText('Name'), ' ');
  expect(screen.getByText('Type a name.')).toBeTruthy();
  expect(screen.queryByRole('img')).toBeNull();
  expect(download.disabled).toBe(true);
});

test('downloads the flake under the name', async () => {
  // jsdom has no object URLs, and does not download.
  const createObjectURL = vi.fn<(file: Blob) => string>(() => 'blob:flake');
  Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() });
  let fileName = '';
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    fileName = this.download;
  });
  const user = userEvent.setup();
  render(Day22, { initialName: 'Ada Lovelace' });

  await user.click(screen.getByRole('button', { name: 'Download SVG' }));
  expect(fileName).toBe('snowflake-ada-lovelace.svg');
  expect(createObjectURL.mock.calls[0]?.[0].type).toBe('image/svg+xml');
});
