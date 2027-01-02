import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import Day20 from './index.svelte';

const fetchStub = vi.fn<typeof fetch>();
const voice = { speak: vi.fn(), cancel: vi.fn() };

beforeEach(() => {
  vi.unstubAllGlobals();
  // The first joke, and then always the other one.
  vi.spyOn(Math, 'random').mockReturnValue(0);
  fetchStub
    .mockReset()
    .mockImplementation(async () => Response.json(['What is red? A shy snowman.', 'Ho ho ho.']));
  vi.stubGlobal('fetch', fetchStub);
  voice.speak.mockReset();
  voice.cancel.mockReset();
});

/** jsdom has no voice. */
const giveVoice = () => {
  vi.stubGlobal('speechSynthesis', voice);
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      constructor(public text: string) {}
    },
  );
};

const press = async (name: string) => userEvent.click(await screen.findByRole('button', { name }));

test('tells a joke in two parts, and then another', async () => {
  render(Day20);
  expect(screen.getByText('Loading…')).toBeTruthy();
  await press('Pull a cracker');
  expect(screen.getByText('What is red?')).toBeTruthy();
  expect(screen.queryByText('A shy snowman.')).toBeNull();

  await press('Why?');
  expect(screen.getByText('A shy snowman.')).toBeTruthy();

  await press('Pull a cracker');
  expect(screen.getByText('Ho ho ho.')).toBeTruthy();
  expect(screen.queryByText('What is red?')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Why?' })).toBeNull();

  await press('Pull a cracker');
  expect(screen.getByRole('button', { name: 'Why?' })).toBeTruthy();
});

test('reads what is showing, and stops for a new joke', async () => {
  giveVoice();
  const { unmount } = render(Day20);
  await press('Pull a cracker');
  await press('Read it aloud');
  expect(voice.speak.mock.lastCall?.[0].text).toBe('What is red?');

  await press('Why?');
  await press('Read it aloud');
  expect(voice.speak.mock.lastCall?.[0].text).toBe('What is red? A shy snowman.');

  voice.cancel.mockReset();
  await press('Pull a cracker');
  expect(voice.cancel).toHaveBeenCalledTimes(1);
  unmount();
  expect(voice.cancel).toHaveBeenCalledTimes(2);
});

test('does not offer to read in a browser without a voice', async () => {
  render(Day20);
  await press('Pull a cracker');
  expect(screen.queryByRole('button', { name: 'Read it aloud' })).toBeNull();
});

test('says so when the data does not load', async () => {
  fetchStub.mockResolvedValue(new Response(null, { status: 500 }));
  render(Day20);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
});

test('stops loading when it goes away', () => {
  const { unmount } = render(Day20);
  const signal = fetchStub.mock.calls[0]?.[1]?.signal;
  unmount();
  expect(signal?.aborted).toBe(true);
});
