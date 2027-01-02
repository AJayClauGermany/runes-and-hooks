import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day04 } from '.';

const fetchMock = vi.fn<typeof fetch>();
const reading = (heartRate: number) => Response.json({ heartRate });

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const wait = (time: number) => act(() => vi.advanceTimersByTimeAsync(time));

test('shows the newest reading, and the average over the chosen period', async () => {
  for (let i = 0; i < 5; i++) fetchMock.mockResolvedValueOnce(reading(100));
  fetchMock.mockImplementation(async () => reading(60));
  render(<Day04 interval={10} />);
  expect(screen.getByRole('status').textContent).toBe('Loading…');

  await wait(0);
  expect(screen.getByText('100')).toBeTruthy();
  expect(screen.getByText('Average: 100 bpm')).toBeTruthy();

  await wait(140);
  expect(fetchMock).toHaveBeenCalledTimes(15);
  expect(screen.getByText('60')).toBeTruthy();
  expect(screen.getByText('Average: 60 bpm')).toBeTruthy();

  fireEvent.change(screen.getByLabelText('Average over'), { target: { value: '30' } });
  expect(screen.getByText('Average: 73 bpm')).toBeTruthy();
});

test('keeps the last 60 readings in the chart', async () => {
  fetchMock.mockImplementation(async () => reading(80));
  render(<Day04 interval={10} />);
  await wait(700);
  const line = screen.getByRole('img').querySelector('polyline')!;
  expect(line.getAttribute('points')!.split(' ')).toHaveLength(60);
});

test('waits for an answer before it asks again', async () => {
  let answer: (response: Response) => void = () => {};
  fetchMock.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
  render(<Day04 interval={10} />);

  await wait(50);
  expect(fetchMock).toHaveBeenCalledTimes(1);

  answer(reading(70));
  await wait(10);
  expect(screen.getByText('70')).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test('skips a reading that fails, and says so until one works', async () => {
  fetchMock
    .mockResolvedValueOnce(reading(70))
    .mockRejectedValueOnce(new TypeError('offline'))
    .mockResolvedValueOnce(reading(90));
  render(<Day04 interval={10} />);

  await wait(10);
  expect(screen.getByRole('alert').textContent).toBe('Could not load the data.');
  expect(screen.getByText('70')).toBeTruthy();

  await wait(10);
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByText('Average: 80 bpm')).toBeTruthy();
});

test('says so in place of the loading text when the first reading fails', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('offline')).mockResolvedValueOnce(reading(90));
  render(<Day04 interval={10} />);
  await wait(0);
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.queryByText('Loading…')).toBeNull();

  await wait(10);
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByText('90')).toBeTruthy();
});

test('stops asking when it goes away', async () => {
  fetchMock.mockImplementation(async () => reading(80));
  const { unmount } = render(<Day04 interval={10} />);
  await wait(0);
  unmount();
  expect(fetchMock.mock.lastCall![1]!.signal!.aborted).toBe(true);
  await wait(50);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
