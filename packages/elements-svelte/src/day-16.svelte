<svelte:options
  customElement={{
    tag: 'svelte-day-16',
    shadow: 'none',
    props: { label: { type: 'String' }, stepTime: { attribute: 'step-time', type: 'Number' } },
  }}
/>

<script lang="ts">
  import Day16 from '@repo/svelte/day-16';
  import type { ComponentProps } from 'svelte';

  let { label, stepTime }: ComponentProps<typeof Day16> = $props();
</script>

<Day16 {label} {stepTime} />
