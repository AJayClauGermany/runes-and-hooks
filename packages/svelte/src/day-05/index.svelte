<script lang="ts">
  import {
    elvesIn,
    firstMinute,
    formatMinute,
    getTasks,
    lastMinute,
    summarise,
    tasksBy,
    type Task,
  } from '@repo/exercises/day-05';
  import { onMount } from 'svelte';

  interface Props {
    label?: string;
    interval?: number;
  }

  let { label = 'Svelte', interval = 100 }: Props = $props();

  // Raw, because the feed is long and nothing in it changes.
  let tasks = $state.raw<Task[]>([]);
  let minute = $state(firstMinute);
  let playing = $state(false);
  let elf = $state('');

  const ended = $derived(minute >= lastMinute);
  const running = $derived(playing && !ended);
  const elves = $derived(elvesIn(tasks));
  const summary = $derived(summarise(tasksBy(tasks, minute, elf), minute));
  const busiest = $derived(Math.max(1, ...summary.hours));

  // Pending until the component is in a browser, so the server renders the loading text.
  let loading = $state<Promise<void>>(new Promise(() => {}));

  async function load(signal: AbortSignal) {
    tasks = await getTasks(signal);
    playing = true;
  }

  onMount(() => {
    const controller = new AbortController();
    loading = load(controller.signal);
    return () => controller.abort();
  });

  $effect(() => {
    if (!running) return;
    const timer = setInterval(() => minute++, interval);
    return () => clearInterval(timer);
  });

  function toggle() {
    if (ended) {
      minute = firstMinute;
      playing = true;
    } else {
      playing = !playing;
    }
  }
</script>

{#snippet part(title: string, work: typeof summary.toys)}
  <div>
    <h3 class="h6">{title}</h3>
    <p class="text-3xl">{work.count}</p>
    <p>{work.perHour} an hour</p>
    <p>{work.averageMinutes} minutes each</p>
  </div>
{/snippet}

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#await loading}
    <p role="status">Loading…</p>
  {:then}
    <div class="flex items-center justify-between">
      <output class="text-2xl">{formatMinute(minute)}</output>
      <button type="button" class="btn preset-filled-primary-500" onclick={toggle}>
        {ended ? 'Replay' : playing ? 'Pause' : 'Play'}
      </button>
    </div>
    <label class="label">
      <span class="label-text">Time</span>
      <input type="range" class="w-full" min={0} max={lastMinute} bind:value={minute} />
    </label>
    <label class="label">
      <span class="label-text">Elf</span>
      <select class="select" bind:value={elf}>
        <option value="">Everyone</option>
        {#each elves as name (name)}
          <option>{name}</option>
        {/each}
      </select>
    </label>

    <div class="grid grid-cols-2 gap-4">
      {@render part('Toys made', summary.toys)}
      {@render part('Presents wrapped', summary.presents)}
    </div>

    <div class="flex h-24 items-end gap-px" role="img" aria-label="Tasks done in each hour">
      {#each summary.hours as count, hour (hour)}
        <div class="bg-primary-500 flex-1" style:height="{(count / busiest) * 100}%"></div>
      {/each}
    </div>
  {:catch}
    <p role="alert">Could not load the data.</p>
  {/await}
</section>
