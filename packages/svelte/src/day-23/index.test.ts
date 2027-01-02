import type { ElfPost } from '@repo/exercises/day-23';
import { render, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { tick } from 'svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Day23 from './index.svelte';

const post = (minute: number): ElfPost => ({
  id: `p${minute}`,
  author: `Elf ${minute}`,
  timestamp: `2023-12-23T10:0${minute}:00`,
  content: `News ${minute}`,
  likes: minute,
  comments: [],
});

const comment = { id: 'c1', author: 'Pip', timestamp: '', content: 'Hooray', likes: 0 };
const fetchStub = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.useFakeTimers();
  const posts = [8, 3, 1, 2, 7, 5, 4, 6].map(post);
  posts[5]!.comments = [comment];
  posts[6]!.comments = [comment, { ...comment, id: 'c2' }];
  fetchStub.mockReset().mockImplementation(async () => Response.json(posts));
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
  const { unmount } = render(Day23, { interval: 1000, sendDelay: 300 });
  await wait(0);
  const send = async (text: string) => {
    await user.type(input(), text);
    await user.click(postButton());
  };
  return { user, send, unmount };
};

const input = () => screen.getByLabelText<HTMLTextAreaElement>('What is new at the workshop?');
const postButton = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Post' });
const articles = () => screen.getAllByRole('article');
const authors = () => articles().map((article) => article.querySelector('strong')?.textContent);

test('lets the later posts in one by one, newest first', async () => {
  await setup();
  expect(authors()).toEqual(['Elf 5', 'Elf 4', 'Elf 3', 'Elf 2', 'Elf 1']);
  expect(within(articles()[0]!).getByText('10:05')).toBeTruthy();

  await wait(1000);
  expect(authors().slice(0, 2)).toEqual(['Elf 6', 'Elf 5']);
  await wait(5000);
  expect(authors()).toHaveLength(8);
  expect(vi.getTimerCount()).toBe(0);
});

test('likes and unlikes', async () => {
  const { user } = await setup();
  const like = screen.getByRole('button', { name: 'Like the post by Elf 5' });
  await user.click(like);
  expect(like.textContent?.trim()).toBe('♥ 6');
  expect(like.getAttribute('aria-pressed')).toBe('true');
  expect(like.classList.contains('preset-filled-primary-500')).toBe(true);
  await user.click(like);
  expect(like.textContent?.trim()).toBe('♥ 5');
  expect(like.getAttribute('aria-pressed')).toBe('false');
});

test('counts the comments', async () => {
  await setup();
  expect(articles()[0]?.querySelector('summary')?.textContent?.trim()).toMatch(/^1\s+comment$/);
  expect(articles()[1]?.querySelector('summary')?.textContent?.trim()).toMatch(/^2\s+comments$/);
  expect(articles()[2]?.querySelector('details')).toBeNull();
});

test('shows a post while it is being sent', async () => {
  const { send } = await setup();
  await send('The sleigh is red');
  const sent = articles()[0]!;
  expect(within(sent).getByText('The sleigh is red')).toBeTruthy();
  expect(within(sent).getByText('Sending…')).toBeTruthy();
  expect(sent.classList.contains('opacity-50')).toBe(true);
  expect(input().value).toBe('');
  expect(postButton().disabled).toBe(true);

  await wait(300);
  // The same element: it does not rise in a second time.
  expect(articles()[0]).toBe(sent);
  expect(within(sent).queryByText('Sending…')).toBeNull();
  expect(sent.classList.contains('opacity-50')).toBe(false);
  expect(postButton().disabled).toBe(false);
});

test('ignores a blank post, and clears the form', async () => {
  const { send } = await setup();
  await send('  ');
  expect(authors()).toHaveLength(5);
  expect(input().value).toBe('');
});

test('forgets what was wrong when the text is given up', async () => {
  const { user, send } = await setup();
  await send('x'.repeat(141));
  await wait(300);
  expect(screen.getByRole('alert')).toBeTruthy();
  await user.clear(input());
  await send(' ');
  expect(screen.queryByRole('alert')).toBeNull();
});

test('gives the text back when a post is refused', async () => {
  const { user, send } = await setup();
  const long = 'x'.repeat(141);
  await send(long);
  expect(authors()).toHaveLength(6);

  await wait(300);
  expect(authors()).toEqual(['Elf 5', 'Elf 4', 'Elf 3', 'Elf 2', 'Elf 1']);
  expect(input().value).toBe(long);
  expect(screen.getByRole('alert').textContent).toBe('A post can have 140 characters.');

  await user.clear(input());
  await send('Shorter');
  expect(screen.queryByRole('alert')).toBeNull();
});

test('keeps what was typed while a post that is refused was being sent', async () => {
  const { user, send } = await setup();
  await send('x'.repeat(141));
  await user.type(input(), 'Next');
  await wait(300);
  expect(input().value).toBe(`${'x'.repeat(141)}\nNext`);
});

test('loses and doubles nothing when the replay lets in a post meanwhile', async () => {
  const { send } = await setup();
  await wait(900);
  await send('The sleigh is red');
  await wait(150);
  expect(authors().slice(0, 3)).toEqual(['Elf 6', 'You', 'Elf 5']);
  expect(screen.getByText('Sending…')).toBeTruthy();

  await wait(200);
  expect(screen.queryByText('Sending…')).toBeNull();
  expect(authors()).toEqual(['Elf 6', 'You', 'Elf 5', 'Elf 4', 'Elf 3', 'Elf 2', 'Elf 1']);
});

test('takes back only the refused post when the replay lets in another meanwhile', async () => {
  const { send } = await setup();
  await wait(900);
  await send('x'.repeat(141));
  await wait(350);
  expect(authors()).toEqual(['Elf 6', 'Elf 5', 'Elf 4', 'Elf 3', 'Elf 2', 'Elf 1']);
});

test('says so when the data does not load', async () => {
  fetchStub.mockResolvedValue(new Response(null, { status: 500 }));
  await setup();
  expect(screen.getByRole('alert').textContent).toBe('Could not load the data.');
});

test('stops loading, and stops the replay, when it goes away', async () => {
  const { unmount } = await setup();
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(fetchStub.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  expect(vi.getTimerCount()).toBe(0);
});
