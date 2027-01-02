import { fireEvent, render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import Day12 from './index.svelte';

const decorations = () => screen.queryAllByRole('button', { name: /^Decoration/ });
const place = (decoration: HTMLElement | undefined) => [
  decoration?.style.left,
  decoration?.style.top,
];

test('writes the message in the chosen font, size and colour', async () => {
  const user = userEvent.setup();
  render(Day12);
  const message = screen.getByLabelText('Message');
  await user.clear(message);
  await user.type(message, 'Noel');
  await user.selectOptions(screen.getByLabelText('Font'), 'Sans');
  await fireEvent.input(screen.getByLabelText('Size'), { target: { value: 48 } });
  await fireEvent.input(screen.getByLabelText('Colour'), { target: { value: '#00ff00' } });

  const { style } = screen.getByText('Noel');
  expect(style.fontFamily).toBe('system-ui, sans-serif');
  expect(style.fontSize).toBe('48px');
  expect(style.color).toBe('rgb(0, 255, 0)');
});

test('adds decorations in the middle, and clears them', async () => {
  const user = userEvent.setup();
  render(Day12);
  const clear = screen.getByRole<HTMLButtonElement>('button', { name: 'Clear the card' });
  expect(clear.disabled).toBe(true);

  await user.click(screen.getByRole('button', { name: 'Add decoration 3' }));
  await user.click(screen.getByRole('button', { name: 'Add decoration 3' }));
  expect(decorations().map(place)).toEqual([
    ['50%', '50%'],
    ['50%', '50%'],
  ]);

  await user.click(clear);
  expect(decorations()).toEqual([]);
});

test('moves a decoration with the arrow keys, and deletes it', async () => {
  const user = userEvent.setup();
  render(Day12);
  await user.click(screen.getByRole('button', { name: 'Add decoration 1' }));
  await user.click(screen.getByRole('button', { name: 'Add decoration 2' }));
  decorations()[0]?.focus();

  await user.keyboard('{ArrowLeft}{ArrowDown}{ArrowDown}');
  expect(decorations().map(place)).toEqual([
    ['48%', '54%'],
    ['50%', '50%'],
  ]);

  await user.keyboard('{Delete}');
  expect(decorations().map(place)).toEqual([['50%', '50%']]);
});

test('drags a decoration with the pointer, but not off the card', async () => {
  // jsdom has no layout and no pointer capture.
  const captured = new Set<number>();
  HTMLElement.prototype.setPointerCapture = (id) => void captured.add(id);
  HTMLElement.prototype.hasPointerCapture = (id) => captured.has(id);
  const user = userEvent.setup();
  render(Day12);
  vi.spyOn(
    screen.getByRole('group', { name: 'Christmas card' }),
    'getBoundingClientRect',
  ).mockReturnValue(new DOMRect(100, 100, 300, 200));
  await user.click(screen.getByRole('button', { name: 'Add decoration 1' }));
  const decoration = decorations()[0]!;

  await user.pointer({ target: decoration, coords: { x: 130, y: 150 } });
  expect(place(decoration)).toEqual(['50%', '50%']);

  await user.pointer([
    { keys: '[MouseLeft>]', target: decoration },
    { target: decoration, coords: { x: 130, y: 150 } },
  ]);
  expect(place(decoration)).toEqual(['10%', '25%']);

  await user.pointer({ target: decoration, coords: { x: 900, y: 150 } });
  expect(place(decoration)).toEqual(['100%', '25%']);
});

test('keeps its own keys from the page, and no others', async () => {
  const user = userEvent.setup();
  render(Day12);
  await user.click(screen.getByRole('button', { name: 'Add decoration 1' }));
  const decoration = screen.getByRole('button', { name: 'Decoration 1' });
  // `fireEvent` answers false when the browser is told to do nothing.
  expect(await fireEvent.keyDown(decoration, { key: 'Tab' })).toBe(true);
  expect(await fireEvent.keyDown(decoration, { key: 'ArrowDown' })).toBe(false);
  expect(await fireEvent.keyDown(decoration, { key: 'Backspace' })).toBe(false);
});
