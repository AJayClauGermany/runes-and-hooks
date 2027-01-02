<script lang="ts">
  import { flakes } from '@repo/exercises/day-14';

  interface Props {
    count?: number;
    speed?: number;
  }

  let { count = 50, speed = 1 }: Props = $props();
</script>

<div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
  {#each flakes(count) as flake, index (index)}
    <div
      class="animate-snowfall absolute inset-y-0 motion-reduce:[animation-play-state:paused]"
      style:left="{flake.left}%"
      style:--drift="{flake.drift}px"
      style:animation-duration="{flake.duration / speed}s"
      style:animation-delay="{flake.delay / speed}s"
    >
      <span
        class="block rounded-full bg-white"
        style:width="{flake.size}px"
        style:height="{flake.size}px"
        style:opacity={flake.opacity}
      ></span>
    </div>
  {/each}
</div>
