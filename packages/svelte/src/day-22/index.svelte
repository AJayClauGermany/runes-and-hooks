<script lang="ts">
  import { downloadSvg, snowflake, snowflakeFileName } from '@repo/exercises/day-22';

  interface Props {
    label?: string;
    initialName?: string;
  }

  let { label = 'Svelte', initialName = 'Svelte Bot' }: Props = $props();

  let name = $state(initialName);
  let svg = $state<SVGSVGElement>();

  const isBlank = $derived(!name.trim());
  const flake = $derived(snowflake(name));

  function download() {
    if (svg) downloadSvg(svg, snowflakeFileName(name));
  }
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <label class="label">
    <span class="label-text">Name</span>
    <input class="input" bind:value={name} />
  </label>
  {#if isBlank}
    <p>Type a name.</p>
  {:else}
    <svg
      viewBox="-100 -100 200 200"
      role="img"
      aria-label="Snowflake for {name}"
      xmlns="http://www.w3.org/2000/svg"
      class="mx-auto size-64"
      bind:this={svg}
    >
      {#each flake.rotations as rotation (rotation)}
        <path
          d={flake.arm}
          transform="rotate({rotation})"
          fill="none"
          stroke="hsl({flake.hue} 70% 60%)"
          stroke-width="4"
          stroke-linecap="round"
        />
      {/each}
    </svg>
  {/if}
  <button type="button" class="btn preset-filled-primary-500" disabled={isBlank} onclick={download}>
    Download SVG
  </button>
</section>
