import type { Task } from '@repo/exercises/day-05';
import { fireEvent, render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { tick } from 'svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Day05 from './index.svelte';

const tasks: Task[] = [
  { elf: 'Pip', task: 'CREATED_TOY', minutesTaken: 10, date: '2023-12-05T06:00:00Z' },
  { elf: 'Pip', task: 'CREATED_TOY', minutesTaken: 20, date: '2023-12-05T08:02:00Z' },
  { elf: 'Dot', task: 'WRAPPED_PRESENT', minutesTaken: 5, date: '2023-12-05T06:30:00Z' },
  { elf: 'Dot', task: 'CREATED_TOY', minutesTaken: 30, date: '2023-12-05T20:00:00Z' },
];

const fetchStub = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.useFakeTimers();
  fetchStub.mockReset().mockImplementation(async () => Response.json(tasks));
  vi.stubGlobal('fetch', fetchStub);
});

afterEach(() => {
  vi.useRealTimers();
});

const wait = async (milliseconds: number) => {
  await vi.advanceTimersByTimeAsync(milliseconds);
  await tick();
};

const clock = () => document.querySelector('output')?.textContent;
const count = (part: string) =>
  screen.getByRole('heading', { name: part }).nextElementSibling?.textContent;
const moveTo = (minute: number) =>
  fireEvent.input(screen.getByLabelText('Time'), { target: { value: minute } });
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const heights = () =>
  [...screen.getByRole('img', { name: 'Tasks done in each hour' }).children].map(
    (bar) => (bar as HTMLElement).style.height,
  );

test('replays the day from eight in the morning', async () => {
  render(Day05, { interval: 10 });
  expect(screen.getByText('Loading…')).toBeTruthy();

  await wait(0);
  expect(clock()).toBe('08:00');
  expect(count('Toys made')).toBe('1');
  expect(count('Presents wrapped')).toBe('1');

  await wait(20);
  expect(clock()).toBe('08:02');
  expect(count('Toys made')).toBe('2');
  expect(screen.getByText('15 minutes each')).toBeTruthy();
  expect(heights()).toHaveLength(24);
  expect(heights()[6]).toBe('100%');
  expect(heights()[8]).toBe('50%');
});

test('pauses and plays', async () => {
  render(Day05, { interval: 10 });
  await wait(0);
  await press('Pause');
  await wait(50);
  expect(clock()).toBe('08:00');

  await press('Play');
  await wait(50);
  expect(clock()).toBe('08:05');
});

test('stops at the end of the day, and replays it', async () => {
  render(Day05, { interval: 10 });
  await wait(0);
  await moveTo(23 * 60 + 58);
  expect(clock()).toBe('23:58');
  expect(count('Toys made')).toBe('3');

  await wait(100);
  expect(clock()).toBe('00:00');
  expect(vi.getTimerCount()).toBe(0);

  await press('Replay');
  expect(clock()).toBe('08:00');
  await wait(10);
  expect(clock()).toBe('08:01');
});

test('shows the work of one elf', async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  render(Day05);
  await wait(0);
  const elf = screen.getByLabelText<HTMLSelectElement>('Elf');
  expect([...elf.options].map((option) => option.text)).toEqual(['Everyone', 'Dot', 'Pip']);

  await user.selectOptions(elf, 'Dot');
  expect(count('Toys made')).toBe('0');
  expect(count('Presents wrapped')).toBe('1');
});

test('says so when the data does not load', async () => {
  fetchStub.mockResolvedValue(new Response(null, { status: 500 }));
  render(Day05);
  await wait(0);
  expect(screen.getByRole('alert').textContent).toBe('Could not load the data.');
});

test('stops the clock and the request when it goes away', async () => {
  const { unmount } = render(Day05);
  await wait(0);
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
  expect(fetchStub.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
});
