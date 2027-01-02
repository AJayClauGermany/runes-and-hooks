<script lang="ts">
  import { nextChristmas, timeUntil } from '@repo/exercises/day-09';
  import { onMount } from 'svelte';

  interface Props {
    label?: string;
    target?: Date;
  }

  let { label = 'Svelte', target }: Props = $props();

  // The server must not read the clock, so both wait for the browser.
  let christmas = $state(new Date(0));
  let now = $state<Date>();

  const end = $derived(target ?? christmas);
  const parts = $derived(timeUntil(end, now ?? end));
  const arrived = $derived(now !== undefined && now >= end);

  onMount(() => {
    let timer: ReturnType<typeof setTimeout>;

    // Each tick waits for the next whole second that is left, so late ticks do not add up.
    function tick() {
      now = new Date();
      const left = end.getTime() - now.getTime();
      if (left > 0) timer = setTimeout(tick, left % 1000 || 1000);
    }

    christmas = nextChristmas(new Date());
    tick();
    return () => clearTimeout(timer);
  });
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  {#if arrived}
    <p>Merry Christmas! 🎄</p>
  {:else}
    <div role="timer" class="grid grid-cols-4 gap-2 text-center">
      {#each parts as { unit, value } (unit)}
        <div class="card preset-tonal py-2">
          <div class="text-2xl tabular-nums sm:text-3xl">{now ? value : '–'}</div>
          <div class="text-xs sm:text-base">{unit}</div>
        </div>
      {/each}
    </div>
  {/if}
</section>
