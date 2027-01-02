<svelte:options
  customElement={{
    tag: 'svelte-day-05',
    shadow: 'none',
    props: { label: { type: 'String' }, interval: { type: 'Number' } },
  }}
/>

<script lang="ts">
  import Day05 from '@repo/svelte/day-05';
  import type { ComponentProps } from 'svelte';

  let { label, interval }: ComponentProps<typeof Day05> = $props();
</script>

<Day05 {label} {interval} />
