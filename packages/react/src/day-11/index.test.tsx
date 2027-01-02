import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day11 } from '.';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockImplementation(async () =>
    Response.json({ firstNames: ['Pip'], lastNames: ['Mittenwick'] }),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const result = () => screen.queryByText(/your elf name is/);

test('gives an elf name on submit, and not while typing', async () => {
  const user = userEvent.setup();
  render(<Day11 />);
  expect(screen.getByRole('status').textContent).toBe('Loading…');

  const input = await screen.findByLabelText<HTMLInputElement>('Human name');
  await user.type(input, ' Ada ');
  expect(result()).toBeNull();

  await user.click(screen.getByRole('button', { name: 'Get my elf name' }));
  expect(result()!.textContent).toBe('Ada, your elf name is Pip Mittenwick');
  expect(input.value).toBe(' Ada ');

  const first = result();
  await user.clear(input);
  await user.type(input, 'Bo');
  expect(result()).toBe(first);

  // A new element, so that it pops in again.
  await user.keyboard('{Enter}');
  expect(result()!.textContent).toContain('Bo, your elf name is');
  expect(result()).not.toBe(first);
});

test('ignores a blank name', async () => {
  const user = userEvent.setup();
  render(<Day11 />);
  const input = await screen.findByLabelText('Human name');
  await user.type(input, '  {Enter}');
  expect(result()).toBeNull();

  await user.type(input, 'Ada{Enter}');
  await user.clear(input);
  await user.type(input, '  {Enter}');
  expect(result()!.textContent).toContain('Ada, your elf name is');
});

test('says so when the data does not load', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  render(<Day11 />);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
  expect(screen.queryByRole('status')).toBeNull();
});

test('stops loading when it goes away', () => {
  const { unmount } = render(<Day11 />);
  const signal = fetchMock.mock.calls[0]![1]!.signal!;
  unmount();
  expect(signal.aborted).toBe(true);
});
