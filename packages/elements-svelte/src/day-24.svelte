<svelte:options
  customElement={{
    tag: 'svelte-day-24',
    shadow: 'none',
    props: { label: { type: 'String' }, interval: { type: 'Number' } },
  }}
/>

<script lang="ts">
  import Day24 from '@repo/svelte/day-24';
  import type { ComponentProps } from 'svelte';

  let { label, interval }: ComponentProps<typeof Day24> = $props();
</script>

<Day24 {label} {interval} />
