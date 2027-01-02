<svelte:options
  customElement={{
    tag: 'svelte-day-02',
    shadow: 'none',
    props: { label: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day02 from '@repo/svelte/day-02';
  import type { ComponentProps } from 'svelte';

  let { label }: ComponentProps<typeof Day02> = $props();
</script>

<Day02 {label} />
