import type { Destination } from '@repo/exercises/day-24';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Day24 from './index.svelte';

// Leaflet needs a layout, which jsdom does not have.
const { leaflet, map, route, santa } = vi.hoisted(() => {
  const map = { setView: vi.fn(), panInside: vi.fn(), remove: vi.fn() };
  const route = { addTo: vi.fn(), setLatLngs: vi.fn() };
  const santa = { addTo: vi.fn(), setLatLng: vi.fn() };
  const leaflet = {
    map: vi.fn(() => map),
    tileLayer: vi.fn(() => ({ addTo: vi.fn() })),
    polyline: vi.fn(() => route),
    divIcon: vi.fn(),
    marker: vi.fn(() => santa),
  };
  map.setView.mockReturnValue(map);
  route.addTo.mockReturnValue(route);
  santa.addTo.mockReturnValue(santa);
  return { leaflet, map, route, santa };
});
vi.mock('leaflet', () => ({ default: leaflet }));

const minute = 60_000;
const takeoff = Date.UTC(2023, 11, 24, 10);

const stop = (city: string, arrival: number, departure: number | null, lng: number) =>
  ({
    id: city,
    city,
    region: 'Testland',
    arrival: takeoff + arrival * minute,
    departure: departure === null ? null : takeoff + departure * minute,
    population: 1,
    presentsDelivered: arrival * 1000,
    location: { lat: 10, lng },
  }) satisfies Destination;

const flight = [
  stop('Home', 0, 0, 160),
  stop('East', 10, 12, 170),
  stop('West', 22, 24, -170),
  stop('Last', 30, null, -160),
];

const fetchStub = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  fetchStub.mockReset().mockImplementation(async () => Response.json({ history: flight }));
  vi.stubGlobal('fetch', fetchStub);
});

afterEach(() => {
  vi.useRealTimers();
});

const wait = async (milliseconds: number) => {
  await vi.advanceTimersByTimeAsync(milliseconds);
  await tick();
};

const setup = async () => {
  const rendered = render(Day24);
  await vi.waitFor(() => expect(leaflet.map).toHaveBeenCalled());
  await fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
  await moveTo(0);
  return rendered;
};

const clock = () => document.querySelector('output')?.textContent;
const moveTo = (minutes: number) =>
  fireEvent.input(screen.getByLabelText('Time'), {
    target: { value: takeoff + minutes * minute },
  });
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

test('tells where Santa is, on the map and in words', async () => {
  await setup();
  await moveTo(5);
  expect(clock()).toBe('10:05 UTC');
  expect(screen.getByText('On the way to East, Testland')).toBeTruthy();
  expect(screen.getByText('Presents delivered: 0')).toBeTruthy();
  expect(santa.setLatLng).toHaveBeenLastCalledWith({ lat: 10, lng: 165 });

  await moveTo(11);
  expect(screen.getByText('In East, Testland')).toBeTruthy();
  expect(screen.getByText('Presents delivered: 10,000')).toBeTruthy();
});

test('draws the route so far', async () => {
  await setup();
  expect(route.setLatLngs).toHaveBeenLastCalledWith([[flight[0]?.location]]);
  route.setLatLngs.mockClear();
  await moveTo(5);
  expect(route.setLatLngs).not.toHaveBeenCalled();
  await moveTo(11);
  expect(route.setLatLngs).toHaveBeenLastCalledWith([[flight[0]?.location, flight[1]?.location]]);
});

test('keeps Santa on the map, and leaves the map alone while it is paused', async () => {
  await setup();
  await moveTo(5);
  expect(map.panInside.mock.lastCall?.[0]).toEqual({ lat: 10, lng: 165 });
  map.panInside.mockClear();
  await wait(1000);
  expect(map.panInside).not.toHaveBeenCalled();
});

test('replays the flight at the chosen speed, and again at the end', async () => {
  await setup();
  await press('Play');
  await wait(100);
  expect(clock()).toBe('10:06 UTC');

  const speed = screen.getByLabelText<HTMLSelectElement>('Speed');
  expect(speed.selectedOptions[0]?.text).toBe('60 minutes a second');
  await fireEvent.change(speed, { target: { value: speed.options[0]?.value } });
  await wait(100);
  expect(clock()).toBe('10:07 UTC');

  await wait(5000);
  expect(clock()).toBe('10:30 UTC');
  expect(vi.getTimerCount()).toBe(0);
  await press('Replay');
  expect(clock()).toBe('10:00 UTC');
  expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();
});

test('removes the map and stops the clock when it goes away', async () => {
  const { unmount } = await setup();
  await press('Play');
  unmount();
  expect(map.remove).toHaveBeenCalledTimes(1);
  expect(vi.getTimerCount()).toBe(0);
});

test('makes no map when it goes away before everything has loaded', async () => {
  const { unmount } = render(Day24);
  unmount();
  expect(fetchStub.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  await wait(100);
  expect(leaflet.map).not.toHaveBeenCalled();
});

test('says so when the flight does not load', async () => {
  fetchStub.mockResolvedValue(new Response(null, { status: 500 }));
  render(Day24);
  expect((await vi.waitFor(() => screen.getByRole('alert'))).textContent).toBe(
    'Could not load the data.',
  );
});
