import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import Day21 from './index.svelte';

const fetchStub = vi.fn<typeof fetch>();
const getCurrentPosition = vi.fn<Geolocation['getCurrentPosition']>();
const coords = { latitude: 1.234, longitude: 5.678 } as GeolocationCoordinates;

const weather = (temperature: number) =>
  Response.json({
    current: {
      temperature_2m: temperature,
      apparent_temperature: temperature - 5,
      wind_speed_10m: 12,
      snowfall: 0.5,
      weather_code: 73,
    },
  });

/** Leaves the next request open, and returns what answers it, even after it was aborted. */
const holdNext = () => {
  let answer: (response: Response) => void = () => {};
  fetchStub.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
  return (response: Response) => answer(response);
};

beforeEach(() => {
  fetchStub.mockReset().mockImplementation(async () => weather(-3));
  vi.stubGlobal('fetch', fetchStub);
  getCurrentPosition.mockReset();
  Object.defineProperty(navigator, 'geolocation', {
    value: { getCurrentPosition },
    configurable: true,
  });
});

const button = (name: string) => screen.getByRole('button', { name });
const isPressed = (name: string) => button(name).getAttribute('aria-pressed') === 'true';
const place = () => screen.queryByRole('heading', { level: 3 })?.textContent;
const settle = () => new Promise((resolve) => setTimeout(resolve));

test('shows the weather of the first place, and of another', async () => {
  const user = userEvent.setup();
  render(Day21);
  expect(screen.getByText('Loading…')).toBeTruthy();
  expect(await screen.findByText('-3 °C')).toBeTruthy();
  expect(place()).toBe('Rovaniemi');
  expect(isPressed('Rovaniemi')).toBe(true);
  expect(screen.getByText('-8 °C')).toBeTruthy();
  expect(screen.getByText('Perfect weather for a sleigh.')).toBeTruthy();

  fetchStub.mockResolvedValueOnce(weather(30));
  await user.click(button('Sydney'));
  expect(await screen.findByText('30 °C')).toBeTruthy();
  expect(place()).toBe('Sydney');
  expect(isPressed('Rovaniemi')).toBe(false);
  expect(button('Sydney').classList.contains('preset-filled-primary-500')).toBe(true);
});

test('never shows the answer for a place that is no longer chosen', async () => {
  const user = userEvent.setup();
  render(Day21);
  await screen.findByText('-3 °C');
  const answerSydney = holdNext();
  const answerNewYork = holdNext();
  await user.click(button('Sydney'));
  await user.click(button('New York'));
  expect(fetchStub.mock.calls[1]?.[1]?.signal?.aborted).toBe(true);

  answerSydney(weather(30));
  await settle();
  expect(screen.getByText('Loading…')).toBeTruthy();
  expect(screen.queryByText('30 °C')).toBeNull();

  answerNewYork(weather(7));
  expect(await screen.findByText('7 °C')).toBeTruthy();
  expect(place()).toBe('New York');
});

test('does not show an old answer that comes after the new one', async () => {
  const user = userEvent.setup();
  const answerFirst = holdNext();
  render(Day21);
  fetchStub.mockResolvedValueOnce(weather(30));
  await user.click(button('Sydney'));
  await screen.findByText('30 °C');

  answerFirst(weather(-20));
  await settle();
  expect(screen.queryByText('-20 °C')).toBeNull();
  expect(place()).toBe('Sydney');
});

test('uses the location of the visitor', async () => {
  const user = userEvent.setup();
  getCurrentPosition.mockImplementation((found) => found({ coords } as GeolocationPosition));
  render(Day21);
  await user.click(button('Use my location'));
  expect((await screen.findByRole('heading', { level: 3 })).textContent).toBe('Where you are');
  expect(isPressed('Use my location')).toBe(true);
  expect(String(fetchStub.mock.lastCall?.[0])).toContain('latitude=1.23&longitude=5.68');
});

test('keeps the weather when the location is refused', async () => {
  const user = userEvent.setup();
  getCurrentPosition.mockImplementation((_found, refused) =>
    refused?.({} as GeolocationPositionError),
  );
  render(Day21);
  await screen.findByText('-3 °C');
  await user.click(button('Use my location'));
  expect((await screen.findByRole('alert')).textContent).toBe('Could not find where you are.');
  expect(screen.getByText('-3 °C')).toBeTruthy();
  expect(isPressed('Rovaniemi')).toBe(true);
  expect(fetchStub).toHaveBeenCalledTimes(1);

  await user.click(button('Sydney'));
  expect(screen.queryByRole('alert')).toBeNull();
});

test('forgets a location that is found after another place was chosen', async () => {
  const user = userEvent.setup();
  render(Day21);
  await user.click(button('Use my location'));
  await user.click(button('Sydney'));
  getCurrentPosition.mock.calls[0]?.[0]({ coords } as GeolocationPosition);
  await settle();
  expect(place()).toBe('Sydney');

  getCurrentPosition.mock.calls[0]?.[1]?.({} as GeolocationPositionError);
  await settle();
  expect(screen.queryByRole('alert')).toBeNull();
});

test('says so when the weather does not load, and asks again when asked', async () => {
  fetchStub.mockResolvedValueOnce(new Response(null, { status: 500 }));
  const user = userEvent.setup();
  render(Day21);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load the data.');
  await user.click(button('Rovaniemi'));
  expect(await screen.findByText('-3 °C')).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});

test('stops when it goes away', async () => {
  const user = userEvent.setup();
  const { unmount } = render(Day21);
  await user.click(button('Use my location'));
  unmount();
  expect(fetchStub.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);

  getCurrentPosition.mock.calls[0]?.[0]({ coords } as GeolocationPosition);
  await settle();
  expect(fetchStub).toHaveBeenCalledTimes(1);
});
