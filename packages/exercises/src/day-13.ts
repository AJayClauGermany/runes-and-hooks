import { dataUrl, getJson, withIds } from './data';
import { totalWeight, type Present } from './day-03';

export interface Delivery {
  presents: Present[];
  weight: number;
}

export const getAllPresents = async (signal?: AbortSignal): Promise<Present[]> =>
  withIds(await getJson<Omit<Present, 'id'>[]>(dataUrl(13), signal));

/** First-fit decreasing: the heaviest present first, each on the first sleigh that has room. */
export function planDeliveries(presents: readonly Present[], capacity: number): Delivery[] {
  // Grams, so that sums are exact.
  const grams = (present: Present) => Math.round(present.weight * 1000);
  const sleighs: { presents: Present[]; room: number }[] = [];
  for (const present of presents.toSorted((a, b) => b.weight - a.weight)) {
    const weight = grams(present);
    let sleigh = sleighs.find(({ room }) => room >= weight);
    if (!sleigh) {
      sleigh = { presents: [], room: capacity * 1000 };
      sleighs.push(sleigh);
    }
    sleigh.presents.push(present);
    sleigh.room -= weight;
  }
  return sleighs.map((sleigh) => ({
    presents: sleigh.presents,
    weight: totalWeight(sleigh.presents),
  }));
}

export const averageLoad = (deliveries: readonly Delivery[]) =>
  deliveries.length ? totalWeight(deliveries) / deliveries.length : 0;
