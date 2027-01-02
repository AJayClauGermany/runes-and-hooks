<script lang="ts">
  import { formatNumber } from '@repo/exercises/data';
  import { formatWeight, type Present } from '@repo/exercises/day-03';
  import { averageLoad, getAllPresents, planDeliveries } from '@repo/exercises/day-13';
  import { onMount } from 'svelte';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  // Raw, because there are 10,000 of them and none changes.
  let presents = $state.raw<Present[]>([]);
  let capacity = $state(100);
  let index = $state(0);

  const deliveries = $derived(planDeliveries(presents, capacity));
  const delivery = $derived(deliveries[index]);

  // Pending until the component is in a browser, so the server renders the loading text.
  let loading = $state<Promise<void>>(new Promise(() => {}));

  async function load(signal: AbortSignal) {
    presents = await getAllPresents(signal);
  }

  onMount(() => {
    const controller = new AbortController();
    loading = load(controller.signal);
    return () => controller.abort();
  });
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#await loading}
    <p role="status">Loading…</p>
  {:then}
    <label class="label">
      <span class="label-text">Sleigh capacity: {capacity} kg</span>
      <input
        type="range"
        class="w-full"
        min="20"
        max="200"
        step="10"
        bind:value={
          () => capacity,
          (kilograms) => {
            capacity = kilograms;
            index = 0;
          }
        }
      />
    </label>

    <dl class="grid grid-cols-3 gap-4">
      <div>
        <dt>Deliveries</dt>
        <dd class="text-xl">{formatNumber(deliveries.length)}</dd>
      </div>
      <div>
        <dt>Presents</dt>
        <dd class="text-xl">{formatNumber(presents.length)}</dd>
      </div>
      <div>
        <dt>Average load</dt>
        <dd class="text-xl">{formatWeight(averageLoad(deliveries))}</dd>
      </div>
    </dl>

    <div class="flex items-center justify-between gap-2">
      <button type="button" class="btn preset-tonal" disabled={index === 0} onclick={() => index--}>
        Previous
      </button>
      <p>Delivery {formatNumber(index + 1)} of {formatNumber(deliveries.length)}</p>
      <button
        type="button"
        class="btn preset-tonal"
        disabled={index >= deliveries.length - 1}
        onclick={() => index++}
      >
        Next
      </button>
    </div>

    {#if delivery}
      <p>{formatWeight(delivery.weight)}</p>
      <ul class="max-h-64 overflow-y-auto">
        {#each delivery.presents as present (present.id)}
          <li class="flex gap-2 py-1">
            <span class="flex-1">{present.name}</span>
            <span>{formatWeight(present.weight)}</span>
          </li>
        {/each}
      </ul>
    {/if}
  {:catch}
    <p role="alert">Could not load the data.</p>
  {/await}
</section>
