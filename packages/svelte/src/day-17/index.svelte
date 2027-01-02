<script lang="ts">
  import { formatMoney, percentSpent, totalCost, type Purchase } from '@repo/exercises/day-17';
  import { Progress } from '@skeletonlabs/skeleton-svelte';

  interface Props {
    label?: string;
    initialBudget?: number;
  }

  let { label = 'Svelte', initialBudget = 100 }: Props = $props();

  // Null while the input is empty.
  let typedBudget = $state<number | null>(initialBudget);
  let purchases = $state<Purchase[]>([]);
  let nextId = 0;

  let gift = $state('');
  let cost = $state<number>();

  const budget = $derived(Math.max(typedBudget ?? 0, 0));
  const spent = $derived(totalCost(purchases));
  const left = $derived(budget - spent);
  const percent = $derived(percentSpent(spent, budget));

  function add(event: SubmitEvent) {
    event.preventDefault();
    const name = gift.trim();
    if (name && cost) purchases.push({ id: nextId++, name, cost });
    gift = '';
    cost = undefined;
  }
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <label class="label">
    <span class="label-text">Budget</span>
    <input class="input" type="number" min="0" step="0.01" bind:value={typedBudget} />
  </label>

  <form class="flex flex-wrap items-end gap-2" onsubmit={add}>
    <label class="label flex-1">
      <span class="label-text">Gift</span>
      <input class="input" required bind:value={gift} />
    </label>
    <label class="label flex-1">
      <span class="label-text">Cost</span>
      <input class="input" type="number" min="0.01" step="0.01" required bind:value={cost} />
    </label>
    <button class="btn preset-filled-primary-500">Add</button>
  </form>

  <dl class="grid grid-cols-2 gap-4">
    <div>
      <dt>Spent</dt>
      <dd class="text-xl">{formatMoney(spent)}</dd>
    </div>
    <div>
      <dt>Left</dt>
      <dd class={['text-xl', { 'text-error-500': left < 0 }]}>{formatMoney(left)}</dd>
    </div>
  </dl>
  <Progress value={percent} max={100}>
    {percent}%
  </Progress>
  {#if left < 0}
    <p role="alert" class="text-error-500">Over budget by {formatMoney(-left)}</p>
  {/if}

  {#if purchases.length}
    <ul class="divide-surface-500/30 divide-y">
      {#each purchases as purchase, index (purchase.id)}
        <li class="flex items-center gap-2 py-2">
          <span class="flex-1">{purchase.name}</span>
          <span>{formatMoney(purchase.cost)}</span>
          <button
            type="button"
            class="btn btn-sm preset-tonal"
            aria-label="Remove {purchase.name}"
            onclick={() => purchases.splice(index, 1)}
          >
            ✕
          </button>
        </li>
      {/each}
    </ul>
  {:else}
    <p>No gifts yet.</p>
  {/if}
</section>
