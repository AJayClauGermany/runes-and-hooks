import { getJson } from './data';

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
}

export interface Weather {
  temperature: number;
  feelsLike: number;
  wind: number;
  snowfall: number;
  code: number;
}

export const places: Place[] = [
  { name: 'Rovaniemi', latitude: 66.5, longitude: 25.73 },
  { name: 'Reykjavík', latitude: 64.15, longitude: -21.94 },
  { name: 'New York', latitude: 40.71, longitude: -74.01 },
  { name: 'Sydney', latitude: -33.87, longitude: 151.21 },
];

export async function getWeather(place: Place, signal?: AbortSignal): Promise<Weather> {
  const query = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: 'temperature_2m,apparent_temperature,wind_speed_10m,snowfall,weather_code',
  });
  const { current } = await getJson<{ current: Record<string, number> }>(
    `https://api.open-meteo.com/v1/forecast?${query}`,
    signal,
  );
  return {
    temperature: current.temperature_2m!,
    feelsLike: current.apparent_temperature!,
    wind: current.wind_speed_10m!,
    snowfall: current.snowfall!,
    code: current.weather_code!,
  };
}

/** Where the visitor is, to two decimals, which is as exact as a forecast needs. */
export const findMe = () =>
  new Promise<Place>((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('No geolocation'));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          name: 'Where you are',
          latitude: Math.round(coords.latitude * 100) / 100,
          longitude: Math.round(coords.longitude * 100) / 100,
        }),
      reject,
      { timeout: 10_000 },
    );
  });

/** WMO weather codes, grouped. */
const skies = [
  { upTo: 0, emoji: '☀️', text: 'Clear sky' },
  { upTo: 3, emoji: '⛅', text: 'Some clouds' },
  { upTo: 48, emoji: '🌫️', text: 'Fog' },
  { upTo: 67, emoji: '🌧️', text: 'Rain' },
  { upTo: 77, emoji: '❄️', text: 'Snow' },
  { upTo: 82, emoji: '🌧️', text: 'Showers' },
  { upTo: 86, emoji: '🌨️', text: 'Snow showers' },
  { upTo: Infinity, emoji: '⛈️', text: 'Thunderstorm' },
];

export const describeSky = (code: number) => skies.find(({ upTo }) => code <= upTo)!;

export const sleighAdvice = ({ wind, code }: Weather) =>
  code >= 95 || wind > 60
    ? 'Keep the sleigh in the stable.'
    : wind > 30 || code === 45 || code === 48
      ? 'Fly with care, and let Rudolph lead.'
      : 'Perfect weather for a sleigh.';
