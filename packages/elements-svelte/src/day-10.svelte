<svelte:options
  customElement={{
    tag: 'svelte-day-10',
    shadow: 'none',
    props: { label: { type: 'String' }, delay: { type: 'Number' }, message: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day10 from '@repo/svelte/day-10';
  import type { ComponentProps } from 'svelte';

  let { label, delay, message }: ComponentProps<typeof Day10> = $props();
</script>

<Day10 {label} {delay} {message} />
