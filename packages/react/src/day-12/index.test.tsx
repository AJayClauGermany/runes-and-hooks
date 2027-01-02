import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { Day12 } from '.';

// jsdom has no pointer capture, and no layout: here the card is 200 by 100.
let captured: number | undefined;

beforeEach(() => {
  captured = undefined;
  Object.assign(HTMLElement.prototype, {
    setPointerCapture: (id: number) => (captured = id),
    hasPointerCapture: (id: number) => captured === id,
    getBoundingClientRect: () => new DOMRect(0, 0, 200, 100),
  });
});

const card = () => screen.getByRole('group', { name: 'Christmas card' });
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
const places = () =>
  screen
    .queryAllByRole('button', { name: /^Decoration/ })
    .map(({ style }) => [style.left, style.top]);

test('shows the message in the chosen font, size and colour', async () => {
  const user = userEvent.setup();
  render(<Day12 />);
  const message = screen.getByLabelText('Message');
  await user.clear(message);
  await user.type(message, 'Ho ho ho');
  await user.selectOptions(screen.getByLabelText('Font'), 'Sans');
  fireEvent.change(screen.getByLabelText('Size'), { target: { value: '48' } });
  fireEvent.change(screen.getByLabelText('Colour'), { target: { value: '#00ff00' } });

  const { style } = screen.getByText('Ho ho ho');
  expect(style.fontFamily).toBe('system-ui, sans-serif');
  expect(style.fontSize).toBe('48px');
  expect(style.color).toBe('rgb(0, 255, 0)');
});

test('adds decorations in the middle, and clears them', async () => {
  const user = userEvent.setup();
  render(<Day12 />);
  expect(button('Clear the card').disabled).toBe(true);
  await user.click(button('Add decoration 3'));
  await user.click(button('Add decoration 3'));
  expect(places()).toEqual([
    ['50%', '50%'],
    ['50%', '50%'],
  ]);
  expect(card().querySelectorAll('img')[0]!.getAttribute('src')).toMatch(/\/3\.png$/);

  await user.click(button('Clear the card'));
  expect(places()).toEqual([]);
});

test('a decoration follows the pointer that holds it, and stays on the card', async () => {
  const user = userEvent.setup();
  render(<Day12 />);
  await user.click(button('Add decoration 1'));
  await user.pointer({ target: button('Decoration 1'), coords: { x: 10, y: 10 } });
  expect(places()).toEqual([['50%', '50%']]);

  await user.pointer([{ keys: '[MouseLeft>]' }, { coords: { x: 20, y: 20 } }]);
  expect(places()).toEqual([['10%', '20%']]);

  await user.pointer({ coords: { x: 500, y: -5 } });
  expect(places()).toEqual([['100%', '0%']]);
});

test('a decoration moves and goes by keyboard', async () => {
  const user = userEvent.setup();
  render(<Day12 />);
  await user.click(button('Add decoration 1'));
  await user.click(button('Add decoration 2'));

  button('Decoration 2').focus();
  await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowDown}');
  expect(places()).toEqual([
    ['50%', '50%'],
    ['46%', '52%'],
  ]);

  button('Decoration 1').focus();
  await user.keyboard('{Delete}');
  expect(places()).toEqual([['46%', '52%']]);

  button('Decoration 1').focus();
  await user.keyboard('{Backspace}');
  expect(places()).toEqual([]);
});

test('keeps its own keys from the page, and no others', async () => {
  const user = userEvent.setup();
  render(<Day12 />);
  await user.click(screen.getByRole('button', { name: 'Add decoration 1' }));
  const decoration = screen.getByRole('button', { name: 'Decoration 1' });
  // `fireEvent` answers false when the browser is told to do nothing.
  expect(fireEvent.keyDown(decoration, { key: 'Tab' })).toBe(true);
  expect(fireEvent.keyDown(decoration, { key: 'ArrowDown' })).toBe(false);
  expect(fireEvent.keyDown(decoration, { key: 'Backspace' })).toBe(false);
});
