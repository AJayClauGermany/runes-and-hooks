<svelte:options
  customElement={{
    tag: 'svelte-day-06',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day06 from '@repo/svelte/day-06';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day06> = $props();
</script>

<Day06 {label} />
