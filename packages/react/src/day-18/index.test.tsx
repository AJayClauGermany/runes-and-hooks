import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day18 } from '.';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockImplementation(async () =>
    Response.json([
      {
        question: 'How many candles?',
        answers: [
          { text: 'Four', correct: true },
          { text: 'Nine', correct: false },
        ],
      },
      {
        question: 'Which bird?',
        answers: [
          { text: 'A robin', correct: true },
          { text: 'A parrot', correct: false },
        ],
      },
    ]),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });

test('marks each answer, and keeps the score', async () => {
  const user = userEvent.setup();
  render(<Day18 />);
  expect(screen.getByRole('status').textContent).toBe('Loading…');
  expect(await screen.findByRole('heading', { name: 'How many candles?' })).toBeTruthy();
  expect(screen.getByText('Question 1 of 2')).toBeTruthy();

  await user.click(button('Four'));
  expect(screen.getByRole('status').textContent).toBe('Right!');
  expect(screen.getByText('Score: 1')).toBeTruthy();
  expect(button('Four').className).toContain('preset-filled-success-500');
  expect(button('Nine').className).toContain('preset-tonal');
  expect(button('Nine').disabled).toBe(true);

  await user.click(button('Next question'));
  expect(screen.getByText('Question 2 of 2')).toBeTruthy();
  expect(screen.queryByRole('status')).toBeNull();

  await user.click(button('A parrot'));
  expect(screen.getByRole('status').textContent).toBe('Wrong: it is A robin.');
  expect(button('A parrot').className).toContain('preset-filled-error-500');
  expect(button('A robin').className).toContain('preset-filled-success-500');

  await user.click(button('See the result'));
  expect(screen.getByText('You got 1 of 2.')).toBeTruthy();
});

test('plays again with new questions, from nothing', async () => {
  const user = userEvent.setup();
  render(<Day18 />);
  await user.click(await screen.findByRole('button', { name: 'Four' }));
  await user.click(button('Next question'));
  await user.click(button('A robin'));
  await user.click(button('See the result'));

  fetchMock.mockResolvedValue(
    Response.json([{ question: 'What falls?', answers: [{ text: 'Snow', correct: true }] }]),
  );
  await user.click(button('Play again'));
  expect(await screen.findByRole('heading', { name: 'What falls?' })).toBeTruthy();
  expect(screen.getByText('Question 1 of 1')).toBeTruthy();
  expect(screen.getByText('Score: 0')).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test('says so when the data does not load', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  render(<Day18 />);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
  expect(screen.queryByRole('status')).toBeNull();
});

test('stops loading when it goes away', () => {
  const { unmount } = render(<Day18 />);
  const signal = fetchMock.mock.calls[0]![1]!.signal!;
  unmount();
  expect(signal.aborted).toBe(true);
});
