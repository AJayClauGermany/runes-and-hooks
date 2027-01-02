import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { Day15 } from '.';

// jsdom has no object URLs.
let pictures: string[];

beforeEach(() => {
  pictures = [];
  let made = 0;
  Object.assign(URL, {
    createObjectURL: () => {
      const url = `blob:picture-${++made}`;
      pictures.push(url);
      return url;
    },
    revokeObjectURL: (url: string) => (pictures = pictures.filter((other) => other !== url)),
  });
});

const globe = () => screen.getByRole('img', { name: /^Snow globe/ });
const glass = () => globe().firstElementChild as HTMLElement;
const picture = (name: string) => new File(['picture'], name, { type: 'image/png' });

test('builds the globe that is asked for', async () => {
  const user = userEvent.setup();
  render(<Day15 />);
  expect(screen.getByRole('img', { name: 'Snow globe with a tree' }).textContent).toBe(
    '🎄Merry Christmas',
  );
  expect(globe().querySelectorAll('.animate-snowfall')).toHaveLength(60);

  await user.selectOptions(screen.getByLabelText('Scene'), 'Snowman');
  await user.selectOptions(screen.getByLabelText('Sky'), 'Morning');
  await user.clear(screen.getByLabelText('Inscription'));
  await user.type(screen.getByLabelText('Inscription'), 'To Ada');
  fireEvent.change(screen.getByLabelText('Base'), { target: { value: '#0000ff' } });
  fireEvent.change(screen.getByLabelText(/Snowflakes/), { target: { value: '5' } });

  expect(screen.getByRole('img', { name: 'Snow globe with a snowman' })).toBeTruthy();
  expect(globe().querySelectorAll('.animate-snowfall')).toHaveLength(5);
  expect(glass().style.backgroundColor).toBe('rgb(127, 178, 217)');
  expect(screen.getByText('To Ada').style.backgroundColor).toBe('rgb(0, 0, 255)');
});

test('takes a picture as its background, and gives it back', async () => {
  const user = userEvent.setup();
  render(<Day15 />);
  const input = screen.getByLabelText<HTMLInputElement>('Your own background');
  expect(screen.queryByRole('button', { name: 'Remove background' })).toBeNull();

  await user.upload(input, picture('one.png'));
  expect(glass().style.backgroundImage).toContain('blob:picture-1');
  await user.upload(input, picture('two.png'));
  expect(glass().style.backgroundImage).toContain('blob:picture-2');
  expect(pictures).toEqual(['blob:picture-2']);

  await user.click(screen.getByRole('button', { name: 'Remove background' }));
  expect(glass().style.backgroundImage).toBe('');
  expect(input.files).toHaveLength(0);
  expect(pictures).toEqual([]);
});

test('frees the picture when it goes away', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<Day15 />);
  await user.upload(screen.getByLabelText('Your own background'), picture('one.png'));
  expect(pictures).toHaveLength(1);
  unmount();
  expect(pictures).toEqual([]);
});
