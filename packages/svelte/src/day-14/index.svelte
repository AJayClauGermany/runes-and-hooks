<script lang="ts">
  import Snowfall from './Snowfall.svelte';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  let count = $state(50);
  let speed = $state(1);
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <label class="label">
    <span class="label-text">Snowflakes: {count}</span>
    <input type="range" class="w-full" min="0" max="200" bind:value={count} />
  </label>
  <label class="label">
    <span class="label-text">Speed: {speed}×</span>
    <input type="range" class="w-full" min="0.5" max="3" step="0.5" bind:value={speed} />
  </label>
  <div class="relative h-64 rounded bg-gradient-to-b from-slate-900 to-slate-600">
    <Snowfall {count} {speed} />
  </div>
</section>
