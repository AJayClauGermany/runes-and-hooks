<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fly } from 'svelte/transition';

  interface Props {
    open: boolean;
    onclose: () => void;
    children: Snippet;
  }

  let { open, onclose, children }: Props = $props();

  // The dialog does not take the focus. It hears the key as it bubbles up from the button.
  function keydown(event: KeyboardEvent) {
    if (event.key === 'Escape') onclose();
  }
</script>

{#if open}
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    role="dialog"
    aria-label="A greeting from Santa"
    class="card preset-filled-primary-500 absolute inset-x-4 bottom-4 flex items-center gap-4 p-4"
    onkeydown={keydown}
    transition:fly={{ y: 100 }}
  >
    {@render children()}
    <button type="button" class="btn preset-tonal" onclick={onclose}>Close</button>
  </div>
{/if}
