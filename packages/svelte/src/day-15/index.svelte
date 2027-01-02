<script lang="ts">
  import { scenes, skies } from '@repo/exercises/day-15';
  import Snowfall from '../day-14/Snowfall.svelte';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  let scene = $state<(typeof scenes)[number]>(scenes[0]);
  let sky = $state<(typeof skies)[number]>(skies[0]);
  let base = $state('#7c2d12');
  let inscription = $state('Merry Christmas');
  let count = $state(60);
  let speed = $state(1);

  let files = $state<FileList>();
  let background = $state<string>();

  $effect(() => {
    const file = files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    background = `url(${url})`;
    return () => {
      URL.revokeObjectURL(url);
      background = undefined;
    };
  });
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <div class="grid gap-4 sm:grid-cols-2">
    <label class="label">
      <span class="label-text">Scene</span>
      <select class="select" bind:value={scene}>
        {#each scenes as option (option.name)}
          <option value={option}>{option.name}</option>
        {/each}
      </select>
    </label>
    <label class="label">
      <span class="label-text">Sky</span>
      <select class="select" bind:value={sky}>
        {#each skies as option (option.name)}
          <option value={option}>{option.name}</option>
        {/each}
      </select>
    </label>
    <label class="label">
      <span class="label-text">Base</span>
      <input type="color" class="input" bind:value={base} />
    </label>
    <label class="label">
      <span class="label-text">Inscription</span>
      <input class="input" bind:value={inscription} />
    </label>
    <label class="label">
      <span class="label-text">Snowflakes: {count}</span>
      <input type="range" class="w-full" min="0" max="200" bind:value={count} />
    </label>
    <label class="label">
      <span class="label-text">Speed: {speed}×</span>
      <input type="range" class="w-full" min="0.5" max="3" step="0.5" bind:value={speed} />
    </label>
    <label class="label">
      <span class="label-text">Your own background</span>
      <input type="file" class="input" accept="image/*" bind:files />
    </label>
  </div>
  {#if background}
    <!-- An input takes only a list of files, so an empty one is what clears it. -->
    <button
      type="button"
      class="btn preset-tonal"
      onclick={() => (files = new DataTransfer().files)}
    >
      Remove background
    </button>
  {/if}

  <div role="img" aria-label="Snow globe with a {scene.name.toLowerCase()}">
    <div
      class="relative mx-auto size-64 overflow-hidden rounded-full border-4 border-white/50 bg-cover bg-center"
      style:background-color={sky.colour}
      style:background-image={background}
    >
      <div class="absolute inset-x-0 bottom-4 text-center text-8xl">{scene.emoji}</div>
      <Snowfall {count} {speed} />
    </div>
    <div
      class="relative mx-auto -mt-6 w-56 rounded-lg p-4 text-center text-white"
      style:background-color={base}
    >
      {inscription}
    </div>
  </div>
</section>
