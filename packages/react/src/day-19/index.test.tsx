import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { Day19 } from '.';

const string = () => screen.getByRole('img', { name: 'String of lights' });
const lights = () => [...string().querySelectorAll('span')];
const slide = (name: RegExp, value: number) =>
  fireEvent.change(screen.getByRole('slider', { name }), { target: { value } });

test('hangs as many lights as asked, in the chosen colours', async () => {
  const user = userEvent.setup();
  render(<Day19 />);
  expect(screen.getByText('Lights: 20')).toBeTruthy();
  expect(lights()).toHaveLength(20);

  slide(/Lights/, 7);
  expect(lights()).toHaveLength(7);

  await user.selectOptions(screen.getByLabelText('Colours'), 'Candy cane');
  const [red, white, redAgain] = lights().map(({ style }) => style.backgroundColor);
  expect(red).not.toBe(white);
  expect(redAgain).toBe(red);
});

test('glows in every pattern but steady, as fast as the cycle', async () => {
  const user = userEvent.setup();
  render(<Day19 />);
  expect(lights()[1]!.className).not.toContain('animate-glow');

  await user.selectOptions(screen.getByLabelText('Pattern'), 'chase');
  slide(/Lights/, 10);
  slide(/Cycle/, 4);
  expect(screen.getByText('Cycle: 4 s')).toBeTruthy();
  const second = lights()[1]!;
  expect(second.className).toContain('animate-glow');
  expect(second.style.animationDuration).toBe('4s');
  expect(second.style.animationDelay).toBe('-0.4s');
});

test('starts all the lights together when there are more of them', () => {
  render(<Day19 />);
  const before = lights();
  slide(/Lights/, 21);
  expect(lights().some((light) => before.includes(light))).toBe(false);
});

test('turns off and on', async () => {
  const user = userEvent.setup();
  render(<Day19 />);
  await user.selectOptions(screen.getByLabelText('Pattern'), 'blink');
  await user.click(screen.getByRole('button', { name: 'Turn off' }));
  const [light] = lights();
  expect(light!.style.opacity).toBe('0.2');
  expect(light!.style.boxShadow).toBe('');
  expect(light!.className).not.toContain('animate-glow');

  await user.click(screen.getByRole('button', { name: 'Turn on' }));
  expect(light!.style.opacity).toBe('');
  expect(light!.style.boxShadow).toContain('0 0 1rem');
});

test('dims them all at once', () => {
  render(<Day19 />);
  slide(/Brightness/, 40);
  expect(screen.getByText('Brightness: 40%')).toBeTruthy();
  expect((string().firstElementChild as HTMLElement).style.opacity).toBe('0.4');
});
