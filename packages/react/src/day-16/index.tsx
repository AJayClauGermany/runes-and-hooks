'use client';

import {
  getGifts,
  isAt,
  move,
  parseProgram,
  size,
  stacks,
  start,
  type Gift,
  type Position,
} from '@repo/exercises/day-16';
import { useEffect, useReducer, useState, type FormEvent } from 'react';

export interface Day16Props {
  label?: string;
  stepTime?: number;
}

interface Hangar {
  /** The first one is wanted. */
  gifts: Gift[];
  robot: Position;
  /** What is left of the program. */
  steps: Position[];
  fetched: number;
}

type Action =
  | { type: 'loaded'; gifts: Gift[] }
  | { type: 'started'; steps: Position[] }
  | { type: 'stepped' }
  | { type: 'returned' };

function reducer(hangar: Hangar, action: Action): Hangar {
  switch (action.type) {
    case 'loaded':
      return { ...hangar, gifts: action.gifts };
    case 'started':
      return { ...hangar, steps: action.steps };
    case 'returned':
      return { ...hangar, robot: start };
    case 'stepped': {
      const [step, ...steps] = hangar.steps;
      if (!step) return hangar;
      const robot = move(hangar.robot, step);
      const [wanted, ...others] = hangar.gifts;
      if (steps.length === 0 && wanted && isAt(robot, wanted)) {
        return { robot, steps, gifts: others, fetched: hangar.fetched + 1 };
      }
      return { ...hangar, robot, steps };
    }
  }
}

export function Day16({ label = 'React', stepTime = 150 }: Day16Props) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [error, setError] = useState<string>();
  const [{ gifts, robot, steps, fetched }, dispatch] = useReducer(reducer, {
    gifts: [],
    robot: start,
    steps: [],
    fetched: 0,
  });
  const running = steps.length > 0;
  const wanted = gifts[0];

  useEffect(() => {
    const controller = new AbortController();
    getGifts(controller.signal)
      .then((loaded) => {
        dispatch({ type: 'loaded', gifts: loaded });
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('failed');
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => dispatch({ type: 'stepped' }), stepTime);
    return () => clearInterval(timer);
  }, [running, stepTime]);

  // Not a form action, because React would empty the program after it.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const program = parseProgram(String(new FormData(event.currentTarget).get('program')));
    setError(program.error);
    if (program.steps) dispatch({ type: 'started', steps: program.steps });
  }

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      {status === 'loading' && <p role="status">Loading…</p>}
      {status === 'failed' && <p role="alert">Could not load the data.</p>}
      {status === 'ready' && (
        <>
          <svg
            viewBox={`0 0 ${size} ${size}`}
            role="img"
            aria-label={`Hangar, robot at ${robot.x}, ${robot.y}`}
            className="bg-surface-200-800 w-full rounded"
          >
            {stacks(gifts).map(({ x, y, count }) => (
              <rect
                key={`${x},${y}`}
                x={x}
                y={y}
                width="1"
                height="1"
                className="fill-primary-500"
                opacity={Math.min(count / 8, 1)}
              />
            ))}
            {wanted && (
              <circle
                cx={wanted.x + 0.5}
                cy={wanted.y + 0.5}
                r="0.5"
                className="fill-warning-500"
              />
            )}
            <text
              x={robot.x + 0.5}
              y={robot.y + 0.5}
              fontSize="1"
              textAnchor="middle"
              dominantBaseline="central"
            >
              🤖
            </text>
          </svg>
          {wanted && (
            <p>
              Fetch the gift for {wanted.name} at {wanted.x}, {wanted.y}.
            </p>
          )}
          <p>Gifts fetched: {fetched}</p>
          <form onSubmit={handleSubmit}>
            <fieldset className="space-y-4" disabled={running}>
              <label className="label">
                <span className="label-text">Program</span>
                <textarea className="textarea" name="program" placeholder="right 3, down 2" />
              </label>
              {error && <p role="alert">{error}</p>}
              <div className="flex gap-2">
                <button className="btn preset-filled-primary-500">Run</button>
                <button
                  type="button"
                  className="btn preset-tonal"
                  onClick={() => dispatch({ type: 'returned' })}
                >
                  Back to the start
                </button>
              </div>
            </fieldset>
          </form>
        </>
      )}
    </section>
  );
}
