<svelte:options
  customElement={{
    tag: 'svelte-day-17',
    shadow: 'none',
    props: {
      label: { type: 'String' },
      initialBudget: { attribute: 'initial-budget', type: 'Number' },
    },
  }}
/>

<script lang="ts">
  import Day17 from '@repo/svelte/day-17';
  import type { ComponentProps } from 'svelte';

  let { label, initialBudget }: ComponentProps<typeof Day17> = $props();
</script>

<Day17 {label} {initialBudget} />
