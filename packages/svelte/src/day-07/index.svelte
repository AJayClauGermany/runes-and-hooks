<script lang="ts">
  import { playMorse, toMorse } from '@repo/exercises/day-07';

  interface Props {
    label?: string;
    initialText?: string;
  }

  let { label = 'Svelte', initialText = 'Hello World' }: Props = $props();

  let message = $state(initialText);
  let playing = $state(false);

  const morse = $derived(toMorse(message));

  $effect(() => {
    if (playing) return playMorse(morse, () => (playing = false));
  });
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <label class="label">
    <span class="label-text">Message</span>
    <input
      class="input"
      bind:value={
        () => message,
        (text) => {
          message = text;
          playing = false;
        }
      }
    />
  </label>
  <output class="block min-h-8 break-words font-mono text-xl">{morse}</output>
  <button
    type="button"
    class="btn preset-filled-primary-500"
    disabled={!morse}
    onclick={() => (playing = !playing)}
  >
    {playing ? 'Stop' : 'Play'}
  </button>
</section>
