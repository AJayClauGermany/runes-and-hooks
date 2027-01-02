<script lang="ts">
  import { formatSeconds } from '@repo/exercises/data';
  import {
    deal,
    isBetter,
    loadBest,
    openFor,
    pictureUrl,
    saveBest,
    type Card,
    type Score,
  } from '@repo/exercises/day-08';
  import { onMount } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';

  interface Props {
    label?: string;
    pairs?: number;
  }

  let { label = 'Svelte', pairs = 24 }: Props = $props();

  // Dealing is random, so it waits for the browser. Until then these cards, which are the same on
  // the server, lie closed.
  let cards = $state(deal(pairs, () => 0));
  let dealt = $state(false);

  let open = $state<Card[]>([]);
  const found = new SvelteSet<number>();
  let moves = $state(0);
  let seconds = $state(0);
  let best = $state<Score>();

  const won = $derived(found.size === pairs);
  const playing = $derived((moves > 0 || open.length > 0) && !won);

  onMount(() => {
    newGame();
    dealt = true;
    best = loadBest(label, pairs);
  });

  $effect(() => {
    if (!playing) return;
    const start = Date.now();
    const timer = setInterval(() => {
      seconds = Math.round((Date.now() - start) / 1000);
    }, 1000);
    return () => clearInterval(timer);
  });

  // Two cards that match do not stay in `open`, so these differ.
  $effect(() => {
    if (open.length < 2) return;
    const timer = setTimeout(() => (open = []), openFor);
    return () => clearTimeout(timer);
  });

  function newGame() {
    cards = deal(pairs);
    open = [];
    found.clear();
    moves = 0;
    seconds = 0;
  }

  function turn(card: Card) {
    if (open.length === 2) return;
    open.push(card);
    if (open.length === 1) return;

    moves++;
    if (open[0]?.picture !== card.picture) return;
    found.add(card.picture);
    open = [];

    const score = { moves, seconds };
    if (won && isBetter(score, best)) {
      best = score;
      saveBest(label, pairs, score);
    }
  }
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <div class="flex flex-wrap gap-4">
    <p>Moves: {moves}</p>
    <p>Time: {formatSeconds(seconds)}</p>
    <p>
      Best: {best ? `${best.moves} moves in ${formatSeconds(best.seconds)}` : '–'}
    </p>
  </div>
  <button type="button" class="btn preset-tonal" onclick={newGame}>New game</button>
  <div class="grid grid-cols-6 gap-2 sm:grid-cols-8">
    {#each cards as card, index (card.id)}
      {@const matched = found.has(card.picture)}
      {@const shown = matched || open.includes(card)}
      <button
        type="button"
        class={['bg-primary-500 aspect-square overflow-hidden rounded', { 'opacity-50': matched }]}
        aria-label={shown ? undefined : `Card ${index + 1}`}
        disabled={!dealt || shown}
        onclick={() => turn(card)}
      >
        {#if shown}
          <img
            class="size-full object-cover"
            src={pictureUrl(card.picture)}
            alt="Picture {card.picture}"
          />
        {/if}
      </button>
    {/each}
  </div>
  {#if won}
    <p role="status">All {pairs} pairs found!</p>
  {/if}
</section>
