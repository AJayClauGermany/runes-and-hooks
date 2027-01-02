<script lang="ts">
  import { moodFor } from '@repo/exercises/day-02';
  import { backOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';
  import { scale } from 'svelte/transition';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  // `target` is the real count, and `current` follows it smoothly.
  const cookies = new Tween(0, { duration: 300 });
  const mood = $derived(moodFor(cookies.target));
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <p class="text-center">
    {#key mood}
      <span
        class="inline-block text-6xl"
        role="img"
        aria-label={mood.text}
        in:scale={{ easing: backOut }}
      >
        {mood.emoji}
      </span>
    {/key}
  </p>
  <output class="block text-center text-4xl">{Math.round(cookies.current)}</output>
  <div class="flex flex-wrap justify-center gap-2">
    <button
      type="button"
      class="btn preset-tonal"
      disabled={cookies.target === 0}
      onclick={() => cookies.target--}
    >
      Remove
    </button>
    <button type="button" class="btn preset-filled-primary-500" onclick={() => cookies.target++}>
      Eat a cookie
    </button>
    <button
      type="button"
      class="btn preset-tonal"
      disabled={cookies.target === 0}
      onclick={() => (cookies.target = 0)}
    >
      Reset
    </button>
  </div>
  <p class="min-h-8 text-center text-2xl" aria-hidden="true">
    {#each Array(Math.min(cookies.target, 20)).keys() as cookie (cookie)}
      <span class="inline-block" transition:scale>🍪</span>
    {/each}
  </p>
</section>
