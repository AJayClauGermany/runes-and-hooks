import { elfName } from '@repo/exercises/day-11';
import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import Day11 from './index.svelte';

const names = { firstNames: ['Merry', 'Twinkle', 'Frosty'], lastNames: ['Bell', 'Mittens'] };
const fetchStub = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchStub.mockReset().mockImplementation(async () => Response.json(names));
  vi.stubGlobal('fetch', fetchStub);
});

const elf = () => document.querySelector('strong')?.textContent;

test('gives an elf name on submit, not while typing', async () => {
  const user = userEvent.setup();
  render(Day11);
  expect(screen.getByText('Loading…')).toBeTruthy();
  const input = await screen.findByLabelText('Human name');

  await user.type(input, ' Ada ');
  expect(elf()).toBeUndefined();

  await user.click(screen.getByRole('button', { name: 'Get my elf name' }));
  expect(elf()).toBe(elfName('Ada', names));
  expect(screen.getByText(/^Ada, your elf name is/)).toBeTruthy();

  await user.type(input, 'm');
  expect(elf()).toBe(elfName('Ada', names));
});

test('pops in again for a new name only', async () => {
  const user = userEvent.setup();
  render(Day11);
  const input = await screen.findByLabelText('Human name');
  await user.type(input, 'Ada{Enter}');
  const ada = screen.getByText(/^Ada/);
  await user.type(input, '{Enter}');
  expect(screen.getByText(/^Ada/)).toBe(ada);

  await user.clear(input);
  await user.type(input, 'Bo{Enter}');
  expect(screen.getByText(/^Bo/)).not.toBe(ada);
});

test('ignores a blank name', async () => {
  const user = userEvent.setup();
  render(Day11);
  const input = await screen.findByLabelText('Human name');
  await user.type(input, '  {Enter}');
  expect(elf()).toBeUndefined();

  await user.type(input, 'Ada{Enter}');
  await user.clear(input);
  await user.type(input, '  {Enter}');
  expect(elf()).toBe(elfName('Ada', names));
});

test('says so when the data does not load', async () => {
  fetchStub.mockResolvedValue(new Response(null, { status: 500 }));
  render(Day11);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
});

test('stops loading when it goes away', () => {
  const { unmount } = render(Day11);
  const signal = fetchStub.mock.calls[0]?.[1]?.signal;
  unmount();
  expect(signal?.aborted).toBe(true);
});
