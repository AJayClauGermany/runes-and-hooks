<script lang="ts">
  import { elfName, getNames, type NamesList } from '@repo/exercises/day-11';
  import { onMount } from 'svelte';
  import { backOut } from 'svelte/easing';
  import { scale } from 'svelte/transition';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  let name = $state('');
  let human = $state('');

  // Pending until the component is in a browser, so the server renders the loading text.
  let loading = $state<Promise<NamesList>>(new Promise(() => {}));

  onMount(() => {
    const controller = new AbortController();
    loading = getNames(controller.signal);
    return () => controller.abort();
  });

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (name.trim()) human = name.trim();
  }
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#await loading}
    <p role="status">Loading…</p>
  {:then names}
    <form class="flex flex-wrap items-end gap-2" onsubmit={submit}>
      <label class="label flex-1">
        <span class="label-text">Human name</span>
        <input class="input" required bind:value={name} />
      </label>
      <button class="btn preset-filled-primary-500">Get my elf name</button>
    </form>
    {#key human}
      {#if human}
        <p class="text-center" in:scale|global={{ easing: backOut }}>
          {human}, your elf name is
          <strong class="block text-3xl">{elfName(human, names)}</strong>
        </p>
      {/if}
    {/key}
  {:catch}
    <p role="alert">Could not load the data.</p>
  {/await}
</section>
