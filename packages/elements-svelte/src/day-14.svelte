<svelte:options
  customElement={{
    tag: 'svelte-day-14',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day14 from '@repo/svelte/day-14';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day14> = $props();
</script>

<Day14 {label} />
