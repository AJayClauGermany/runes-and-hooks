<svelte:options
  customElement={{
    tag: 'svelte-day-23',
    shadow: 'none',
    props: {
      label: { type: 'String' },
      interval: { type: 'Number' },
      sendDelay: { attribute: 'send-delay', type: 'Number' },
    },
  }}
/>

<script lang="ts">
  import Day23 from '@repo/svelte/day-23';
  import type { ComponentProps } from 'svelte';

  let { label, interval, sendDelay }: ComponentProps<typeof Day23> = $props();
</script>

<Day23 {label} {interval} {sendDelay} />
