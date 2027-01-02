import { fireEvent, render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import Day19 from './index.svelte';

const lights = () => [...document.querySelectorAll<HTMLElement>('[role=img] span')];
const move = (slider: RegExp, value: number) =>
  fireEvent.input(screen.getByLabelText(slider), { target: { value } });
const glows = (light: HTMLElement | undefined) => light?.classList.contains('animate-glow');

test('hangs as many lights as asked, in the chosen colours', async () => {
  const user = userEvent.setup();
  render(Day19);
  expect(lights()).toHaveLength(20);
  await move(/^Lights/, 8);
  await user.selectOptions(screen.getByLabelText('Colours'), 'Candy cane');
  expect(screen.getByText('Lights: 8')).toBeTruthy();
  expect(lights()).toHaveLength(8);
  expect(lights()[1]?.style.backgroundColor).toBe('rgb(248, 250, 252)');
  expect(lights()[2]?.style.backgroundColor).toBe('rgb(239, 68, 68)');
});

test('animates every pattern but the steady one', async () => {
  const user = userEvent.setup();
  render(Day19);
  await move(/^Lights/, 10);
  expect(glows(lights()[5])).toBe(false);

  await user.selectOptions(screen.getByLabelText('Pattern'), 'chase');
  await move(/^Cycle/, 4);
  expect(glows(lights()[5])).toBe(true);
  expect(lights()[5]?.style.animationDuration).toBe('4s');
  expect(lights()[5]?.style.animationDelay).toBe('-2s');
});

test('starts all the lights together when there are more of them', async () => {
  render(Day19);
  const before = lights();
  await move(/^Lights/, 21);
  expect(lights()).toHaveLength(21);
  expect(lights().some((light) => before.includes(light))).toBe(false);
});

test('dims, and turns off and on', async () => {
  const user = userEvent.setup();
  render(Day19);
  await user.selectOptions(screen.getByLabelText('Pattern'), 'blink');
  await move(/^Brightness/, 40);
  expect(lights()[0]?.parentElement?.style.opacity).toBe('0.4');
  expect(lights()[0]?.style.boxShadow).not.toBe('');

  await user.click(screen.getByRole('button', { name: 'Turn off' }));
  expect(glows(lights()[0])).toBe(false);
  expect(lights()[0]?.style.opacity).toBe('0.2');
  expect(lights()[0]?.style.boxShadow).toBe('');

  await user.click(screen.getByRole('button', { name: 'Turn on' }));
  expect(glows(lights()[0])).toBe(true);
  expect(lights()[0]?.style.opacity).toBe('');
});
