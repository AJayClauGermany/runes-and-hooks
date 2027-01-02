<svelte:options
  customElement={{
    tag: 'svelte-day-22',
    shadow: 'none',
    props: {
      label: { type: 'String' },
      initialName: { attribute: 'initial-name', type: 'String' },
    },
  }}
/>

<script lang="ts">
  import Day22 from '@repo/svelte/day-22';
  import type { ComponentProps } from 'svelte';

  let { label, initialName }: ComponentProps<typeof Day22> = $props();
</script>

<Day22 {label} {initialName} />
