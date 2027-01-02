<svelte:options
  customElement={{
    tag: 'svelte-day-13',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day13 from '@repo/svelte/day-13';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day13> = $props();
</script>

<Day13 {label} />
