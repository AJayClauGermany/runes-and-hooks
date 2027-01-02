<script lang="ts">
  import { getChildren, verdict, type Child, type Verdict } from '@repo/exercises/day-01';
  import { onMount } from 'svelte';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  let children = $state<Child[]>([]);
  let show = $state<Verdict | 'all'>('all');
  let name = $state('');
  let tally = $state(0);

  const shown = $derived(
    children.filter((child) => show === 'all' || verdict(child.tally) === show),
  );
  const nice = $derived(children.filter((child) => verdict(child.tally) === 'nice').length);

  // Pending until the component is in a browser, so the server renders the loading text.
  let loading = $state<Promise<void>>(new Promise(() => {}));

  async function load(signal: AbortSignal) {
    children = await getChildren(signal);
  }

  onMount(() => {
    const controller = new AbortController();
    loading = load(controller.signal);
    return () => controller.abort();
  });

  function add(event: SubmitEvent) {
    event.preventDefault();
    // Nobody is ever removed, so the length is an id that is not taken.
    if (name.trim()) children.unshift({ id: children.length, name: name.trim(), tally });
    name = '';
    tally = 0;
  }
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#await loading}
    <p role="status">Loading…</p>
  {:then}
    <form class="flex flex-wrap items-end gap-2" onsubmit={add}>
      <label class="label flex-1">
        <span class="label-text">Name</span>
        <input class="input" required bind:value={name} />
      </label>
      <label class="label flex-1">
        <span class="label-text">Tally</span>
        <input class="input" type="number" required bind:value={tally} />
      </label>
      <button class="btn preset-filled-primary-500">Add</button>
    </form>

    <label class="label">
      <span class="label-text">Show</span>
      <select class="select" bind:value={show}>
        <option value="all">All</option>
        <option value="naughty">Naughty</option>
        <option value="nice">Nice</option>
      </select>
    </label>

    <p>{nice} nice, {children.length - nice} naughty</p>

    <ul class="divide-surface-500/30 max-h-64 divide-y overflow-y-auto">
      {#each shown as child (child.id)}
        {@const isNice = verdict(child.tally) === 'nice'}
        <li class="flex items-center gap-2 py-2">
          <span class="flex-1">{child.name}</span>
          <span>{child.tally}</span>
          <span class={['badge', isNice ? 'preset-filled-success-500' : 'preset-filled-error-500']}>
            {isNice ? 'nice' : 'naughty'}
          </span>
          <button
            type="button"
            class="btn btn-sm preset-tonal"
            aria-label="Bad deed by {child.name}"
            onclick={() => child.tally--}
          >
            −
          </button>
          <button
            type="button"
            class="btn btn-sm preset-tonal"
            aria-label="Good deed by {child.name}"
            onclick={() => child.tally++}
          >
            +
          </button>
        </li>
      {/each}
    </ul>
  {:catch}
    <p role="alert">Could not load the data.</p>
  {/await}
</section>
