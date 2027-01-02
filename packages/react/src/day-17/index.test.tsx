import { render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { Day17 } from '.';

const figures = () => screen.getAllByRole('definition').map((figure) => figure.textContent);
const percent = () => screen.getByTestId('progress-label').textContent;

async function buy(user: UserEvent, name: string, cost: string) {
  // user-event does not notice that React resets the form, so it is cleared here as well.
  await user.clear(screen.getByLabelText('Gift'));
  await user.type(screen.getByLabelText('Gift'), name);
  await user.clear(screen.getByLabelText('Cost'));
  await user.type(screen.getByLabelText('Cost'), cost);
  await user.click(screen.getByRole('button', { name: 'Add' }));
}

test('adds up what the gifts cost', async () => {
  const user = userEvent.setup();
  render(<Day17 />);
  expect(screen.getByText('No gifts yet.')).toBeTruthy();
  expect(figures()).toEqual(['$0.00', '$100.00']);

  await buy(user, ' Sled ', '30.10');
  expect(screen.getByLabelText<HTMLInputElement>('Gift').value).toBe('');
  expect(screen.getByLabelText<HTMLInputElement>('Cost').value).toBe('');
  await buy(user, 'Ball', '0.20');

  expect(figures()).toEqual(['$30.30', '$69.70']);
  expect(percent()).toBe('30%');
  expect(screen.getAllByRole('listitem').map((gift) => gift.textContent)).toEqual([
    'Sled$30.10✕',
    'Ball$0.20✕',
  ]);
});

test('says by how much the budget is passed, until a gift is removed', async () => {
  const user = userEvent.setup();
  render(<Day17 initialBudget={20} />);
  await buy(user, 'Book', '15');
  await buy(user, 'Drum', '12.50');
  expect(screen.getByRole('alert').textContent).toBe('Over budget by $7.50');
  expect(figures()).toEqual(['$27.50', '-$7.50']);
  expect(percent()).toBe('100%');

  await user.click(screen.getByRole('button', { name: 'Remove Drum' }));
  expect(screen.queryByRole('alert')).toBeNull();
  expect(figures()).toEqual(['$15.00', '$5.00']);
});

test('follows the budget, which can be empty while it is typed', async () => {
  const user = userEvent.setup();
  render(<Day17 />);
  await buy(user, 'Book', '15');
  const budget = screen.getByLabelText<HTMLInputElement>('Budget');

  await user.clear(budget);
  expect(budget.value).toBe('');
  expect(percent()).toBe('100%');
  expect(screen.getByRole('alert').textContent).toBe('Over budget by $15.00');

  await user.type(budget, '60');
  expect(budget.value).toBe('60');
  expect(figures()).toEqual(['$15.00', '$45.00']);
  expect(percent()).toBe('25%');

  await user.clear(budget);
  await user.type(budget, '-5');
  expect(figures()).toEqual(['$15.00', '-$15.00']);
});

test('ignores a blank name and a cost of nothing, and clears the form of a blank name', async () => {
  const user = userEvent.setup();
  render(<Day17 />);
  await buy(user, '   ', '5');
  expect(screen.getByLabelText<HTMLInputElement>('Gift').value).toBe('');
  expect(screen.getByLabelText<HTMLInputElement>('Cost').value).toBe('');
  await buy(user, 'Air', '0');
  expect(screen.getByText('No gifts yet.')).toBeTruthy();
});
