import * as day13 from '@repo/exercises/day-13';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day13 } from '.';

vi.mock('@repo/exercises/day-13', { spy: true });

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockImplementation(async () =>
    Response.json([
      { name: 'Ada', weight: 15 },
      { name: 'Bo', weight: 10 },
      { name: 'Cy', weight: 5 },
      { name: 'Dee', weight: 60 },
    ]),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const slideTo = (value: number) =>
  fireEvent.change(screen.getByRole('slider'), { target: { value } });
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
const figures = () => screen.getAllByRole('definition').map((figure) => figure.textContent);
const presents = () => screen.getAllByRole('listitem').map((present) => present.textContent);

test('plans every delivery, and plans again for another capacity', async () => {
  render(<Day13 />);
  expect(screen.getByRole('status').textContent).toBe('Loading…');
  expect(await screen.findByText('Sleigh capacity: 100 kg')).toBeTruthy();
  expect(figures()).toEqual(['1', '4', '90.00 kg']);
  expect(screen.getByText('Delivery 1 of 1')).toBeTruthy();
  expect(presents()).toEqual(['Dee60.00 kg', 'Ada15.00 kg', 'Bo10.00 kg', 'Cy5.00 kg']);

  slideTo(70);
  expect(screen.getByText('Sleigh capacity: 70 kg')).toBeTruthy();
  expect(figures()).toEqual(['2', '4', '45.00 kg']);
});

test('shows one delivery at a time, and the first again for another capacity', async () => {
  const user = userEvent.setup();
  render(<Day13 />);
  await screen.findByRole('slider');
  slideTo(60);
  expect(button('Previous').disabled).toBe(true);

  await user.click(button('Next'));
  expect(screen.getByText('Delivery 2 of 2')).toBeTruthy();
  expect(presents()).toEqual(['Ada15.00 kg', 'Bo10.00 kg', 'Cy5.00 kg']);
  expect(button('Next').disabled).toBe(true);

  await user.click(button('Previous'));
  expect(screen.getByText('Delivery 1 of 2')).toBeTruthy();

  await user.click(button('Next'));
  slideTo(70);
  expect(screen.getByText('Delivery 1 of 2')).toBeTruthy();
});

test('plans only once for each capacity, and not for a step to another delivery', async () => {
  const user = userEvent.setup();
  render(<Day13 />);
  await screen.findByRole('slider');
  expect(day13.planDeliveries).toHaveBeenCalledTimes(1);

  slideTo(60);
  expect(vi.mocked(day13.planDeliveries).mock.calls.map(([, capacity]) => capacity)).toEqual([
    100, 60,
  ]);
  await user.click(button('Next'));
  expect(day13.planDeliveries).toHaveBeenCalledTimes(2);
});

test('says so when the data does not load', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  render(<Day13 />);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
});

test('stops loading when it goes away', () => {
  const { unmount } = render(<Day13 />);
  const signal = fetchMock.mock.calls[0]![1]!.signal!;
  unmount();
  expect(signal.aborted).toBe(true);
});
