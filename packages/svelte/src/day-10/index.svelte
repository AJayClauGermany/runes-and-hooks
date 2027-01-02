<script lang="ts">
  import { onMount } from 'svelte';
  import Popup from './Popup.svelte';

  interface Props {
    label?: string;
    delay?: number;
    message?: string;
  }

  let {
    label = 'Svelte',
    delay = 3000,
    message = 'Merry Christmas and happy holidays!',
  }: Props = $props();

  let popup = $state<'waiting' | 'open' | 'closed'>('waiting');

  onMount(() => {
    const timer = setTimeout(() => (popup = 'open'), delay);
    return () => clearTimeout(timer);
  });
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <div class="border-surface-500/30 relative h-64 overflow-hidden rounded border p-4">
    <p>A website, minding its own business.</p>
    <Popup open={popup === 'open'} onclose={() => (popup = 'closed')}>
      <span class="text-5xl" aria-hidden="true">🎅</span>
      <p class="flex-1">{message}</p>
    </Popup>
  </div>
  {#if popup === 'closed'}
    <button type="button" class="btn preset-tonal" onclick={() => (popup = 'open')}>
      Show again
    </button>
  {/if}
</section>
