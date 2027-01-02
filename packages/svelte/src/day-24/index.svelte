<script lang="ts">
  import { formatNumber } from '@repo/exercises/data';
  import {
    formatClock,
    getFlight,
    landing,
    linesThrough,
    sleighAt,
    speeds,
    takeoff,
    tiles,
    type Destination,
  } from '@repo/exercises/day-24';
  import 'leaflet/dist/leaflet.css';
  import { onMount } from 'svelte';
  import type { Action } from 'svelte/action';
  import Snowfall from '../day-14/Snowfall.svelte';

  interface Props {
    label?: string;
    interval?: number;
  }

  const minute = 60_000;

  let { label = 'Svelte', interval = 100 }: Props = $props();

  // Raw, because the flight is long and nothing in it changes.
  let flight = $state.raw<Destination[]>([]);
  let time = $state(0);
  let playing = $state(false);
  let speed = $state<number>(60);

  const start = $derived(takeoff(flight));
  const end = $derived(landing(flight));
  const ended = $derived(time >= end);
  const running = $derived(playing && !ended);
  const sleigh = $derived(sleighAt(flight, time));
  const last = $derived(sleigh?.last ?? 0);

  const route = $derived(linesThrough(flight.slice(0, last + 1)));

  // Pending until the component is in a browser, so the server renders the loading text.
  let loading = $state<Promise<void>>(new Promise(() => {}));
  let leaflet: typeof import('leaflet');

  async function load(signal: AbortSignal) {
    // Leaflet touches `window` when it is imported, so that cannot happen on the server.
    const [library, stops] = await Promise.all([import('leaflet'), getFlight(signal)]);
    leaflet = library.default;
    flight = stops;
    time = takeoff(stops);
    playing = true;
  }

  onMount(() => {
    const controller = new AbortController();
    loading = load(controller.signal);
    return () => controller.abort();
  });

  $effect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      // A speed of 60 minutes a second is 60 minutes of flight for each 1000 ms.
      time = Math.min(time + speed * minute * (interval / 1000), end);
    }, interval);
    return () => clearInterval(timer);
  });

  function toggle() {
    if (ended) {
      time = start;
      playing = true;
    } else {
      playing = !playing;
    }
  }

  // It runs when the element is there, which is after Leaflet and the flight have loaded.
  const showMap: Action = (element) => {
    if (!sleigh) return;
    const map = leaflet.map(element).setView(sleigh.location, 2);
    leaflet.tileLayer(tiles.url, { attribution: tiles.attribution }).addTo(map);
    const line = leaflet.polyline([], { interactive: false }).addTo(map);
    const icon = leaflet.divIcon({ html: '🎅', className: 'text-3xl', iconSize: [36, 36] });
    const santa = leaflet
      .marker(sleigh.location, { icon, interactive: false, keyboard: false })
      .addTo(map);

    $effect(() => {
      line.setLatLngs(route);
    });
    $effect(() => {
      if (!sleigh) return;
      santa.setLatLng(sleigh.location);
      // Moves the map only when Santa would leave it.
      map.panInside(sleigh.location, { padding: [40, 40], animate: false });
    });
    return { destroy: () => map.remove() };
  };
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#await loading}
    <p role="status">Loading…</p>
  {:then}
    {@const stop = sleigh?.next ?? flight[last]}
    <div class="relative isolate">
      <div class="h-80 rounded" use:showMap></div>
      <!-- Above Leaflet's map, which has 400, and below its buttons and links, which have 1000. -->
      <div class="pointer-events-none absolute inset-0 z-[500]">
        <Snowfall count={30} />
      </div>
    </div>

    <div class="flex items-center justify-between">
      <output class="text-2xl">{formatClock(time)}</output>
      <button type="button" class="btn preset-filled-primary-500" onclick={toggle}>
        {ended ? 'Replay' : playing ? 'Pause' : 'Play'}
      </button>
    </div>
    {#if stop}
      <p>{sleigh?.next ? 'On the way to' : 'In'} {stop.city}, {stop.region}</p>
    {/if}
    <p>Presents delivered: {formatNumber(flight[last]?.presentsDelivered ?? 0)}</p>

    <label class="label">
      <span class="label-text">Time</span>
      <input type="range" class="w-full" min={start} max={end} step={minute} bind:value={time} />
    </label>
    <label class="label">
      <span class="label-text">Speed</span>
      <select class="select" bind:value={speed}>
        {#each speeds as minutes (minutes)}
          <option value={minutes}>{minutes} minutes a second</option>
        {/each}
      </select>
    </label>
  {:catch}
    <p role="alert">Could not load the data.</p>
  {/await}
</section>
