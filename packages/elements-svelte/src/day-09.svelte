<svelte:options
  customElement={{
    tag: 'svelte-day-09',
    shadow: 'none',
    props: { label: { type: 'String' }, target: { type: 'String' } },
  }}
/>

<script lang="ts">
  import Day09 from '@repo/svelte/day-09';

  interface Props {
    label?: string;
    /** An attribute is a text, so the element takes a date as one, such as `2024-12-25T00:00`. */
    target?: string;
  }

  let { label, target }: Props = $props();
</script>

<Day09 {label} target={target ? new Date(target) : undefined} />
