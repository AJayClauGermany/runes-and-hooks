import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import Day18 from './index.svelte';

const quiz = (...questions: string[]) =>
  Response.json(
    questions.map((question) => ({
      question,
      answers: [
        { text: 'Yes', correct: true },
        { text: 'No', correct: false },
        { text: 'Maybe', correct: false },
      ],
    })),
  );

const fetchStub = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchStub.mockReset().mockImplementation(async () => quiz('Is snow cold?', 'Is coal black?'));
  vi.stubGlobal('fetch', fetchStub);
});

const answer = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });

test('marks the answers and keeps the score', async () => {
  const user = userEvent.setup();
  render(Day18);
  expect(screen.getByText('Loading…')).toBeTruthy();
  expect(await screen.findByText('Question 1 of 2')).toBeTruthy();

  await user.click(answer('No'));
  expect(screen.getByText('Wrong: it is Yes.')).toBeTruthy();
  expect(screen.getByText('Score: 0')).toBeTruthy();
  expect(answer('Yes').classList.contains('preset-filled-success-500')).toBe(true);
  expect(answer('No').classList.contains('preset-filled-error-500')).toBe(true);
  expect(answer('Maybe').classList.contains('preset-tonal')).toBe(true);
  expect(['Yes', 'No', 'Maybe'].every((name) => answer(name).disabled)).toBe(true);

  await user.click(answer('Next question'));
  expect(screen.getByText('Is coal black?')).toBeTruthy();
  expect(answer('Yes').disabled).toBe(false);
  await user.click(answer('Yes'));
  expect(screen.getByText('Right!')).toBeTruthy();
  expect(screen.getByText('Score: 1')).toBeTruthy();

  await user.click(answer('See the result'));
  expect(screen.getByText('You got 1 of 2.')).toBeTruthy();
});

test('plays again with new questions', async () => {
  fetchStub.mockResolvedValueOnce(quiz('Is snow cold?'));
  fetchStub.mockResolvedValueOnce(quiz('Is ice wet?'));
  const user = userEvent.setup();
  render(Day18);
  await user.click(await screen.findByRole('button', { name: 'Yes' }));
  await user.click(answer('See the result'));
  await user.click(answer('Play again'));
  expect(await screen.findByText('Is ice wet?')).toBeTruthy();
  expect(screen.getByText('Score: 0')).toBeTruthy();
});

test('says so when the data does not load', async () => {
  fetchStub.mockResolvedValue(new Response(null, { status: 500 }));
  render(Day18);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
});

test('stops loading when it goes away', () => {
  const { unmount } = render(Day18);
  const signal = fetchStub.mock.calls[0]?.[1]?.signal;
  unmount();
  expect(signal?.aborted).toBe(true);
});
