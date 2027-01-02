import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day16 } from '.';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockImplementation(async () =>
    Response.json([
      { name: 'Ada', x: 2, y: 1 },
      { name: 'Bo', x: 2, y: 0 },
      { name: 'Cy', x: 2, y: 0 },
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
const hangar = () => screen.getByRole('img').getAttribute('aria-label');
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
const program = () => screen.getByLabelText<HTMLTextAreaElement>('Program');

function run(text: string) {
  fireEvent.change(program(), { target: { value: text } });
  fireEvent.click(button('Run'));
}

test('shows the stacks, and the gift that is wanted', async () => {
  render(<Day16 />);
  expect(screen.getByRole('status').textContent).toBe('Loading…');
  await wait(0);

  expect(hangar()).toBe('Hangar, robot at 0, 0');
  expect(screen.getByText('Fetch the gift for Ada at 2, 1.')).toBeTruthy();
  const squares = [...screen.getByRole('img').querySelectorAll('rect')];
  expect(squares.map((square) => square.getAttribute('opacity'))).toEqual(['0.125', '0.25']);
});

test('moves one step at a time, and fetches the gift it ends on', async () => {
  render(<Day16 stepTime={10} />);
  await wait(0);
  run('right 2, down');
  expect(screen.getByRole<HTMLFieldSetElement>('group').disabled).toBe(true);
  expect(button('Back to the start').matches(':disabled')).toBe(true);

  await wait(10);
  expect(hangar()).toBe('Hangar, robot at 1, 0');
  await wait(10);
  expect(hangar()).toBe('Hangar, robot at 2, 0');
  expect(screen.getByText('Gifts fetched: 0')).toBeTruthy();

  await wait(10);
  expect(hangar()).toBe('Hangar, robot at 2, 1');
  expect(screen.getByText('Gifts fetched: 1')).toBeTruthy();
  expect(screen.getByText('Fetch the gift for Bo at 2, 0.')).toBeTruthy();
  expect(screen.getByRole<HTMLFieldSetElement>('group').disabled).toBe(false);
  expect(program().value).toBe('right 2, down');
  expect(vi.getTimerCount()).toBe(0);

  fireEvent.click(button('Back to the start'));
  expect(hangar()).toBe('Hangar, robot at 0, 0');
  expect(screen.getByText('Gifts fetched: 1')).toBeTruthy();
});

test('does not fetch a gift that it only passes', async () => {
  render(<Day16 stepTime={10} />);
  await wait(0);
  run('down, right 3');
  await wait(40);
  expect(hangar()).toBe('Hangar, robot at 3, 1');
  expect(screen.getByText('Gifts fetched: 0')).toBeTruthy();
});

test('says what is wrong with a program, until one is right', async () => {
  render(<Day16 stepTime={10} />);
  await wait(0);
  run('fly 3');
  expect(screen.getByRole('alert').textContent).toBe('“fly 3” is not a command');
  await wait(50);
  expect(hangar()).toBe('Hangar, robot at 0, 0');

  run('right');
  expect(screen.queryByRole('alert')).toBeNull();
});

test('has nothing left to ask for when the last gift is fetched', async () => {
  fetchMock.mockImplementation(async () => Response.json([{ name: 'Ada', x: 1, y: 0 }]));
  render(<Day16 stepTime={10} />);
  await wait(0);
  run('right');
  await wait(10);
  expect(screen.getByText('Gifts fetched: 1')).toBeTruthy();
  expect(screen.queryByText(/^Fetch the gift/)).toBeNull();
  expect(screen.getByRole('img').querySelectorAll('rect, circle')).toHaveLength(0);

  run('left');
  await wait(10);
  expect(hangar()).toBe('Hangar, robot at 0, 0');
  expect(screen.getByText('Gifts fetched: 1')).toBeTruthy();
});

test('says so when the data does not load', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  render(<Day16 />);
  await wait(0);
  expect(screen.getByRole('alert').textContent).toBe('Could not load the data.');
});

test('stops loading, and stops the robot, when it goes away', async () => {
  const { unmount } = render(<Day16 stepTime={10} />);
  const signal = fetchMock.mock.calls[0]![1]!.signal!;
  await wait(0);
  run('right 9');
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(signal.aborted).toBe(true);
  expect(vi.getTimerCount()).toBe(0);
});
