<svelte:options
  customElement={{
    tag: 'svelte-day-19',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day19 from '@repo/svelte/day-19';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day19> = $props();
</script>

<Day19 {label} />
