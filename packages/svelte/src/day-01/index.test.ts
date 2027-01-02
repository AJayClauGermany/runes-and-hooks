import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import Day01 from './index.svelte';

const fetchStub = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchStub.mockReset().mockImplementation(async () =>
    Response.json([
      { name: 'Ada', tally: 1 },
      { name: 'Bo', tally: -3 },
      { name: 'Ada', tally: 0 },
    ]),
  );
  vi.stubGlobal('fetch', fetchStub);
});

const names = () =>
  screen.queryAllByRole('listitem').map((item) => item.firstElementChild?.textContent);

test('shows everybody once they have loaded', async () => {
  render(Day01);
  expect(screen.getByText('Loading…')).toBeTruthy();

  expect(await screen.findByText('2 nice, 1 naughty')).toBeTruthy();
  expect(names()).toEqual(['Ada', 'Bo', 'Ada']);
  expect(screen.queryByText('Loading…')).toBeNull();
});

test('shows only the naughty, and moves a child who crosses the line', async () => {
  const user = userEvent.setup();
  render(Day01);
  await user.selectOptions(await screen.findByLabelText('Show'), 'Naughty');
  expect(names()).toEqual(['Bo']);
  expect(screen.getByText('2 nice, 1 naughty')).toBeTruthy();

  const goodDeed = screen.getByRole('button', { name: 'Good deed by Bo' });
  await user.click(goodDeed);
  await user.click(goodDeed);
  expect(names()).toEqual(['Bo']);

  await user.click(goodDeed);
  expect(names()).toEqual([]);
  expect(screen.getByText('3 nice, 0 naughty')).toBeTruthy();
});

test('adds a child at the top and clears the form', async () => {
  const user = userEvent.setup();
  render(Day01);
  const name = await screen.findByLabelText<HTMLInputElement>('Name');
  const tally = screen.getByLabelText<HTMLInputElement>('Tally');

  await user.type(name, '  Cy ');
  await user.clear(tally);
  await user.type(tally, '-2{Enter}');

  expect(names()).toEqual(['Cy', 'Ada', 'Bo', 'Ada']);
  expect(screen.getByText('2 nice, 2 naughty')).toBeTruthy();
  expect(name.value).toBe('');
  expect(tally.value).toBe('0');
});

test('ignores a blank name, and clears it', async () => {
  const user = userEvent.setup();
  render(Day01);
  const name = await screen.findByLabelText<HTMLInputElement>('Name');
  await user.type(name, '   {Enter}');
  expect(names()).toHaveLength(3);
  expect(name.value).toBe('');
});

test('says so when the data does not load', async () => {
  fetchStub.mockResolvedValue(new Response(null, { status: 500 }));
  render(Day01);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
});

test('stops loading when it goes away', () => {
  const { unmount } = render(Day01);
  const signal = fetchStub.mock.calls[0]?.[1]?.signal;
  expect(signal?.aborted).toBe(false);
  unmount();
  expect(signal?.aborted).toBe(true);
});
