import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { Day22 } from '.';

afterEach(() => {
  vi.restoreAllMocks();
});

const arms = () => [...screen.getByRole('img').querySelectorAll('path')];
const button = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Download SVG' });

test('draws one arm six times around', () => {
  render(<Day22 />);
  expect(screen.getByRole('img', { name: 'Snowflake for Svelte Bot' })).toBeTruthy();
  expect(arms().map((arm) => arm.getAttribute('transform'))).toEqual(
    [0, 60, 120, 180, 240, 300].map((rotation) => `rotate(${rotation})`),
  );
  expect(new Set(arms().map((arm) => arm.getAttribute('d'))).size).toBe(1);
  expect(arms()[0]!.getAttribute('stroke')).toMatch(/^hsl\(\d+ 70% 60%\)$/);
});

test('follows the name while it is typed', async () => {
  const user = userEvent.setup();
  render(<Day22 initialName="Ada" />);
  const before = arms()[0]!.getAttribute('d');
  const input = screen.getByLabelText('Name');
  expect(button().disabled).toBe(false);

  await user.type(input, 'm');
  expect(screen.getByRole('img', { name: 'Snowflake for Adam' })).toBeTruthy();
  expect(arms()[0]!.getAttribute('d')).not.toBe(before);

  await user.type(input, '{Backspace}');
  expect(arms()[0]!.getAttribute('d')).toBe(before);
});

test('asks for a name when there is none', async () => {
  const user = userEvent.setup();
  render(<Day22 initialName="A" />);
  await user.type(screen.getByLabelText('Name'), '{Backspace} ');
  expect(screen.getByText('Type a name.')).toBeTruthy();
  expect(screen.queryByRole('img')).toBeNull();
  expect(button().disabled).toBe(true);
});

test('saves the flake that is showing as a file', async () => {
  const user = userEvent.setup();
  let file: Blob | undefined;
  // jsdom has no object URLs, and cannot follow a link.
  Object.assign(URL, {
    createObjectURL: (blob: Blob) => {
      file = blob;
      return 'blob:flake';
    },
    revokeObjectURL: () => {},
  });
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

  render(<Day22 initialName="Ada L" />);
  await user.click(button());
  expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe('snowflake-ada-l.svg');
  expect(file!.type).toBe('image/svg+xml');
  expect(file!.size).toBeGreaterThan(100);
});
