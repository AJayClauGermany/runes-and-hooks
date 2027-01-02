<svelte:options
  customElement={{
    tag: 'svelte-day-01',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day01 from '@repo/svelte/day-01';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day01> = $props();
</script>

<Day01 {label} />
