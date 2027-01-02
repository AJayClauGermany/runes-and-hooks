import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day05 } from '.';

const fetchMock = vi.fn<typeof fetch>();
const at = (time: string) => `2023-12-05T${time}:00.000Z`;

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockImplementation(async () =>
    Response.json([
      { elf: 'Pip', task: 'CREATED_TOY', minutesTaken: 4, date: at('06:00') },
      { elf: 'Pip', task: 'CREATED_TOY', minutesTaken: 7, date: at('06:30') },
      { elf: 'Dot', task: 'CREATED_TOY', minutesTaken: 5, date: at('07:00') },
      { elf: 'Dot', task: 'WRAPPED_PRESENT', minutesTaken: 2, date: at('08:02') },
    ]),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const wait = (time: number) => act(() => vi.advanceTimersByTimeAsync(time));
const clock = () => screen.getByRole('status').textContent;
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const totals = (title: string) => screen.getByRole('heading', { name: title }).parentElement!;

test('replays the day from eight o’clock', async () => {
  render(<Day05 interval={10} />);
  expect(clock()).toBe('Loading…');

  await wait(0);
  expect(clock()).toBe('08:00');
  expect(totals('Toys made').textContent).toBe('Toys made30.4 an hour5.3 minutes each');
  expect(totals('Presents wrapped').textContent).toContain('wrapped00 an hour');

  await wait(20);
  expect(clock()).toBe('08:02');
  expect(totals('Presents wrapped').textContent).toContain('wrapped10.1 an hour2 minutes each');
});

test('pauses, and plays on from there', async () => {
  render(<Day05 interval={10} />);
  await wait(0);
  await wait(10);
  press('Pause');
  await wait(50);
  expect(clock()).toBe('08:01');
  press('Play');
  await wait(10);
  expect(clock()).toBe('08:02');
});

test('stops at the end of the day, and replays it', async () => {
  render(<Day05 interval={10} />);
  await wait(0);
  fireEvent.change(screen.getByLabelText('Time'), { target: { value: '1439' } });
  expect(clock()).toBe('23:59');

  await wait(50);
  expect(clock()).toBe('00:00');
  expect(vi.getTimerCount()).toBe(0);

  press('Replay');
  expect(clock()).toBe('08:00');
  await wait(10);
  expect(clock()).toBe('08:01');
});

test('shows one elf’s work', async () => {
  render(<Day05 interval={10} />);
  await wait(0);
  const elf = screen.getByLabelText<HTMLSelectElement>('Elf');
  expect([...elf.options].map((option) => option.text)).toEqual(['Everyone', 'Dot', 'Pip']);

  fireEvent.change(elf, { target: { value: 'Pip' } });
  expect(totals('Toys made').textContent).toContain('made2');
});

test('draws each hour as a share of the busiest', async () => {
  render(<Day05 interval={10} />);
  await wait(0);
  const bars = [...screen.getByRole('img', { name: 'Tasks done in each hour' }).children];
  const heights = bars.map((bar) => (bar as HTMLElement).style.height);
  expect(heights).toHaveLength(24);
  expect(heights.slice(5, 9)).toEqual(['0%', '100%', '50%', '0%']);
});

test('says so when the data does not load', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  render(<Day05 />);
  await wait(0);
  expect(screen.getByRole('alert').textContent).toBe('Could not load the data.');
});

test('stops loading, and stops the clock, when it goes away', async () => {
  const { unmount } = render(<Day05 interval={10} />);
  const signal = fetchMock.mock.calls[0]![1]!.signal!;
  await wait(0);
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(signal.aborted).toBe(true);
  expect(vi.getTimerCount()).toBe(0);
});
