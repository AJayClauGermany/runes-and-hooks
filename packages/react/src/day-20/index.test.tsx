import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day20 } from '.';

const fetchMock = vi.fn<typeof fetch>();
const voice = { speak: vi.fn(), cancel: vi.fn() };

/** jsdom has no voice. */
function giveVoice() {
  vi.stubGlobal('speechSynthesis', voice);
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      constructor(public text: string) {}
    },
  );
}

const answerWith = (jokes: string[]) =>
  fetchMock.mockImplementation(async () => Response.json(jokes));

beforeEach(() => {
  answerWith(['What is white and rises? A confused snowflake.', 'Santa walks into a bar.']);
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetAllMocks();
});

const pull = async () => screen.findByRole('button', { name: 'Pull a cracker' });
const button = (name: string) => screen.queryByRole('button', { name });
const isFirst = () => screen.queryByText('What is white and rises?') !== null;

test('asks first, and answers when asked why', async () => {
  const user = userEvent.setup();
  vi.spyOn(Math, 'random').mockReturnValue(0);
  render(<Day20 />);
  expect(screen.getByRole('status').textContent).toBe('Loading…');

  await user.click(await pull());
  expect(isFirst()).toBe(true);
  expect(screen.queryByText('A confused snowflake.')).toBeNull();

  await user.click(button('Why?')!);
  expect(screen.getByText('A confused snowflake.')).toBeTruthy();
  expect(button('Why?')).toBeNull();
});

test('shows a joke without a question at once, and always another than before', async () => {
  const user = userEvent.setup();
  render(<Day20 />);
  await user.click(await pull());
  for (let i = 0; i < 6; i++) {
    const before = isFirst();
    await user.click(await pull());
    expect(isFirst()).toBe(!before);
    expect(screen.queryByText('Santa walks into a bar.') !== null).toBe(before);
    expect(button('Why?') !== null).toBe(!before);
  }
});

test('reads what is showing, and is silent for the next joke', async () => {
  giveVoice();
  const user = userEvent.setup();
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const { unmount } = render(<Day20 />);
  await user.click(await pull());
  await user.click(button('Read it aloud')!);
  expect(voice.speak).toHaveBeenLastCalledWith({ text: 'What is white and rises?' });

  await user.click(button('Why?')!);
  await user.click(button('Read it aloud')!);
  expect(voice.speak).toHaveBeenLastCalledWith({
    text: 'What is white and rises? A confused snowflake.',
  });

  voice.cancel.mockClear();
  await user.click(await pull());
  expect(voice.cancel).toHaveBeenCalledTimes(1);
  unmount();
  expect(voice.cancel).toHaveBeenCalledTimes(2);
});

test('does not offer to read in a browser that cannot', async () => {
  const user = userEvent.setup();
  render(<Day20 />);
  await user.click(await pull());
  expect(button('Read it aloud')).toBeNull();
});

test('says so when the data does not load', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  render(<Day20 />);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
});

test('stops loading when it goes away', () => {
  const { unmount } = render(<Day20 />);
  const signal = fetchMock.mock.calls[0]![1]!.signal!;
  unmount();
  expect(signal.aborted).toBe(true);
});
