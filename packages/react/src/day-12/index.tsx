'use client';

import {
  fonts,
  nudge,
  pictures,
  pictureUrl,
  positionOn,
  type Decoration,
} from '@repo/exercises/day-12';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

export interface Day12Props {
  label?: string;
}

export function Day12({ label = 'React' }: Day12Props) {
  const [message, setMessage] = useState('Merry Christmas!');
  const [font, setFont] = useState<string>(fonts[0].family);
  const [size, setSize] = useState(32);
  const [colour, setColour] = useState('#b91c1c');
  const [decorations, setDecorations] = useState<Decoration[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);

  function add(picture: number) {
    setDecorations((current) => [
      ...current,
      { id: (current.at(-1)?.id ?? 0) + 1, picture, x: 50, y: 50 },
    ]);
  }

  function move(id: number, place: { x: number; y: number }) {
    setDecorations((current) =>
      current.map((decoration) =>
        decoration.id === id ? { ...decoration, ...place } : decoration,
      ),
    );
  }

  function remove(id: number) {
    setDecorations((current) => current.filter((decoration) => decoration.id !== id));
  }

  // The button captures the pointer while it is down, so it also hears of moves outside itself.
  function handlePointerMove(event: PointerEvent<HTMLButtonElement>, id: number) {
    if (!cardRef.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    move(id, positionOn(cardRef.current.getBoundingClientRect(), event.clientX, event.clientY));
  }

  function handleKeyDown(event: KeyboardEvent, decoration: Decoration) {
    const place = nudge(decoration, event.key);
    if (place) {
      move(decoration.id, place);
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      remove(decoration.id);
    } else {
      return;
    }
    // Arrow keys also scroll the page.
    event.preventDefault();
  }

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      <div className="flex flex-wrap gap-2">
        {pictures.map((picture) => (
          <button
            key={picture}
            type="button"
            className="btn-icon preset-tonal size-12"
            aria-label={`Add decoration ${picture}`}
            onClick={() => add(picture)}
          >
            <img className="size-full object-contain" src={pictureUrl(picture)} alt="" />
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label">
          <span className="label-text">Message</span>
          <input
            className="input"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </label>
        <label className="label">
          <span className="label-text">Font</span>
          <select className="select" value={font} onChange={(event) => setFont(event.target.value)}>
            {fonts.map(({ name, family }) => (
              <option key={name} value={family}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="label">
          <span className="label-text">Size</span>
          <input
            type="range"
            className="w-full"
            min={16}
            max={64}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
          />
        </label>
        <label className="label">
          <span className="label-text">Colour</span>
          <input
            type="color"
            className="input"
            value={colour}
            onChange={(event) => setColour(event.target.value)}
          />
        </label>
      </div>
      <div
        ref={cardRef}
        role="group"
        aria-label="Christmas card"
        className="relative aspect-[3/2] touch-none overflow-hidden rounded bg-white"
      >
        <p
          className="pointer-events-none absolute inset-0 grid place-items-center text-center"
          style={{ fontFamily: font, fontSize: size, color: colour }}
        >
          {message}
        </p>
        {decorations.map((decoration, index) => (
          <button
            key={decoration.id}
            type="button"
            className="absolute size-16 -translate-x-1/2 -translate-y-1/2 cursor-grab"
            style={{ left: `${decoration.x}%`, top: `${decoration.y}%` }}
            aria-label={`Decoration ${index + 1}`}
            onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
            onPointerMove={(event) => handlePointerMove(event, decoration.id)}
            onKeyDown={(event) => handleKeyDown(event, decoration)}
          >
            <img
              className="size-full object-contain"
              src={pictureUrl(decoration.picture)}
              alt=""
              draggable={false}
            />
          </button>
        ))}
      </div>
      <button
        type="button"
        className="btn preset-tonal"
        disabled={decorations.length === 0}
        onClick={() => setDecorations([])}
      >
        Clear the card
      </button>
    </section>
  );
}
