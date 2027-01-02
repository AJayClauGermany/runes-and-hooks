import { fireEvent, render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import Day13 from './index.svelte';

const fetchStub = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchStub.mockReset().mockImplementation(async () =>
    Response.json([
      { name: 'Kite', weight: 10 },
      { name: 'Anvil', weight: 90 },
      { name: 'Piano stool', weight: 60 },
    ]),
  );
  vi.stubGlobal('fetch', fetchStub);
});

const figure = (term: string) => screen.getByText(term).nextElementSibling?.textContent;
const names = () =>
  screen.queryAllByRole('listitem').map((item) => item.firstElementChild?.textContent);
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });

test('plans the deliveries and shows them one at a time', async () => {
  const user = userEvent.setup();
  render(Day13);
  expect(screen.getByText('Loading…')).toBeTruthy();
  expect(await screen.findByText('Delivery 1 of 2')).toBeTruthy();
  expect(figure('Deliveries')).toBe('2');
  expect(figure('Presents')).toBe('3');
  expect(figure('Average load')).toBe('80.00 kg');
  expect(names()).toEqual(['Anvil', 'Kite']);
  expect(button('Previous').disabled).toBe(true);

  await user.click(button('Next'));
  expect(screen.getByText('Delivery 2 of 2')).toBeTruthy();
  expect(names()).toEqual(['Piano stool']);
  expect(button('Next').disabled).toBe(true);
});

test('plans again, from the first delivery, when the capacity changes', async () => {
  const user = userEvent.setup();
  render(Day13);
  await screen.findByText('Delivery 1 of 2');
  await user.click(button('Next'));

  await fireEvent.input(screen.getByLabelText(/^Sleigh capacity/), { target: { value: 160 } });
  expect(screen.getByText('Sleigh capacity: 160 kg')).toBeTruthy();
  expect(screen.getByText('Delivery 1 of 1')).toBeTruthy();
  expect(names()).toEqual(['Anvil', 'Piano stool', 'Kite']);
});

test('says so when the data does not load', async () => {
  fetchStub.mockResolvedValue(new Response(null, { status: 500 }));
  render(Day13);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
});

test('stops loading when it goes away', () => {
  const { unmount } = render(Day13);
  const signal = fetchStub.mock.calls[0]?.[1]?.signal;
  unmount();
  expect(signal?.aborted).toBe(true);
});
