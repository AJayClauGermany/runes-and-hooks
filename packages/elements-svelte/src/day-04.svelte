<svelte:options
  customElement={{
    tag: 'svelte-day-04',
    shadow: 'none',
    props: { label: { type: 'String' }, interval: { type: 'Number' } },
  }}
/>

<script lang="ts">
  import Day04 from '@repo/svelte/day-04';
  import type { ComponentProps } from 'svelte';

  let { label, interval }: ComponentProps<typeof Day04> = $props();
</script>

<Day04 {label} {interval} />
