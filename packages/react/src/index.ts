import type { ComponentType } from 'react';
import { Day00 } from './day-00';
import { Day01 } from './day-01';
import { Day02 } from './day-02';

export const days: Record<string, ComponentType> = {
  'day-00': Day00,
  'day-01': Day01,
  'day-02': Day02,
};
