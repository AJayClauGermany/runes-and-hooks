<script lang="ts">
  import { layLights, palettes, patterns, type Pattern } from '@repo/exercises/day-19';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  let palette = $state<(typeof palettes)[number]>(palettes[0]);
  let pattern = $state<Pattern>('steady');
  let count = $state(20);
  let cycle = $state(2);
  let brightness = $state(100);
  let on = $state(true);

  const lights = $derived(layLights(count, palette.colours, pattern));
  const animated = $derived(on && pattern !== 'steady');
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <div class="grid gap-4 sm:grid-cols-2">
    <label class="label">
      <span class="label-text">Colours</span>
      <select class="select" bind:value={palette}>
        {#each palettes as option (option.name)}
          <option value={option}>{option.name}</option>
        {/each}
      </select>
    </label>
    <label class="label">
      <span class="label-text">Pattern</span>
      <select class="select" bind:value={pattern}>
        {#each patterns as option (option)}
          <option>{option}</option>
        {/each}
      </select>
    </label>
    <label class="label">
      <span class="label-text">Lights: {count}</span>
      <input type="range" class="w-full" min="5" max="50" bind:value={count} />
    </label>
    <label class="label">
      <span class="label-text">Cycle: {cycle} s</span>
      <input type="range" class="w-full" min="0.5" max="5" step="0.5" bind:value={cycle} />
    </label>
    <label class="label">
      <span class="label-text">Brightness: {brightness}%</span>
      <input type="range" class="w-full" min="10" max="100" step="10" bind:value={brightness} />
    </label>
  </div>
  <button type="button" class="btn preset-filled-primary-500" onclick={() => (on = !on)}>
    {on ? 'Turn off' : 'Turn on'}
  </button>

  <div role="img" aria-label="String of lights" class="relative h-40 rounded bg-slate-900">
    <div style:opacity={brightness / 100}>
      <!-- An animation starts with its element, so new elements make all the lights start together. -->
      {#key count}
        {#each lights as { colour, x, y, delay }, index (index)}
          <span
            class={[
              'absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full',
              { 'animate-glow motion-reduce:animate-none': animated },
            ]}
            style:left="{x}%"
            style:top="{y}%"
            style:background-color={colour}
            style:box-shadow={on ? `0 0 1rem ${colour}` : null}
            style:opacity={on ? null : 0.2}
            style:animation-duration={animated ? `${cycle}s` : null}
            style:animation-delay={animated ? `${-delay * cycle}s` : null}
          ></span>
        {/each}
      {/key}
    </div>
  </div>
</section>
