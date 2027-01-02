<svelte:options
  customElement={{
    tag: 'svelte-day-07',
    shadow: 'none',
    props: {
      label: { type: 'String' },
      initialText: { attribute: 'initial-text', type: 'String' },
    },
  }}
/>

<script lang="ts">
  import Day07 from '@repo/svelte/day-07';
  import type { ComponentProps } from 'svelte';

  let { label, initialText }: ComponentProps<typeof Day07> = $props();
</script>

<Day07 {label} {initialText} />
