import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day01 } from '.';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockImplementation(async () =>
    Response.json([
      { name: 'Ada', tally: 3 },
      { name: 'Bo', tally: 0 },
      { name: 'Cy', tally: -1 },
    ]),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const rows = () => screen.getAllByRole('listitem').map((row) => row.textContent);

test('lists everyone with their verdict', async () => {
  render(<Day01 />);
  expect(screen.getByRole('status').textContent).toBe('Loading…');

  expect(await screen.findByText('2 nice, 1 naughty')).toBeTruthy();
  expect(rows()).toEqual(['Ada3nice−+', 'Bo0nice−+', 'Cy-1naughty−+']);
  expect(screen.queryByRole('status')).toBeNull();
});

test('adds a child at the top, and clears the form', async () => {
  const user = userEvent.setup();
  render(<Day01 />);
  const name = await screen.findByLabelText<HTMLInputElement>('Name');
  const tally = screen.getByLabelText<HTMLInputElement>('Tally');

  await user.type(name, '  Dee ');
  await user.clear(tally);
  await user.type(tally, '-7');
  await user.click(screen.getByRole('button', { name: 'Add' }));

  expect(rows()[0]).toBe('Dee-7naughty−+');
  expect(screen.getByText('2 nice, 2 naughty')).toBeTruthy();
  expect(name.value).toBe('');
  expect(tally.value).toBe('0');
});

test('ignores a blank name, and clears it', async () => {
  const user = userEvent.setup();
  render(<Day01 />);
  const name = await screen.findByLabelText<HTMLInputElement>('Name');
  await user.type(name, '   {Enter}');
  expect(rows()).toHaveLength(3);
  expect(name.value).toBe('');
});

test('a deed changes the tally, the verdict and who is shown', async () => {
  const user = userEvent.setup();
  render(<Day01 />);

  await user.selectOptions(await screen.findByLabelText('Show'), 'Naughty');
  expect(rows()).toEqual(['Cy-1naughty−+']);

  await user.click(screen.getByRole('button', { name: 'Good deed by Cy' }));
  expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  expect(screen.getByText('3 nice, 0 naughty')).toBeTruthy();

  await user.selectOptions(screen.getByLabelText('Show'), 'Nice');
  await user.click(screen.getByRole('button', { name: 'Bad deed by Ada' }));
  expect(rows()).toEqual(['Ada2nice−+', 'Bo0nice−+', 'Cy0nice−+']);
});

test('says so when the data does not load', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  render(<Day01 />);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
  expect(screen.queryByRole('status')).toBeNull();
});

test('stops loading when it goes away', () => {
  const { unmount } = render(<Day01 />);
  const signal = fetchMock.mock.calls[0]![1]!.signal!;
  expect(signal.aborted).toBe(false);
  unmount();
  expect(signal.aborted).toBe(true);
});
