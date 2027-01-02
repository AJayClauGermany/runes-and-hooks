import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day24 } from '.';

// Leaflet needs a layout, which jsdom does not have. What matters here is what it is told.
const leaflet = vi.hoisted(() => {
  const marker = { addTo: vi.fn(() => marker), setLatLng: vi.fn() };
  const polyline = { addTo: vi.fn(() => polyline), setLatLngs: vi.fn() };
  const map = { setView: vi.fn(() => map), panInside: vi.fn(), remove: vi.fn() };
  const createMap = vi.fn<(container: HTMLElement) => typeof map>(() => map);
  return { marker, polyline, map, createMap };
});

vi.mock('leaflet', () => ({
  default: {
    map: leaflet.createMap,
    tileLayer: () => ({ addTo: vi.fn() }),
    divIcon: vi.fn(),
    marker: () => leaflet.marker,
    polyline: () => leaflet.polyline,
  },
}));

const fetchMock = vi.fn<typeof fetch>();
const at = (time: string) => Date.parse(`2023-12-24T${time}:00Z`);

const stop = (
  city: string,
  arrival: string,
  departure: string | null,
  presents: number,
  lng: number,
) => ({
  id: city,
  arrival: at(arrival),
  departure: departure && at(departure),
  population: 1,
  presentsDelivered: presents,
  city,
  region: 'Testland',
  location: { lat: 10, lng },
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  fetchMock.mockImplementation(async () =>
    Response.json({
      history: [
        stop('Base', '09:00', '10:00', 0, 170),
        stop('East', '11:00', '11:30', 1500, -170),
        stop('West', '12:30', null, 4000, 160),
      ],
    }),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const wait = (time: number) => act(() => vi.advanceTimersByTimeAsync(time));
const clock = () => screen.getByRole('status').textContent;
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const moveTo = (time: string) =>
  fireEvent.change(screen.getByLabelText('Time'), { target: { value: String(at(time)) } });

async function load(interval = 10) {
  const view = render(<Day24 interval={interval} />);
  expect(clock()).toBe('Loading…');
  await act(() => vi.dynamicImportSettled());
  await wait(0);
  return view;
}

test('makes no map when it goes away before everything has loaded', async () => {
  const { unmount } = render(<Day24 />);
  unmount();
  expect(fetchMock.mock.calls[0]![1]!.signal!.aborted).toBe(true);
  await vi.dynamicImportSettled();
  await wait(0);
  expect(leaflet.createMap).not.toHaveBeenCalled();
});

test('replays the flight, at 60 minutes a second and then at 10', async () => {
  await load(500);
  expect(clock()).toBe('10:00 UTC');
  expect(screen.getByText('On the way to East, Testland')).toBeTruthy();
  expect(screen.getByText('Presents delivered: 0')).toBeTruthy();

  await wait(1000);
  expect(clock()).toBe('11:00 UTC');
  expect(screen.getByText('In East, Testland')).toBeTruthy();
  expect(screen.getByText('Presents delivered: 1,500')).toBeTruthy();

  fireEvent.change(screen.getByLabelText('Speed'), { target: { value: '10' } });
  await wait(1000);
  expect(clock()).toBe('11:10 UTC');
});

test('pauses, stops at the end, and replays', async () => {
  await load();
  press('Pause');
  await wait(100);
  expect(clock()).toBe('10:00 UTC');

  moveTo('12:29');
  press('Play');
  await wait(100);
  expect(clock()).toBe('12:30 UTC');
  expect(screen.getByText('In West, Testland')).toBeTruthy();
  expect(vi.getTimerCount()).toBe(0);

  press('Replay');
  expect(clock()).toBe('10:00 UTC');
});

test('moves Santa on the map, and draws the route so far', async () => {
  await load();
  press('Pause');
  expect(leaflet.marker.setLatLng).toHaveBeenLastCalledWith({ lat: 10, lng: 170 });
  expect(leaflet.polyline.setLatLngs).toHaveBeenLastCalledWith([[{ lat: 10, lng: 170 }]]);

  moveTo('10:45');
  expect(leaflet.marker.setLatLng).toHaveBeenLastCalledWith({ lat: 10, lng: -175 });
  expect(leaflet.map.panInside.mock.lastCall![0]).toEqual({ lat: 10, lng: -175 });
  expect(leaflet.polyline.setLatLngs).toHaveBeenCalledTimes(1);

  moveTo('11:15');
  expect(leaflet.polyline.setLatLngs).toHaveBeenCalledTimes(2);
});

test('leaves the map alone while it is paused', async () => {
  await load();
  press('Pause');
  leaflet.map.panInside.mockClear();
  await wait(1000);
  expect(leaflet.map.panInside).not.toHaveBeenCalled();
});

test('removes the map when it goes away', async () => {
  const { container, unmount } = await load();
  const [element] = leaflet.createMap.mock.calls[0]!;
  expect(container.contains(element)).toBe(true);
  expect(leaflet.createMap).toHaveBeenCalledTimes(1);

  unmount();
  expect(leaflet.map.remove).toHaveBeenCalledTimes(1);
  expect(vi.getTimerCount()).toBe(0);
});

test('says so when the data does not load', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 500 }));
  render(<Day24 />);
  await act(() => vi.dynamicImportSettled());
  await wait(0);
  expect(screen.getByRole('alert').textContent).toBe('Could not load the data.');
});
