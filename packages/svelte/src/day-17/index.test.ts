import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import Day17 from './index.svelte';

const setup = (props = {}) => {
  const user = userEvent.setup();
  render(Day17, props);
  const buy = async (gift: string, cost: string) => {
    await user.type(screen.getByLabelText('Gift'), gift);
    await user.type(screen.getByLabelText('Cost'), `${cost}{Enter}`);
  };
  return { user, buy };
};

const figure = (term: string) => screen.getByText(term).nextElementSibling;
const percent = () => screen.getByTestId('progress-label').textContent;

test('adds up what is spent, to the cent', async () => {
  const { buy } = setup({ initialBudget: 50 });
  expect(screen.getByText('No gifts yet.')).toBeTruthy();
  expect(percent()).toBe('0%');

  await buy('Kite', '0.1');
  await buy(' Book ', '19.9');
  expect(screen.queryByText('No gifts yet.')).toBeNull();
  expect(screen.getByText('Book')).toBeTruthy();
  expect(figure('Spent')?.textContent).toBe('$20.00');
  expect(figure('Left')?.textContent).toBe('$30.00');
  expect(percent()).toBe('40%');
  expect(screen.getByLabelText<HTMLInputElement>('Gift').value).toBe('');
  expect(screen.getByLabelText<HTMLInputElement>('Cost').value).toBe('');
});

test('warns when it is over budget, until the budget grows or a gift goes', async () => {
  const { user, buy } = setup();
  await buy('Kite', '30');
  await buy('Piano', '100.5');
  expect(screen.getByRole('alert').textContent).toBe('Over budget by $30.50');
  expect(figure('Left')?.textContent).toBe('-$30.50');
  expect(figure('Left')?.classList.contains('text-error-500')).toBe(true);
  expect(percent()).toBe('100%');

  const budget = screen.getByLabelText('Budget');
  await user.clear(budget);
  await user.type(budget, '200');
  expect(screen.queryByRole('alert')).toBeNull();

  await user.click(screen.getByRole('button', { name: 'Remove Piano' }));
  expect(screen.queryByText('Piano')).toBeNull();
  expect(figure('Left')?.textContent).toBe('$170.00');
});

test('follows the budget, which can be empty while it is typed', async () => {
  const { user, buy } = setup();
  const budget = screen.getByLabelText<HTMLInputElement>('Budget');
  await user.clear(budget);
  expect(budget.value).toBe('');
  expect(percent()).toBe('0%');

  await buy('Kite', '15');
  expect(budget.value).toBe('');
  expect(percent()).toBe('100%');
  expect(screen.getByRole('alert').textContent).toBe('Over budget by $15.00');

  await user.type(budget, '60');
  expect(budget.value).toBe('60');
  expect(figure('Left')?.textContent).toBe('$45.00');
  expect(percent()).toBe('25%');

  await user.clear(budget);
  await user.type(budget, '-5');
  expect(figure('Left')?.textContent).toBe('-$15.00');
});

test('ignores a blank name and a cost of nothing, and clears the form of a blank name', async () => {
  const { buy } = setup();
  await buy('   ', '5');
  expect(screen.getByText('No gifts yet.')).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>('Gift').value).toBe('');
  expect(screen.getByLabelText<HTMLInputElement>('Cost').value).toBe('');
  await buy('Air', '0');
  expect(screen.getByText('No gifts yet.')).toBeTruthy();
});
