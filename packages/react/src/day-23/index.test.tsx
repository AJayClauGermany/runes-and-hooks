import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day23 } from '.';

const fetchMock = vi.fn<typeof fetch>();

const elfPost = (hour: number, comments: string[] = []) => ({
  id: `post-${hour}`,
  author: `Elf ${hour}`,
  timestamp: `2023-12-23T0${hour}:15:00`,
  content: `It is ${hour}`,
  likes: hour,
  comments: comments.map((content) => ({
    id: content,
    author: 'Pip',
    timestamp: '',
    content,
    likes: 0,
  })),
});

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockImplementation(async () =>
    Response.json([
      elfPost(7),
      elfPost(1),
      elfPost(2),
      elfPost(3),
      elfPost(4, ['Hm']),
      elfPost(5, ['Yes', 'No']),
      elfPost(6),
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
const posts = () => screen.getAllByRole('article');
const authors = () =>
  posts().map((post) => within(post).getAllByText(/^(Elf|You)/)[0]!.textContent);
const input = () => screen.getByLabelText<HTMLTextAreaElement>('What is new at the workshop?');
const button = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Post' });
const type = (text: string) => fireEvent.change(input(), { target: { value: text } });

async function send(text: string) {
  type(text);
  fireEvent.click(button());
  await wait(0);
}

test('starts with five posts, and lets one more in at a time', async () => {
  render(<Day23 interval={100} />);
  expect(screen.getByRole('status').textContent).toBe('Loading…');
  await wait(0);
  expect(authors()).toEqual(['Elf 5', 'Elf 4', 'Elf 3', 'Elf 2', 'Elf 1']);
  expect(within(posts()[0]!).getByText('05:15')).toBeTruthy();
  expect(within(posts()[0]!).getByText('2 comments')).toBeTruthy();
  expect(within(posts()[1]!).getByText('1 comment')).toBeTruthy();
  expect(posts()[2]!.querySelector('details')).toBeNull();

  await wait(100);
  expect(authors().slice(0, 2)).toEqual(['Elf 6', 'Elf 5']);
  await wait(100);
  expect(authors().slice(0, 2)).toEqual(['Elf 7', 'Elf 6']);
  expect(vi.getTimerCount()).toBe(0);
});

test('likes a post and takes it back', async () => {
  render(<Day23 />);
  await wait(0);
  const like = screen.getByRole('button', { name: 'Like the post by Elf 3' });
  fireEvent.click(like);
  expect(like.textContent).toBe('♥ 4');
  expect(like.getAttribute('aria-pressed')).toBe('true');
  expect(like.className).toContain('preset-filled-primary-500');
  fireEvent.click(like);
  expect(like.textContent).toBe('♥ 3');
  expect(like.getAttribute('aria-pressed')).toBe('false');
});

test('shows a post at once, and keeps it when it is sent', async () => {
  render(<Day23 sendDelay={50} />);
  await wait(0);
  await send(' Hello ');

  const post = posts()[0]!;
  expect(post.textContent).toContain('Sending…');
  expect(post.textContent).toContain('Hello');
  expect(post.className).toContain('opacity-50');
  expect(input().value).toBe('');
  expect(button().disabled).toBe(true);

  await wait(50);
  expect(posts()[0]).toBe(post);
  expect(post.textContent).not.toContain('Sending…');
  expect(post.className).not.toContain('opacity-50');
  expect(authors()).toEqual(['You', 'Elf 5', 'Elf 4', 'Elf 3', 'Elf 2', 'Elf 1']);
  expect(button().disabled).toBe(false);
});

test('sends no blank post, but clears the form', async () => {
  render(<Day23 />);
  await wait(0);
  await send('   ');
  expect(posts()).toHaveLength(5);
  expect(input().value).toBe('');
});

test('forgets what was wrong when the text is given up', async () => {
  render(<Day23 sendDelay={50} />);
  await wait(0);
  await send('x'.repeat(141));
  await wait(50);
  expect(screen.getByRole('alert')).toBeTruthy();
  await send(' ');
  expect(screen.queryByRole('alert')).toBeNull();
});

test('gives the text back when a post is refused', async () => {
  render(<Day23 sendDelay={50} />);
  await wait(0);
  const long = 'x'.repeat(141);
  await send(long);
  expect(authors()[0]).toBe('You');
  expect(input().value).toBe('');

  await wait(50);
  expect(authors()).toEqual(['Elf 5', 'Elf 4', 'Elf 3', 'Elf 2', 'Elf 1']);
  expect(input().value).toBe(long);
  expect(screen.getByRole('alert').textContent).toBe('A post can have 140 characters.');
  expect(button().disabled).toBe(false);

  await send('Shorter');
  expect(screen.queryByRole('alert')).toBeNull();
  // A transition that never ends would hold back those of the next tests.
  await wait(50);
  expect(authors()[0]).toBe('You');
});

test('keeps what is typed while a post is being sent', async () => {
  render(<Day23 sendDelay={50} />);
  await wait(0);
  await send('One');
  type('Two');
  await wait(50);
  expect(input().value).toBe('Two');

  const long = 'x'.repeat(141);
  await send(long);
  type('Three');
  await wait(50);
  expect(input().value).toBe(`${long}\nThree`);
});

test.each([
  ['sent', 'Hello', ['You', 'Elf 7', 'Elf 6', 'Elf 5']],
  ['refused', 'x'.repeat(141), ['Elf 7', 'Elf 6', 'Elf 5', 'Elf 4']],
])('loses and doubles nothing that comes in before a post is %s', async (_, text, after) => {
  render(<Day23 interval={100} sendDelay={250} />);
  await wait(0);
  await send(text);
  await wait(100);
  expect(authors().slice(0, 3)).toEqual(['You', 'Elf 6', 'Elf 5']);
  await wait(100);
  expect(authors().slice(0, 4)).toEqual(['You', 'Elf 7', 'Elf 6', 'Elf 5']);

  await wait(50);
  expect(authors().slice(0, 4)).toEqual(after);
  expect(new Set(authors()).size).toBe(authors().length);
  expect(authors()).toHaveLength(after[0] === 'You' ? 8 : 7);
});

test('says so when the data does not load', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  render(<Day23 />);
  await wait(0);
  expect(screen.getByRole('alert').textContent).toBe('Could not load the data.');
});

test('stops loading, and stops the replay, when it goes away', async () => {
  const { unmount } = render(<Day23 />);
  const signal = fetchMock.mock.calls[0]![1]!.signal!;
  await wait(0);
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(signal.aborted).toBe(true);
  expect(vi.getTimerCount()).toBe(0);
});
