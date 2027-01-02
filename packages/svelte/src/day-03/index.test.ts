import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import Day03 from './index.svelte';

const fetchStub = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchStub.mockReset().mockImplementation(async () =>
    Response.json([
      { name: 'Anvil', weight: 80.1 },
      { name: 'Kite', weight: 0.2 },
      { name: 'Piano stool', weight: 25 },
    ]),
  );
  vi.stubGlobal('fetch', fetchStub);
});

const present = (name: RegExp) => screen.getByRole<HTMLInputElement>('checkbox', { name });
const unload = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Unload everything' });
const percent = () => screen.getByTestId('progress-label').textContent;

test('adds up the presents on the sleigh', async () => {
  const user = userEvent.setup();
  render(Day03);
  expect(screen.getByText('Loading…')).toBeTruthy();
  expect(await screen.findByText('0.00 kg of 100.00 kg, 0 presents')).toBeTruthy();
  expect(unload().disabled).toBe(true);

  await user.click(present(/Anvil/));
  await user.click(present(/Kite/));
  expect(screen.getByText('80.30 kg of 100.00 kg, 2 presents')).toBeTruthy();
  expect(present(/Kite/).checked).toBe(true);
  expect(percent()).toBe('80%');
  expect(screen.queryByRole('alert')).toBeNull();

  await user.click(present(/Anvil/));
  expect(screen.getByText('0.20 kg of 100.00 kg, 1 present')).toBeTruthy();
});

test('warns of a sleigh that is too heavy, until it is unloaded', async () => {
  const user = userEvent.setup();
  render(Day03);
  await screen.findByText(/0 presents/);
  await user.click(present(/Anvil/));
  await user.click(present(/Piano stool/));
  expect(screen.getByRole('alert').textContent).toBe('Too heavy by 5.10 kg');
  expect(percent()).toBe('100%');

  await user.click(unload());
  expect(screen.getByText('0.00 kg of 100.00 kg, 0 presents')).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
  expect(present(/Anvil/).checked).toBe(false);
});

test('says so when the data does not load', async () => {
  fetchStub.mockResolvedValue(new Response(null, { status: 500 }));
  render(Day03);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
});

test('stops loading when it goes away', () => {
  const { unmount } = render(Day03);
  const signal = fetchStub.mock.calls[0]?.[1]?.signal;
  expect(signal?.aborted).toBe(false);
  unmount();
  expect(signal?.aborted).toBe(true);
});
