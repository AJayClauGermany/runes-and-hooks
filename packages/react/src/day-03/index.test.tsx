import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day03 } from '.';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockImplementation(async () =>
    Response.json([
      { name: 'Ada', weight: 60.1 },
      { name: 'Bo', weight: 20.2 },
      { name: 'Bo', weight: 30 },
    ]),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const present = (name: RegExp) => screen.findByRole<HTMLInputElement>('checkbox', { name });
const unload = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Unload everything' });

test('adds up the presents that are loaded', async () => {
  const user = userEvent.setup();
  render(<Day03 />);
  expect(screen.getByRole('status').textContent).toBe('Loading…');

  await user.click(await present(/Ada/));
  await user.click(await present(/Bo.*20\.20 kg/));
  expect(screen.getByText('80.30 kg of 100.00 kg, 2 presents')).toBeTruthy();
  expect(screen.getByTestId('progress-label').textContent).toBe('80%');
  expect(screen.queryByRole('alert')).toBeNull();

  await user.click(await present(/Ada/));
  expect(screen.getByText('20.20 kg of 100.00 kg, 1 present')).toBeTruthy();
});

test('says by how much the sleigh is too heavy, until it is unloaded', async () => {
  const user = userEvent.setup();
  render(<Day03 />);
  await user.click(await present(/Ada/));
  await user.click(await present(/Bo.*20\.20 kg/));
  await user.click(await present(/Bo.*30\.00 kg/));
  expect(screen.getByRole('alert').textContent).toBe('Too heavy by 10.30 kg');
  expect(screen.getByTestId('progress-label').textContent).toBe('100%');

  await user.click(unload());
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByText('0.00 kg of 100.00 kg, 0 presents')).toBeTruthy();
  expect((await present(/Ada/)).checked).toBe(false);
  expect(unload().disabled).toBe(true);
});

test('says so when the data does not load', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  render(<Day03 />);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
});

test('stops loading when it goes away', () => {
  const { unmount } = render(<Day03 />);
  const signal = fetchMock.mock.calls[0]![1]!.signal!;
  unmount();
  expect(signal.aborted).toBe(true);
});
