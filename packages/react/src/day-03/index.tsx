'use client';

import {
  capacity,
  formatWeight,
  getPresents,
  totalWeight,
  type Present,
} from '@repo/exercises/day-03';
import { Progress } from '@skeletonlabs/skeleton-react';
import { useEffect, useState } from 'react';

export interface Day03Props {
  label?: string;
}

export function Day03({ label = 'React' }: Day03Props) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [presents, setPresents] = useState<Present[]>([]);
  const [loadedIds, setLoadedIds] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => {
    const controller = new AbortController();
    getPresents(controller.signal)
      .then((found) => {
        setPresents(found);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('failed');
      });
    return () => controller.abort();
  }, []);

  function setLoaded(id: number, loaded: boolean) {
    setLoadedIds((current) => {
      const next = new Set(current);
      if (loaded) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  const total = totalWeight(presents.filter((present) => loadedIds.has(present.id)));
  const percent = Math.min(Math.round((total / capacity) * 100), 100);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      {status === 'loading' && <p role="status">Loading…</p>}
      {status === 'failed' && <p role="alert">Could not load the data.</p>}
      {status === 'ready' && (
        <>
          <p>
            {formatWeight(total)} of {formatWeight(capacity)}, {loadedIds.size}{' '}
            {loadedIds.size === 1 ? 'present' : 'presents'}
          </p>
          <Progress value={percent} max={100}>
            {percent}%
          </Progress>
          {total > capacity && (
            <p role="alert" className="text-error-500">
              Too heavy by {formatWeight(total - capacity)}
            </p>
          )}
          <button
            type="button"
            className="btn preset-tonal"
            disabled={loadedIds.size === 0}
            onClick={() => setLoadedIds(new Set())}
          >
            Unload everything
          </button>
          <ul className="max-h-64 overflow-y-auto">
            {presents.map((present) => (
              <li key={present.id}>
                <label className="flex items-center gap-2 py-1">
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={loadedIds.has(present.id)}
                    onChange={(event) => setLoaded(present.id, event.target.checked)}
                  />
                  <span className="flex-1">{present.name}</span>
                  <span>{formatWeight(present.weight)}</span>
                </label>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
