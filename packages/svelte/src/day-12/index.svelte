<script lang="ts">
  import {
    fonts,
    nudge,
    pictures,
    pictureUrl,
    positionOn,
    type Decoration,
  } from '@repo/exercises/day-12';

  interface Props {
    label?: string;
  }

  let { label = 'Svelte' }: Props = $props();

  let message = $state('Merry Christmas!');
  let font = $state<string>(fonts[0].family);
  let size = $state(32);
  let colour = $state('#b91c1c');

  let decorations = $state<Decoration[]>([]);
  let nextId = 0;
  let card: HTMLElement;

  function add(picture: number) {
    decorations.push({ id: nextId++, picture, x: 50, y: 50 });
  }

  function grab(event: PointerEvent & { currentTarget: HTMLElement }) {
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function drag(event: PointerEvent & { currentTarget: HTMLElement }, decoration: Decoration) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    Object.assign(
      decoration,
      positionOn(card.getBoundingClientRect(), event.clientX, event.clientY),
    );
  }

  function keydown(event: KeyboardEvent, decoration: Decoration) {
    const moved = nudge(decoration, event.key);
    if (moved) {
      Object.assign(decoration, moved);
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      decorations.splice(decorations.indexOf(decoration), 1);
    } else {
      return;
    }
    // Arrow keys also scroll the page.
    event.preventDefault();
  }
</script>

<section class="card preset-filled-surface-100-900 space-y-4 p-6">
  <h2 class="h4">{label}</h2>
  <div class="flex flex-wrap gap-2">
    {#each pictures as picture (picture)}
      <button
        type="button"
        class="btn-icon preset-tonal size-12"
        aria-label="Add decoration {picture}"
        onclick={() => add(picture)}
      >
        <img src={pictureUrl(picture)} alt="" class="size-full object-contain" />
      </button>
    {/each}
  </div>

  <div class="grid gap-4 sm:grid-cols-2">
    <label class="label">
      <span class="label-text">Message</span>
      <input class="input" bind:value={message} />
    </label>
    <label class="label">
      <span class="label-text">Font</span>
      <select class="select" bind:value={font}>
        {#each fonts as { name, family } (name)}
          <option value={family}>{name}</option>
        {/each}
      </select>
    </label>
    <label class="label">
      <span class="label-text">Size</span>
      <input type="range" class="w-full" min="16" max="64" bind:value={size} />
    </label>
    <label class="label">
      <span class="label-text">Colour</span>
      <input type="color" class="input" bind:value={colour} />
    </label>
  </div>

  <div
    role="group"
    aria-label="Christmas card"
    class="relative aspect-[3/2] touch-none overflow-hidden rounded bg-white"
    bind:this={card}
  >
    <p
      class="pointer-events-none absolute inset-0 grid place-items-center text-center"
      style:font-family={font}
      style:font-size="{size}px"
      style:color={colour}
    >
      {message}
    </p>
    {#each decorations as decoration, index (decoration.id)}
      <button
        type="button"
        class="absolute size-16 -translate-x-1/2 -translate-y-1/2 cursor-grab"
        style:left="{decoration.x}%"
        style:top="{decoration.y}%"
        aria-label="Decoration {index + 1}"
        onpointerdown={grab}
        onpointermove={(event) => drag(event, decoration)}
        onkeydown={(event) => keydown(event, decoration)}
      >
        <img
          src={pictureUrl(decoration.picture)}
          alt=""
          class="size-full object-contain"
          draggable="false"
        />
      </button>
    {/each}
  </div>

  <button
    type="button"
    class="btn preset-tonal"
    disabled={decorations.length === 0}
    onclick={() => (decorations = [])}
  >
    Clear the card
  </button>
</section>
