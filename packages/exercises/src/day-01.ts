import { dataUrl, getJson, withIds } from './data';

export interface Child {
  id: number;
  name: string;
  tally: number;
}

export type Verdict = 'naughty' | 'nice';

export const getChildren = async (signal?: AbortSignal): Promise<Child[]> =>
  withIds(await getJson<Omit<Child, 'id'>[]>(dataUrl(1), signal));

export const verdict = (tally: number): Verdict => (tally < 0 ? 'naughty' : 'nice');
