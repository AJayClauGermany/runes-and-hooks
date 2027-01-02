<script lang="ts">
  import {
    average,
    chartPoints,
    getHeartRate,
    historyLength,
    periods,
  } from '@repo/exercises/day-04';

  interface Props {
    label?: string;
    interval?: number;
  }

  let { label = 'Svelte', interval = 1000 }: Props = $props();

  let readings = $state<number[]>([]);
  let failed = $state(false);
  let period = $state<number>(periods[0]);

  $effect(() => {
    const controller = new AbortController();
    let busy = false;

    async function read() {
      if (busy) return;
      busy = true;
      try {
        const rate = await getHeartRate(controller.signal);
        readings.push(rate);
        if (readings.length > historyLength) readings.shift();
        failed = false;
      } catch {
        failed = !controller.signal.aborted;
      } finally {
        busy = false;
      }
    }

    read();
    const timer = setInterval(read, interval);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  });
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#if failed}
    <p role="alert">Could not load the data.</p>
  {/if}
  {#if readings.length}
    <p class="text-4xl">
      <span aria-hidden="true">❤️</span> <output>{readings.at(-1)}</output> bpm
    </p>
    <label class="label">
      <span class="label-text">Average over</span>
      <select class="select" bind:value={period}>
        {#each periods as seconds (seconds)}
          <option value={seconds}>{seconds} seconds</option>
        {/each}
      </select>
    </label>
    <p>Average: {average(readings, period)} bpm</p>
    <svg
      viewBox="0 0 300 100"
      role="img"
      aria-label="Heart rate over the last minute"
      class="text-error-500 w-full"
    >
      <polyline fill="none" stroke="currentColor" stroke-width="2" points={chartPoints(readings)} />
    </svg>
  {:else if !failed}
    <p role="status">Loading…</p>
  {/if}
</section>
