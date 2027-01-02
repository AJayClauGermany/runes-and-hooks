<script lang="ts">
  import {
    capacity,
    formatWeight,
    getPresents,
    totalWeight,
    type Present,
  } from '@repo/exercises/day-03';
  import { Progress } from '@skeletonlabs/skeleton-svelte';
  import { onMount } from 'svelte';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  // Raw, because the group compares presents by identity, and a proxy of one is not the same object.
  let onSleigh = $state.raw<Present[]>([]);

  const total = $derived(totalWeight(onSleigh));
  const percent = $derived(Math.min(100, Math.round((total / capacity) * 100)));

  // Pending until the component is in a browser, so the server renders the loading text.
  let loading = $state<Promise<Present[]>>(new Promise(() => {}));

  onMount(() => {
    const controller = new AbortController();
    loading = getPresents(controller.signal);
    return () => controller.abort();
  });
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#await loading}
    <p role="status">Loading…</p>
  {:then presents}
    <p>
      {formatWeight(total)} of {formatWeight(capacity)},
      {onSleigh.length}
      {onSleigh.length === 1 ? 'present' : 'presents'}
    </p>
    <Progress value={percent} max={100}>
      {percent}%
    </Progress>
    {#if total > capacity}
      <p role="alert" class="text-error-500">Too heavy by {formatWeight(total - capacity)}</p>
    {/if}
    <button
      type="button"
      class="btn preset-tonal"
      disabled={onSleigh.length === 0}
      onclick={() => (onSleigh = [])}
    >
      Unload everything
    </button>
    <ul class="max-h-64 overflow-y-auto">
      {#each presents as present (present.id)}
        <li>
          <label class="flex items-center gap-2 py-1">
            <input type="checkbox" class="checkbox" value={present} bind:group={onSleigh} />
            <span class="flex-1">{present.name}</span>
            <span>{formatWeight(present.weight)}</span>
          </label>
        </li>
      {/each}
    </ul>
  {:catch}
    <p role="alert">Could not load the data.</p>
  {/await}
</section>
