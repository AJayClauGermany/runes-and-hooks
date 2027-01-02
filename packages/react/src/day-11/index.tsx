'use client';

import { elfName, getNames, type NamesList } from '@repo/exercises/day-11';
import { useEffect, useState, type FormEvent } from 'react';

export interface Day11Props {
  label?: string;
}

export function Day11({ label = 'React' }: Day11Props) {
  const [names, setNames] = useState<NamesList>();
  const [failed, setFailed] = useState(false);
  const [human, setHuman] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getNames(controller.signal)
      .then(setNames)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  // Not a form action, because React would empty the input after it.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get('name')).trim();
    if (name) setHuman(name);
  }

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      {!names && !failed && <p role="status">Loading…</p>}
      {failed && <p role="alert">Could not load the data.</p>}
      {names && (
        <>
          <form className="flex flex-wrap items-end gap-2" onSubmit={handleSubmit}>
            <label className="label flex-1">
              <span className="label-text">Human name</span>
              <input className="input" name="name" required />
            </label>
            <button className="btn preset-filled-primary-500">Get my elf name</button>
          </form>
          {human && (
            // A new key makes a new element, which plays the animation again.
            <p key={human} className="animate-pop-in text-center">
              {human}, your elf name is{' '}
              <strong className="block text-3xl">{elfName(human, names)}</strong>
            </p>
          )}
        </>
      )}
    </section>
  );
}
