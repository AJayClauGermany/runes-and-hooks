'use client';

import { playMorse, toMorse } from '@repo/exercises/day-07';
import { useEffect, useState } from 'react';

export interface Day07Props {
  label?: string;
  initialText?: string;
}

export function Day07({ label = 'React', initialText = 'Hello World' }: Day07Props) {
  const [message, setMessage] = useState(initialText);
  const [playing, setPlaying] = useState(false);
  const morse = toMorse(message);

  // `playMorse` returns what stops it, which is just what an effect's cleanup is for.
  useEffect(() => {
    if (!playing) return;
    return playMorse(morse, () => setPlaying(false));
  }, [playing, morse]);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      <label className="label">
        <span className="label-text">Message</span>
        <input
          className="input"
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            setPlaying(false);
          }}
        />
      </label>
      <output className="block min-h-8 break-words font-mono text-xl">{morse}</output>
      <button
        type="button"
        className="btn preset-filled-primary-500"
        disabled={!morse}
        onClick={() => setPlaying(!playing)}
      >
        {playing ? 'Stop' : 'Play'}
      </button>
    </section>
  );
}
