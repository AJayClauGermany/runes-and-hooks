<svelte:options
  customElement={{
    tag: 'svelte-day-03',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day03 from '@repo/svelte/day-03';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day03> = $props();
</script>

<Day03 {label} />
