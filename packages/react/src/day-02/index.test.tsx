import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { Day02 } from '.';

afterEach(() => {
  vi.restoreAllMocks();
});

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
const settlesOn = (count: string) =>
  waitFor(() => expect(screen.getByRole('status').textContent).toBe(count));

test('counts the cookies that are eaten, removed and reset', async () => {
  const user = userEvent.setup();
  render(<Day02 />);
  expect(button('Remove').disabled).toBe(true);
  expect(button('Reset').disabled).toBe(true);

  for (let i = 0; i < 3; i++) await user.click(button('Eat a cookie'));
  await settlesOn('3');
  expect(screen.getAllByText('🍪')).toHaveLength(3);

  await user.click(button('Remove'));
  await settlesOn('2');

  await user.click(button('Reset'));
  await settlesOn('0');
  expect(screen.queryByText('🍪')).toBeNull();
  expect(button('Reset').disabled).toBe(true);
});

test('shows a new mood in a new element, so that it pops in', async () => {
  const user = userEvent.setup();
  render(<Day02 />);
  const hungry = screen.getByRole('img', { name: 'Santa is hungry' });

  await user.click(button('Eat a cookie'));
  const content = screen.getByRole('img', { name: 'Santa is content' });
  expect(content).not.toBe(hungry);

  await user.click(button('Eat a cookie'));
  expect(screen.getByRole('img', { name: 'Santa is content' })).toBe(content);
});

test('shows at most 20 cookies', async () => {
  const user = userEvent.setup();
  render(<Day02 />);
  for (let i = 0; i < 22; i++) await user.click(button('Eat a cookie'));
  expect(screen.getAllByText('🍪')).toHaveLength(20);
  await settlesOn('22');
});

test('stops counting when it goes away', async () => {
  const cancel = vi.spyOn(window, 'cancelAnimationFrame');
  const user = userEvent.setup();
  const { unmount } = render(<Day02 />);
  await user.click(button('Eat a cookie'));
  const before = cancel.mock.calls.length;
  unmount();
  expect(cancel.mock.calls.length).toBe(before + 1);
});
