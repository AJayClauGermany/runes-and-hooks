import type { Component } from 'svelte';
import Day00 from './day-00/index.svelte';
import Day01 from './day-01/index.svelte';
import Day02 from './day-02/index.svelte';
import Day03 from './day-03/index.svelte';
import Day04 from './day-04/index.svelte';

export const days: Record<string, Component> = {
  'day-00': Day00,
  'day-01': Day01,
  'day-02': Day02,
  'day-03': Day03,
  'day-04': Day04,
};
