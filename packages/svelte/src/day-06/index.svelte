<script lang="ts">
  import { addTap, beatsPerMinute, closestSong, songs } from '@repo/exercises/day-06';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  let taps = $state<number[]>([]);

  const bpm = $derived(beatsPerMinute(taps));
  const closest = $derived(bpm === undefined ? undefined : closestSong(bpm));

  function tap() {
    taps = addTap(taps, performance.now());
  }

  function click(event: MouseEvent) {
    // The click of a pointer comes after its `pointerdown`. One without a pointer, from the
    // keyboard or a screen reader, has no detail.
    if (event.detail === 0) tap();
  }

  function keydown(event: KeyboardEvent) {
    // Holding Enter would click again and again.
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
  }
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <p class="text-center text-5xl"><output>{bpm ?? '–'}</output></p>
  <p class="text-center">
    {closest ? `Close to ${closest.title} (${closest.bpm})` : 'Tap along to a song'}
  </p>
  <div class="flex items-center justify-center gap-2">
    <button
      type="button"
      class="btn btn-lg preset-filled-primary-500 touch-manipulation"
      onpointerdown={tap}
      onclick={click}
      onkeydown={keydown}
    >
      Tap
    </button>
    <button
      type="button"
      class="btn preset-tonal"
      disabled={taps.length === 0}
      onclick={() => (taps = [])}
    >
      Reset
    </button>
  </div>
  <ul>
    {#each songs as song (song.title)}
      <li class="flex justify-between">
        <span>{song.title}</span>
        <span>{song.bpm} bpm</span>
      </li>
    {/each}
  </ul>
</section>
