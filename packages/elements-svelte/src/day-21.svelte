<svelte:options
  customElement={{
    tag: 'svelte-day-21',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day21 from '@repo/svelte/day-21';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day21> = $props();
</script>

<Day21 {label} />
