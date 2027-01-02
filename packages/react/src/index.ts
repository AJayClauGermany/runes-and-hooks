import type { ComponentType } from 'react';
import { Day00 } from './day-00';
import { Day01 } from './day-01';

export const days: Record<string, ComponentType> = {
  'day-00': Day00,
  'day-01': Day01,
};
