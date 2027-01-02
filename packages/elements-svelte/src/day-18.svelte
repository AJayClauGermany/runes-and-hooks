<svelte:options
  customElement={{
    tag: 'svelte-day-18',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day18 from '@repo/svelte/day-18';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day18> = $props();
</script>

<Day18 {label} />
