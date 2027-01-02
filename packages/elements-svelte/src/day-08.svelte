<svelte:options
  customElement={{
    tag: 'svelte-day-08',
    shadow: 'none',
    props: { label: { type: 'String' }, pairs: { type: 'Number' } },
  }}
/>

<script lang="ts">
  import Day08 from '@repo/svelte/day-08';
  import type { ComponentProps } from 'svelte';

  let { label, pairs }: ComponentProps<typeof Day08> = $props();
</script>

<Day08 {label} {pairs} />
