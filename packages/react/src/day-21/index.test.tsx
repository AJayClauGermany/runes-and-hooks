import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day21 } from '.';

const fetchMock = vi.fn<typeof fetch>();
const getCurrentPosition = vi.fn<Geolocation['getCurrentPosition']>();

const weather = (temperature: number) =>
  Response.json({
    current: {
      temperature_2m: temperature,
      apparent_temperature: -9.5,
      wind_speed_10m: 12,
      snowfall: 0.4,
      weather_code: 73,
    },
  });

/** Holds every answer until the test gives it. */
function holdAnswers() {
  const answers: ((response: Response) => void)[] = [];
  fetchMock.mockImplementation(() => new Promise((resolve) => answers.push(resolve)));
  return answers;
}

beforeEach(() => {
  fetchMock.mockImplementation(async () => weather(-4));
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition } });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

const button = (name: string) => screen.getByRole('button', { name });
const isChosen = (name: string) => button(name).getAttribute('aria-pressed') === 'true';
const heading = () => screen.queryByRole('heading', { level: 3 })?.textContent;
const coordinates = (latitude: number, longitude: number) =>
  ({ coords: { latitude, longitude } }) as GeolocationPosition;

test('shows the weather at the first place', async () => {
  render(<Day21 />);
  expect(isChosen('Rovaniemi')).toBe(true);
  expect(screen.getByRole('status').textContent).toBe('Loading…');

  expect(await screen.findByRole('heading', { name: 'Rovaniemi' })).toBeTruthy();
  expect(screen.getByText('Snow')).toBeTruthy();
  expect(screen.getAllByRole('definition').map((reading) => reading.textContent)).toEqual([
    '-4 °C',
    '-9.5 °C',
    '12 km/h',
    '0.4 cm',
  ]);
  expect(screen.getByText('Perfect weather for a sleigh.')).toBeTruthy();
});

test('never shows the answer for a place that is no longer chosen', async () => {
  const answers = holdAnswers();
  const user = userEvent.setup();
  render(<Day21 />);
  await user.click(button('Sydney'));
  expect(isChosen('Sydney')).toBe(true);
  expect(button('Sydney').className).toContain('preset-filled-primary-500');
  expect(fetchMock.mock.calls[0]![1]!.signal!.aborted).toBe(true);

  // The first place answers after all: this `fetch` does not listen to its signal.
  await act(async () => answers[0]!(weather(-30)));
  expect(screen.getByRole('status').textContent).toBe('Loading…');

  await act(async () => answers[1]!(weather(28)));
  expect(heading()).toBe('Sydney');
  expect(screen.getByText('28 °C')).toBeTruthy();
  expect(screen.queryByText('-30 °C')).toBeNull();
});

test('shows the weather where the visitor is', async () => {
  getCurrentPosition.mockImplementation((found) => found(coordinates(59.332, 18.065)));
  const user = userEvent.setup();
  render(<Day21 />);
  await user.click(button('Use my location'));
  expect(await screen.findByRole('heading', { name: 'Where you are' })).toBeTruthy();
  expect(isChosen('Use my location')).toBe(true);
  expect(isChosen('Rovaniemi')).toBe(false);
  expect(String(fetchMock.mock.lastCall![0])).toContain('latitude=59.33&longitude=18.07');
});

test('leaves the weather as it was when the location is refused', async () => {
  getCurrentPosition.mockImplementation((_, refuse) =>
    refuse!(new Error('denied') as unknown as GeolocationPositionError),
  );
  const user = userEvent.setup();
  render(<Day21 />);
  await screen.findByRole('heading', { name: 'Rovaniemi' });
  await user.click(button('Use my location'));

  expect(screen.getByRole('alert').textContent).toBe('Could not find where you are.');
  expect(heading()).toBe('Rovaniemi');
  expect(isChosen('Rovaniemi')).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(1);

  await user.click(button('New York'));
  expect(screen.queryByRole('alert')).toBeNull();
});

test('a place chosen while the visitor is looked for stays chosen', async () => {
  const user = userEvent.setup();
  render(<Day21 />);
  await user.click(button('Use my location'));
  await user.click(button('Sydney'));
  const [found, refuse] = getCurrentPosition.mock.lastCall!;

  await act(async () => found(coordinates(1, 1)));
  expect(isChosen('Sydney')).toBe(true);
  expect(heading()).toBe('Sydney');

  await act(async () => refuse!(new Error('late') as unknown as GeolocationPositionError));
  expect(screen.queryByRole('alert')).toBeNull();
});

test('asks again for a place that is chosen again, for instance when it did not load', async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
  const user = userEvent.setup();
  render(<Day21 />);
  await screen.findByRole('alert');
  await user.click(button('Rovaniemi'));
  expect(await screen.findByRole('heading', { name: 'Rovaniemi' })).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});

test('says so when the weather does not load, until another place does', async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
  const user = userEvent.setup();
  render(<Day21 />);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
  await user.click(button('Sydney'));
  expect(await screen.findByRole('heading', { name: 'Sydney' })).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});

test('stops loading when it goes away', () => {
  const { unmount } = render(<Day21 />);
  const signal = fetchMock.mock.calls[0]![1]!.signal!;
  unmount();
  expect(signal.aborted).toBe(true);
});
