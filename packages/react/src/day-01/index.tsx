'use client';

import { getChildren, verdict, type Child, type Verdict } from '@repo/exercises/day-01';
import { useEffect, useState } from 'react';

export interface Day01Props {
  label?: string;
}

export function Day01({ label = 'React' }: Day01Props) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [children, setChildren] = useState<Child[]>([]);
  const [show, setShow] = useState<'all' | Verdict>('all');

  useEffect(() => {
    const controller = new AbortController();
    getChildren(controller.signal)
      .then((loaded) => {
        setChildren(loaded);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('failed');
      });
    return () => controller.abort();
  }, []);

  // React clears the form once its action is done.
  function addChild(form: FormData) {
    const name = String(form.get('name')).trim();
    const tally = Number(form.get('tally'));
    if (!name) return;
    // Nobody is ever removed, so the length is an id that is not taken.
    setChildren((current) => [{ id: current.length, name, tally }, ...current]);
  }

  function changeTally(id: number, change: number) {
    setChildren((current) =>
      current.map((child) => (child.id === id ? { ...child, tally: child.tally + change } : child)),
    );
  }

  const nice = children.filter((child) => verdict(child.tally) === 'nice').length;
  const shown = children.filter((child) => show === 'all' || verdict(child.tally) === show);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      {status === 'loading' && <p role="status">Loading…</p>}
      {status === 'failed' && <p role="alert">Could not load the data.</p>}
      {status === 'ready' && (
        <>
          <form action={addChild} className="flex flex-wrap items-end gap-2">
            <label className="label flex-1">
              <span className="label-text">Name</span>
              <input className="input" name="name" required />
            </label>
            <label className="label flex-1">
              <span className="label-text">Tally</span>
              <input className="input" name="tally" type="number" defaultValue={0} required />
            </label>
            <button className="btn preset-filled-primary-500">Add</button>
          </form>
          <label className="label">
            <span className="label-text">Show</span>
            <select
              className="select"
              value={show}
              onChange={(event) => setShow(event.target.value as 'all' | Verdict)}
            >
              <option value="all">All</option>
              <option value="naughty">Naughty</option>
              <option value="nice">Nice</option>
            </select>
          </label>
          <p>
            {nice} nice, {children.length - nice} naughty
          </p>
          <ul className="divide-surface-500/30 max-h-64 divide-y overflow-y-auto">
            {shown.map((child) => (
              <ChildRow
                key={child.id}
                child={child}
                onDeed={(change) => changeTally(child.id, change)}
              />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

interface ChildRowProps {
  child: Child;
  onDeed: (change: number) => void;
}

function ChildRow({ child, onDeed }: ChildRowProps) {
  const { name, tally } = child;
  const isNice = verdict(tally) === 'nice';

  return (
    <li className="flex items-center gap-2 py-2">
      <span className="flex-1">{name}</span>
      <span>{tally}</span>
      <span className={`badge ${isNice ? 'preset-filled-success-500' : 'preset-filled-error-500'}`}>
        {isNice ? 'nice' : 'naughty'}
      </span>
      <button
        type="button"
        className="btn btn-sm preset-tonal"
        aria-label={`Bad deed by ${name}`}
        onClick={() => onDeed(-1)}
      >
        −
      </button>
      <button
        type="button"
        className="btn btn-sm preset-tonal"
        aria-label={`Good deed by ${name}`}
        onClick={() => onDeed(1)}
      >
        +
      </button>
    </li>
  );
}
