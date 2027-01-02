<svelte:options
  customElement={{
    tag: 'svelte-day-11',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day11 from '@repo/svelte/day-11';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day11> = $props();
</script>

<Day11 {label} />
