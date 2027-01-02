<svelte:options
  customElement={{
    tag: 'svelte-day-20',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day20 from '@repo/svelte/day-20';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day20> = $props();
</script>

<Day20 {label} />
