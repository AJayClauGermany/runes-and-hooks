<script lang="ts">
  import {
    getGifts,
    isAt,
    move,
    parseProgram,
    size,
    stacks,
    start,
    type Gift,
    type Position,
  } from '@repo/exercises/day-16';
  import { onMount } from 'svelte';

  interface Props {
    label?: string;
    stepTime?: number;
  }

  let { label = 'Svelte', stepTime = 150 }: Props = $props();

  // Raw, because the list is long and no gift in it changes.
  let gifts = $state.raw<Gift[]>([]);
  let robot = $state(start);
  let program = $state('');
  let error = $state<string>();
  let fetched = $state(0);
  // The steps that are still to be taken.
  let steps = $state<Position[]>([]);

  const wanted = $derived(gifts[0]);
  const running = $derived(steps.length > 0);

  // Pending until the component is in a browser, so the server renders the loading text.
  let loading = $state<Promise<void>>(new Promise(() => {}));

  async function load(signal: AbortSignal) {
    gifts = await getGifts(signal);
  }

  onMount(() => {
    const controller = new AbortController();
    loading = load(controller.signal);
    return () => controller.abort();
  });

  $effect(() => {
    if (!running) return;
    const timer = setInterval(takeStep, stepTime);
    return () => clearInterval(timer);
  });

  function takeStep() {
    const step = steps.shift();
    if (step) robot = move(robot, step);
    if (!running && wanted && isAt(robot, wanted)) {
      gifts = gifts.slice(1);
      fetched++;
    }
  }

  function run(event: SubmitEvent) {
    event.preventDefault();
    const parsed = parseProgram(program);
    error = parsed.error;
    steps = parsed.steps ?? [];
  }
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#await loading}
    <p role="status">Loading…</p>
  {:then}
    <svg
      viewBox="0 0 {size} {size}"
      role="img"
      aria-label="Hangar, robot at {robot.x}, {robot.y}"
      class="bg-surface-200-800 w-full rounded"
    >
      {#each stacks(gifts) as { x, y, count } (`${x},${y}`)}
        <rect
          {x}
          {y}
          width="1"
          height="1"
          class="fill-primary-500"
          opacity={Math.min(count / 8, 1)}
        />
      {/each}
      {#if wanted}
        <circle cx={wanted.x + 0.5} cy={wanted.y + 0.5} r="0.5" class="fill-warning-500" />
      {/if}
      <text
        x={robot.x + 0.5}
        y={robot.y + 0.5}
        font-size="1"
        text-anchor="middle"
        dominant-baseline="central"
      >
        🤖
      </text>
    </svg>

    {#if wanted}
      <p>Fetch the gift for {wanted.name} at {wanted.x}, {wanted.y}.</p>
    {/if}
    <p>Gifts fetched: {fetched}</p>

    <form onsubmit={run}>
      <fieldset class="space-y-4" disabled={running}>
        <label class="label">
          <span class="label-text">Program</span>
          <textarea class="textarea" placeholder="right 3, down 2" bind:value={program}></textarea>
        </label>
        {#if error}
          <p role="alert">{error}</p>
        {/if}
        <div class="flex gap-2">
          <button class="btn preset-filled-primary-500">Run</button>
          <button type="button" class="btn preset-tonal" onclick={() => (robot = start)}>
            Back to the start
          </button>
        </div>
      </fieldset>
    </form>
  {:catch}
    <p role="alert">Could not load the data.</p>
  {/await}
</section>
