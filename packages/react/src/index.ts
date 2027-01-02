import type { ComponentType } from 'react';
import { Day00 } from './day-00';
import { Day01 } from './day-01';
import { Day02 } from './day-02';
import { Day03 } from './day-03';

export const days: Record<string, ComponentType> = {
  'day-00': Day00,
  'day-01': Day01,
  'day-02': Day02,
  'day-03': Day03,
};
