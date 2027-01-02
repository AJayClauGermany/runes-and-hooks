import { dataUrl, getJson, withIds } from './data';

export interface Present {
  id: number;
  name: string;
  weight: number;
}

export const capacity = 100;

export const getPresents = async (signal?: AbortSignal): Promise<Present[]> =>
  withIds(await getJson<Omit<Present, 'id'>[]>(dataUrl(3), signal));

/** In kilograms, to two decimals, so that adding floats does not show. */
export const totalWeight = (presents: readonly { weight: number }[]) =>
  Math.round(presents.reduce((sum, { weight }) => sum + weight, 0) * 100) / 100;

export const formatWeight = (kilograms: number) => `${kilograms.toFixed(2)} kg`;
