<svelte:options
  customElement={{
    tag: 'svelte-day-12',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day12 from '@repo/svelte/day-12';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day12> = $props();
</script>

<Day12 {label} />
