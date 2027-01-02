<svelte:options
  customElement={{
    tag: 'svelte-day-15',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day15 from '@repo/svelte/day-15';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day15> = $props();
</script>

<Day15 {label} />
