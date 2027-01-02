<script lang="ts">
  import {
    describeSky,
    findMe,
    getWeather,
    places,
    sleighAdvice,
    type Place,
    type Weather,
  } from '@repo/exercises/day-21';
  import { onMount } from 'svelte';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  // Raw, so that it can be compared with the places in the list, which are not proxies.
  let place = $state.raw(places[0]!);
  let lost = $state(false);

  // Pending until the component is in a browser, so the server renders the loading text.
  let weather = $state<Promise<Weather>>(new Promise(() => {}));

  // Aborted as soon as something else is chosen, which makes an answer that is still to come void.
  let controller = new AbortController();

  onMount(() => {
    choose(place);
    return () => controller.abort();
  });

  function choose(next: Place) {
    controller.abort();
    controller = new AbortController();
    place = next;
    lost = false;
    weather = getWeather(next, controller.signal);
  }

  async function locate() {
    const { signal } = controller;
    lost = false;
    try {
      const here = await findMe();
      if (!signal.aborted) choose(here);
    } catch {
      if (!signal.aborted) lost = true;
    }
  }
</script>

{#snippet choice(name: string, chosen: boolean, onclick: () => void)}
  <button
    type="button"
    class={['btn', chosen ? 'preset-filled-primary-500' : 'preset-tonal']}
    aria-pressed={chosen}
    {onclick}
  >
    {name}
  </button>
{/snippet}

{#snippet figure(term: string, value: string)}
  <div>
    <dt>{term}</dt>
    <dd class="text-xl">{value}</dd>
  </div>
{/snippet}

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <div class="flex flex-wrap gap-2">
    {#each places as option (option.name)}
      {@render choice(option.name, option === place, () => choose(option))}
    {/each}
    {@render choice('Use my location', !places.includes(place), locate)}
  </div>
  {#if lost}
    <p role="alert">Could not find where you are.</p>
  {/if}

  {#await weather}
    <p role="status">Loading…</p>
  {:then weather}
    {@const sky = describeSky(weather.code)}
    <h3 class="h5">{place.name}</h3>
    <p class="flex items-center gap-4">
      <span class="text-6xl" aria-hidden="true">{sky.emoji}</span>
      {sky.text}
    </p>
    <dl class="grid grid-cols-2 gap-4">
      {@render figure('Temperature', `${weather.temperature} °C`)}
      {@render figure('Feels like', `${weather.feelsLike} °C`)}
      {@render figure('Wind', `${weather.wind} km/h`)}
      {@render figure('Snowfall', `${weather.snowfall} cm`)}
    </dl>
    <p>{sleighAdvice(weather)}</p>
  {:catch}
    <p role="alert">Could not load the data.</p>
  {/await}
</section>
