'use client';

import { formatMoney, percentSpent, totalCost, type Purchase } from '@repo/exercises/day-17';
import { Progress } from '@skeletonlabs/skeleton-react';
import { useState } from 'react';

export interface Day17Props {
  label?: string;
  initialBudget?: number;
}

export function Day17({ label = 'React', initialBudget = 100 }: Day17Props) {
  const [budget, setBudget] = useState(initialBudget);
  const [purchases, setPurchases] = useState<Purchase[]>([]);

  const spent = totalCost(purchases);
  const left = budget - spent;
  const percent = percentSpent(spent, budget);

  // React clears the form once its action is done, also after a blank name.
  function addPurchase(form: FormData) {
    const name = String(form.get('name')).trim();
    const cost = Number(form.get('cost'));
    if (!name) return;
    setPurchases((current) => [...current, { id: (current.at(-1)?.id ?? 0) + 1, name, cost }]);
  }

  function removePurchase(id: number) {
    setPurchases((current) => current.filter((purchase) => purchase.id !== id));
  }

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      <label className="label">
        <span className="label-text">Budget</span>
        {/* Uncontrolled, so that it can be empty for a moment while another number is typed. */}
        <input
          type="number"
          className="input"
          min={0}
          step={0.01}
          defaultValue={initialBudget}
          onChange={(event) => setBudget(Math.max(Number(event.target.value), 0))}
        />
      </label>
      <form action={addPurchase} className="flex flex-wrap items-end gap-2">
        <label className="label flex-1">
          <span className="label-text">Gift</span>
          <input className="input" name="name" required />
        </label>
        <label className="label flex-1">
          <span className="label-text">Cost</span>
          <input type="number" className="input" name="cost" min={0.01} step={0.01} required />
        </label>
        <button className="btn preset-filled-primary-500">Add</button>
      </form>
      <dl className="grid grid-cols-2 gap-4">
        <div>
          <dt>Spent</dt>
          <dd className="text-xl">{formatMoney(spent)}</dd>
        </div>
        <div>
          <dt>Left</dt>
          <dd className={`text-xl ${left < 0 ? 'text-error-500' : ''}`}>{formatMoney(left)}</dd>
        </div>
      </dl>
      <Progress value={percent} max={100}>
        {percent}%
      </Progress>
      {left < 0 && (
        <p role="alert" className="text-error-500">
          Over budget by {formatMoney(-left)}
        </p>
      )}
      {purchases.length === 0 ? (
        <p>No gifts yet.</p>
      ) : (
        <ul className="divide-surface-500/30 divide-y">
          {purchases.map(({ id, name, cost }) => (
            <li key={id} className="flex items-center gap-2 py-2">
              <span className="flex-1">{name}</span>
              <span>{formatMoney(cost)}</span>
              <button
                type="button"
                className="btn btn-sm preset-tonal"
                aria-label={`Remove ${name}`}
                onClick={() => removePurchase(id)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
