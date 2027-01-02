import { dataUrl, getJson, hash } from './data';

export interface NamesList {
  firstNames: string[];
  lastNames: string[];
}

export const getNames = (signal?: AbortSignal) => getJson<NamesList>(dataUrl(11), signal);

/** The same person always gets the same elf name. */
export function elfName(name: string, { firstNames, lastNames }: NamesList) {
  const person = name.trim().toLowerCase();
  const first = firstNames[hash(person) % firstNames.length];
  const last = lastNames[hash(`${person} the elf`) % lastNames.length];
  return `${first} ${last}`;
}
