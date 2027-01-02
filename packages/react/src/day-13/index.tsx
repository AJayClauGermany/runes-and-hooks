'use client';

import { formatNumber } from '@repo/exercises/data';
import { formatWeight, type Present } from '@repo/exercises/day-03';
import { averageLoad, getAllPresents, planDeliveries, type Delivery } from '@repo/exercises/day-13';
import { useDeferredValue, useEffect, useState } from 'react';

export interface Day13Props {
  label?: string;
}

export function Day13({ label = 'React' }: Day13Props) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [presents, setPresents] = useState<Present[]>([]);
  const [capacity, setCapacity] = useState(100);
  // The slider moves at once, and the plan follows when React has the time for it.
  const plannedCapacity = useDeferredValue(capacity);

  useEffect(() => {
    const controller = new AbortController();
    getAllPresents(controller.signal)
      .then((loaded) => {
        setPresents(loaded);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('failed');
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      {status === 'loading' && <p role="status">Loading…</p>}
      {status === 'failed' && <p role="alert">Could not load the data.</p>}
      {status === 'ready' && (
        <>
          <label className="label">
            <span className="label-text">Sleigh capacity: {capacity} kg</span>
            <input
              type="range"
              className="w-full"
              min={20}
              max={200}
              step={10}
              value={capacity}
              onChange={(event) => setCapacity(Number(event.target.value))}
            />
          </label>
          <Plan presents={presents} capacity={plannedCapacity} />
        </>
      )}
    </section>
  );
}

interface PlanProps {
  presents: Present[];
  capacity: number;
}

function Plan({ presents, capacity }: PlanProps) {
  const deliveries = planDeliveries(presents, capacity);

  return (
    <>
      <dl className="grid grid-cols-3 gap-4">
        <Figure name="Deliveries" value={formatNumber(deliveries.length)} />
        <Figure name="Presents" value={formatNumber(presents.length)} />
        <Figure name="Average load" value={formatWeight(averageLoad(deliveries))} />
      </dl>
      {/* The key starts again from the first delivery for each capacity. */}
      <Deliveries key={capacity} deliveries={deliveries} />
    </>
  );
}

/** Keeps which delivery is shown to itself, so that the next one does not need a new plan. */
function Deliveries({ deliveries }: { deliveries: Delivery[] }) {
  const [index, setIndex] = useState(0);
  const delivery = deliveries[index];

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className="btn preset-tonal"
          disabled={index === 0}
          onClick={() => setIndex((current) => current - 1)}
        >
          Previous
        </button>
        <p>
          Delivery {formatNumber(index + 1)} of {formatNumber(deliveries.length)}
        </p>
        <button
          type="button"
          className="btn preset-tonal"
          disabled={index >= deliveries.length - 1}
          onClick={() => setIndex((current) => current + 1)}
        >
          Next
        </button>
      </div>
      {delivery && (
        <>
          <p>{formatWeight(delivery.weight)}</p>
          <ul className="max-h-64 overflow-y-auto">
            {delivery.presents.map((present) => (
              <li key={present.id} className="flex gap-2 py-1">
                <span className="flex-1">{present.name}</span>
                <span>{formatWeight(present.weight)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function Figure({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd className="text-xl">{value}</dd>
    </div>
  );
}
