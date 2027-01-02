'use client';

import { average, chartPoints, getHeartRate, historyLength, periods } from '@repo/exercises/day-04';
import { useEffect, useState } from 'react';

export interface Day04Props {
  label?: string;
  interval?: number;
}

export function Day04({ label = 'React', interval = 1000 }: Day04Props) {
  const [readings, setReadings] = useState<number[]>([]);
  const [failed, setFailed] = useState(false);
  const [period, setPeriod] = useState<number>(periods[0]);

  useEffect(() => {
    const controller = new AbortController();
    let waiting = false;

    async function read() {
      if (waiting) return;
      waiting = true;
      try {
        const rate = await getHeartRate(controller.signal);
        setReadings((current) => [...current, rate].slice(-historyLength));
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
      waiting = false;
    }

    read();
    const timer = setInterval(read, interval);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [interval]);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      {failed && <p role="alert">Could not load the data.</p>}
      {!failed && readings.length === 0 && <p role="status">Loading…</p>}
      {readings.length > 0 && (
        <>
          <p className="text-4xl">
            <span aria-hidden="true">❤️</span> <output>{readings.at(-1)}</output> bpm
          </p>
          <label className="label">
            <span className="label-text">Average over</span>
            <select
              className="select"
              value={period}
              onChange={(event) => setPeriod(Number(event.target.value))}
            >
              {periods.map((seconds) => (
                <option key={seconds} value={seconds}>
                  {seconds} seconds
                </option>
              ))}
            </select>
          </label>
          <p>Average: {average(readings, period)} bpm</p>
          <svg
            viewBox="0 0 300 100"
            role="img"
            aria-label="Heart rate over the last minute"
            className="text-error-500 w-full"
          >
            <polyline
              points={chartPoints(readings)}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </>
      )}
    </section>
  );
}
