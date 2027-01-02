<script lang="ts">
  import { getJokes, pickOther, splitJoke } from '@repo/exercises/day-20';
  import { onMount } from 'svelte';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  let jokes = $state<string[]>([]);
  let index = $state<number>();
  let asked = $state(false);
  let canSpeak = $state(false);

  const joke = $derived(index === undefined ? undefined : splitJoke(jokes[index] ?? ''));
  const told = $derived(asked || !joke?.question);

  // Pending until the component is in a browser, so the server renders the loading text.
  let loading = $state<Promise<void>>(new Promise(() => {}));

  async function load(signal: AbortSignal) {
    jokes = await getJokes(signal);
  }

  onMount(() => {
    const controller = new AbortController();
    loading = load(controller.signal);
    canSpeak = 'speechSynthesis' in window;
    return () => {
      controller.abort();
      hush();
    };
  });

  function pull() {
    hush();
    index = pickOther(jokes.length, index);
    asked = false;
  }

  function read() {
    if (!joke) return;
    hush();
    const text = told ? `${joke.question} ${joke.punchline}` : joke.question;
    speechSynthesis.speak(new SpeechSynthesisUtterance(text.trim()));
  }

  function hush() {
    if (canSpeak) speechSynthesis.cancel();
  }
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#await loading}
    <p role="status">Loading…</p>
  {:then}
    <button type="button" class="btn preset-filled-primary-500" onclick={pull}>
      Pull a cracker
    </button>
    {#if joke}
      {#if joke.question}
        <p class="text-xl">{joke.question}</p>
      {/if}
      {#if told}
        <p>{joke.punchline}</p>
      {/if}
      <div class="flex gap-2">
        {#if !told}
          <button type="button" class="btn preset-tonal" onclick={() => (asked = true)}>
            Why?
          </button>
        {/if}
        {#if canSpeak}
          <button type="button" class="btn preset-tonal" onclick={read}>Read it aloud</button>
        {/if}
      </div>
    {/if}
  {:catch}
    <p role="alert">Could not load the data.</p>
  {/await}
</section>
