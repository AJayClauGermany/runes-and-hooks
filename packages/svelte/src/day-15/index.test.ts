import { fireEvent, render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import Day15 from './index.svelte';

const createObjectURL = vi.fn();
const revokeObjectURL = vi.fn();

beforeEach(() => {
  // jsdom has none of these.
  let made = 0;
  createObjectURL.mockReset().mockImplementation(() => `blob:${++made}`);
  revokeObjectURL.mockReset();
  Object.assign(URL, { createObjectURL, revokeObjectURL });
  vi.stubGlobal(
    'DataTransfer',
    class {
      files = [];
    },
  );
});

const globe = (name: string) => screen.getByRole('img', { name }).firstElementChild as HTMLElement;

/** user-event's `upload` leaves a list of files that `bind:files` cannot write to. */
function upload(name: string) {
  const input = screen.getByLabelText('Your own background');
  const files = [new File(['?'], name, { type: 'image/png' })];
  Object.defineProperty(input, 'files', { value: files, writable: true, configurable: true });
  return fireEvent.change(input);
}

test('makes a globe of what is chosen', async () => {
  const user = userEvent.setup();
  render(Day15);
  expect(globe('Snow globe with a tree').textContent).toContain('🎄');
  expect(globe('Snow globe with a tree').style.backgroundColor).toBe('rgb(30, 58, 95)');

  await user.selectOptions(screen.getByLabelText('Scene'), 'Snowman');
  await user.selectOptions(screen.getByLabelText('Sky'), 'Dusk');
  expect(globe('Snow globe with a snowman').textContent).toContain('⛄');
  expect(globe('Snow globe with a snowman').style.backgroundColor).toBe('rgb(91, 58, 107)');
});

test('writes on the base', async () => {
  const user = userEvent.setup();
  render(Day15);
  await user.type(screen.getByLabelText('Inscription'), ', Ada');
  await fireEvent.input(screen.getByLabelText('Base'), { target: { value: '#00ff00' } });
  expect(screen.getByText('Merry Christmas, Ada').style.backgroundColor).toBe('rgb(0, 255, 0)');
});

test('lets it snow', async () => {
  render(Day15);
  const snow = () => document.querySelector('[aria-hidden=true]')?.childElementCount;
  expect(snow()).toBe(60);
  await fireEvent.input(screen.getByLabelText('Snowflakes: 60'), { target: { value: 10 } });
  expect(snow()).toBe(10);
});

test('takes a background, and frees it when it is replaced or goes away', async () => {
  const { unmount } = render(Day15);
  const image = () => globe('Snow globe with a tree').style.backgroundImage;

  await upload('one.png');
  expect(image()).toBe('url("blob:1")');
  await upload('two.png');
  expect(image()).toBe('url("blob:2")');
  expect(revokeObjectURL.mock.calls).toEqual([['blob:1']]);

  unmount();
  expect(revokeObjectURL.mock.calls).toEqual([['blob:1'], ['blob:2']]);
});

test('removes the background', async () => {
  const user = userEvent.setup();
  render(Day15);
  expect(screen.queryByRole('button', { name: 'Remove background' })).toBeNull();
  await upload('one.png');

  await user.click(screen.getByRole('button', { name: 'Remove background' }));
  expect(globe('Snow globe with a tree').style.backgroundImage).toBe('');
  expect(revokeObjectURL).toHaveBeenCalledWith('blob:1');
  expect(screen.getByLabelText<HTMLInputElement>('Your own background').files).toHaveLength(0);
  expect(screen.queryByRole('button', { name: 'Remove background' })).toBeNull();
});
