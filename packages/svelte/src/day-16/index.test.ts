import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { tick } from 'svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Day16 from './index.svelte';

const fetchStub = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.useFakeTimers();
  fetchStub.mockReset().mockImplementation(async () =>
    Response.json([
      { name: 'Ada', x: 2, y: 1 },
      { name: 'Bo', x: 0, y: 1 },
      { name: 'Cy', x: 0, y: 1 },
    ]),
  );
  vi.stubGlobal('fetch', fetchStub);
});

afterEach(() => {
  vi.useRealTimers();
});

const wait = async (milliseconds: number) => {
  await vi.advanceTimersByTimeAsync(milliseconds);
  await tick();
};

const setup = async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  const { unmount } = render(Day16, { stepTime: 100 });
  await wait(0);
  const run = async (program: string) => {
    await user.clear(screen.getByLabelText('Program'));
    await user.type(screen.getByLabelText('Program'), program);
    await user.click(screen.getByRole('button', { name: 'Run' }));
  };
  return { user, run, unmount };
};

const hangar = () => screen.getByRole('img').getAttribute('aria-label');
const form = () => screen.getByRole<HTMLFieldSetElement>('group');
const back = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Back to the start' });
const program = () => screen.getByLabelText<HTMLTextAreaElement>('Program');

test('walks a step at a time, and fetches the gift where it stops', async () => {
  const { run } = await setup();
  expect(screen.getByText('Fetch the gift for Ada at 2, 1.')).toBeTruthy();
  expect(document.querySelectorAll('rect')).toHaveLength(2);

  await run('right 2, down');
  expect(hangar()).toBe('Hangar, robot at 0, 0');
  await wait(100);
  expect(hangar()).toBe('Hangar, robot at 1, 0');
  await wait(200);
  expect(hangar()).toBe('Hangar, robot at 2, 1');
  expect(screen.getByText('Gifts fetched: 1')).toBeTruthy();
  expect(screen.getByText('Fetch the gift for Bo at 0, 1.')).toBeTruthy();
  expect(document.querySelectorAll('rect')).toHaveLength(1);
  expect(vi.getTimerCount()).toBe(0);
});

test('does not fetch a gift that it only passes', async () => {
  const { run } = await setup();
  await run('down, right 3');
  await wait(400);
  expect(hangar()).toBe('Hangar, robot at 3, 1');
  expect(screen.getByText('Gifts fetched: 0')).toBeTruthy();
});

test('takes no orders while it moves, and can go back to the start', async () => {
  const { user, run } = await setup();
  await run('down 2');
  expect(form().disabled).toBe(true);
  expect(back().matches(':disabled')).toBe(true);

  await wait(200);
  expect(form().disabled).toBe(false);
  expect(program().value).toBe('down 2');
  await user.click(back());
  expect(hangar()).toBe('Hangar, robot at 0, 0');
});

test('explains a program that it cannot read', async () => {
  const { run } = await setup();
  await run('right 1, jump');
  expect(screen.getByRole('alert').textContent).toContain('jump');
  await wait(500);
  expect(hangar()).toBe('Hangar, robot at 0, 0');

  await run('right');
  expect(screen.queryByRole('alert')).toBeNull();
});

test('has nothing left to ask for when the last gift is fetched', async () => {
  fetchStub.mockImplementation(async () => Response.json([{ name: 'Ada', x: 1, y: 0 }]));
  const { run } = await setup();
  await run('right');
  await wait(100);
  expect(screen.getByText('Gifts fetched: 1')).toBeTruthy();
  expect(screen.queryByText(/^Fetch the gift/)).toBeNull();
  expect(document.querySelectorAll('rect, circle')).toHaveLength(0);

  await run('left');
  await wait(100);
  expect(hangar()).toBe('Hangar, robot at 0, 0');
  expect(screen.getByText('Gifts fetched: 1')).toBeTruthy();
});

test('says so when the data does not load', async () => {
  fetchStub.mockResolvedValue(new Response(null, { status: 500 }));
  await setup();
  expect(screen.getByRole('alert').textContent).toBe('Could not load the data.');
});

test('stops when it goes away', async () => {
  const { run, unmount } = await setup();
  await run('right 5');
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
  expect(fetchStub.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
});
