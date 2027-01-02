'use client';

import {
  elvesIn,
  firstMinute,
  formatMinute,
  getTasks,
  lastMinute,
  summarise,
  tasksBy,
  type Task,
} from '@repo/exercises/day-05';
import { useEffect, useState } from 'react';

export interface Day05Props {
  label?: string;
  interval?: number;
}

export function Day05({ label = 'React', interval = 100 }: Day05Props) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    getTasks(controller.signal)
      .then((loaded) => {
        setTasks(loaded);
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
      {status === 'ready' && <Dashboard tasks={tasks} interval={interval} />}
    </section>
  );
}

interface DashboardProps {
  tasks: Task[];
  interval: number;
}

/** Mounted once there are tasks, so its clock starts then. */
function Dashboard({ tasks, interval }: DashboardProps) {
  const [minute, setMinute] = useState(firstMinute);
  const [playing, setPlaying] = useState(true);
  const [elf, setElf] = useState('');

  const ended = minute === lastMinute;
  const ticking = playing && !ended;

  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => {
      setMinute((current) => Math.min(current + 1, lastMinute));
    }, interval);
    return () => clearInterval(timer);
  }, [ticking, interval]);

  function replay() {
    setMinute(firstMinute);
    setPlaying(true);
  }

  const { toys, presents, hours } = summarise(tasksBy(tasks, minute, elf), minute);
  const busiest = Math.max(...hours, 1);

  return (
    <>
      <div className="flex items-center justify-between">
        <output className="text-2xl">{formatMinute(minute)}</output>
        {ended ? (
          <button type="button" className="btn preset-filled-primary-500" onClick={replay}>
            Replay
          </button>
        ) : (
          <button
            type="button"
            className="btn preset-filled-primary-500"
            onClick={() => setPlaying(!playing)}
          >
            {playing ? 'Pause' : 'Play'}
          </button>
        )}
      </div>
      <label className="label">
        <span className="label-text">Time</span>
        <input
          type="range"
          className="w-full"
          min={0}
          max={lastMinute}
          value={minute}
          onChange={(event) => setMinute(Number(event.target.value))}
        />
      </label>
      <label className="label">
        <span className="label-text">Elf</span>
        <select className="select" value={elf} onChange={(event) => setElf(event.target.value)}>
          <option value="">Everyone</option>
          {elvesIn(tasks).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-4">
        <Total title="Toys made" {...toys} />
        <Total title="Presents wrapped" {...presents} />
      </div>
      <div role="img" aria-label="Tasks done in each hour" className="flex h-24 items-end gap-px">
        {hours.map((count, hour) => (
          <div
            key={hour}
            className="bg-primary-500 flex-1"
            style={{ height: `${(count / busiest) * 100}%` }}
          />
        ))}
      </div>
    </>
  );
}

interface TotalProps {
  title: string;
  count: number;
  perHour: number;
  averageMinutes: number;
}

function Total({ title, count, perHour, averageMinutes }: TotalProps) {
  return (
    <div>
      <h3 className="h6">{title}</h3>
      <p className="text-3xl">{count}</p>
      <p>{perHour} an hour</p>
      <p>{averageMinutes} minutes each</p>
    </div>
  );
}
