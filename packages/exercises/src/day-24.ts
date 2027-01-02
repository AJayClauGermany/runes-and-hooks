import { dataUrl, getJson } from './data';

export interface Location {
  lat: number;
  lng: number;
}

export interface Destination {
  id: string;
  /** Milliseconds since 1970. */
  arrival: number;
  departure: number | null;
  population: number;
  /** In total, up to and including this stop. */
  presentsDelivered: number;
  city: string;
  region: string;
  location: Location;
}

/** The flight is over, so the feed's history holds every stop, in order. */
export const getFlight = async (signal?: AbortSignal) =>
  (await getJson<{ history: Destination[] }>(dataUrl(24), signal)).history;

/** How many minutes of the flight go by in each second of the replay. */
export const speeds = [10, 60, 240] as const;

export const takeoff = (flight: readonly Destination[]) => flight[0]?.departure ?? 0;
export const landing = (flight: readonly Destination[]) => flight.at(-1)?.arrival ?? 0;

/** How far east or west, the short way round. */
const turn = (from: number, to: number) => ((((to - from + 180) % 360) + 360) % 360) - 180;

export interface Sleigh {
  /** Index of the last stop that was reached. */
  last: number;
  /** Undefined while Santa is at a stop. */
  next: Destination | undefined;
  location: Location;
}

export function sleighAt(flight: readonly Destination[], time: number): Sleigh | undefined {
  const last = Math.max(
    0,
    flight.findLastIndex((stop) => stop.arrival <= time),
  );
  const from = flight[last];
  if (!from) return undefined;
  const next = flight[last + 1];
  if (!next || from.departure === null || time < from.departure) {
    return { last, next: undefined, location: from.location };
  }
  const share = (time - from.departure) / (next.arrival - from.departure);
  const lng = from.location.lng + turn(from.location.lng, next.location.lng) * share;
  return {
    last,
    next,
    location: {
      lat: from.location.lat + (next.location.lat - from.location.lat) * share,
      lng: lng > 180 ? lng - 360 : lng < -180 ? lng + 360 : lng,
    },
  };
}

/**
 * The way through the stops, as lines for a map that ends at the 180° meridian. Where the flight crosses
 * it, one line goes on past the edge, and the next comes in from beyond the other edge. A single line
 * would go back across the whole map.
 */
export function linesThrough(stops: readonly Destination[]) {
  const lines: Location[][] = [];
  let before: Location | undefined;
  for (const { location } of stops) {
    const shift = before ? 360 * Math.round((before.lng - location.lng) / 360) : 0;
    if (before && shift) {
      lines.at(-1)?.push({ lat: location.lat, lng: location.lng + shift });
      lines.push([{ lat: before.lat, lng: before.lng - shift }]);
    }
    if (!before) lines.push([]);
    lines.at(-1)?.push(location);
    before = location;
  }
  return lines;
}

/** OpenStreetMap asks for this line, with the link, on every map. */
export const tiles = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution:
    '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
};

const clock = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone: 'UTC' });
export const formatClock = (time: number) => `${clock.format(time)} UTC`;
