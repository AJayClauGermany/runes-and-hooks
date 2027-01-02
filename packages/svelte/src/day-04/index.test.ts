import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { tick } from 'svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Day04 from './index.svelte';

const fetchStub = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.useFakeTimers();
  fetchStub.mockReset();
  vi.stubGlobal('fetch', fetchStub);
});

afterEach(() => {
  vi.useRealTimers();
});

const answer = (heartRate: number) =>
  fetchStub.mockImplementationOnce(async () => Response.json({ heartRate }));

const wait = async (milliseconds: number) => {
  await vi.advanceTimersByTimeAsync(milliseconds);
  await tick();
};

const rate = () => document.querySelector('output')?.textContent;
const points = () => document.querySelector('polyline')?.getAttribute('points')?.split(' ');

test('reads at once and then at every interval', async () => {
  answer(70);
  answer(81);
  render(Day04, { interval: 100 });
  expect(screen.getByText('Loading…')).toBeTruthy();

  await wait(0);
  expect(rate()).toBe('70');
  expect(screen.queryByText('Loading…')).toBeNull();

  await wait(100);
  expect(rate()).toBe('81');
  expect(screen.getByText('Average: 76 bpm')).toBeTruthy();
  expect(points()).toHaveLength(2);
});

test('averages over the period that is chosen, and keeps a minute', async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  for (let reading = 0; reading < 55; reading++) answer(60);
  for (let reading = 0; reading < 10; reading++) answer(120);
  render(Day04, { interval: 100 });
  await wait(6400);
  expect(screen.getByText('Average: 120 bpm')).toBeTruthy();
  expect(points()).toHaveLength(60);

  await user.selectOptions(screen.getByLabelText('Average over'), '60 seconds');
  expect(screen.getByText('Average: 70 bpm')).toBeTruthy();
});

test('does not ask again before it has an answer', async () => {
  let respond: (response: Response) => void = () => {};
  fetchStub.mockImplementationOnce(() => new Promise((resolve) => (respond = resolve)));
  render(Day04, { interval: 100 });
  await wait(350);
  expect(fetchStub).toHaveBeenCalledTimes(1);

  respond(Response.json({ heartRate: 70 }));
  answer(75);
  await wait(100);
  expect(fetchStub).toHaveBeenCalledTimes(2);
  expect(rate()).toBe('75');
});

test('says so when a reading fails, and goes on', async () => {
  answer(70);
  fetchStub.mockRejectedValueOnce(new TypeError('offline'));
  answer(72);
  render(Day04, { interval: 100 });

  await wait(100);
  expect(screen.getByRole('alert').textContent).toBe('Could not load the data.');
  expect(rate()).toBe('70');

  await wait(100);
  expect(screen.queryByRole('alert')).toBeNull();
  expect(rate()).toBe('72');
});

test('says so when the first reading fails, until one works', async () => {
  fetchStub.mockRejectedValueOnce(new TypeError('offline'));
  answer(70);
  render(Day04, { interval: 100 });

  await wait(0);
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.queryByText('Loading…')).toBeNull();

  await wait(100);
  expect(screen.queryByRole('alert')).toBeNull();
  expect(rate()).toBe('70');
});

test('stops when it goes away', async () => {
  fetchStub.mockReturnValue(new Promise(() => {}));
  const { unmount } = render(Day04, { interval: 100 });
  const signal = fetchStub.mock.calls[0]?.[1]?.signal;
  unmount();
  expect(signal?.aborted).toBe(true);
  await wait(500);
  expect(fetchStub).toHaveBeenCalledTimes(1);
});
