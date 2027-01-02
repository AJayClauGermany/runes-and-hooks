'use client';

import { useEffect, useState } from 'react';
import { Popup } from './Popup';

export interface Day10Props {
  label?: string;
  delay?: number;
  message?: string;
}

export function Day10({
  label = 'React',
  delay = 3000,
  message = 'Merry Christmas and happy holidays!',
}: Day10Props) {
  const [popup, setPopup] = useState<'waiting' | 'open' | 'closed'>('waiting');

  useEffect(() => {
    const timer = setTimeout(() => setPopup('open'), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      <div className="border-surface-500/30 relative h-64 overflow-hidden rounded border p-4">
        <p>A website, minding its own business.</p>
        <Popup open={popup === 'open'} onClose={() => setPopup('closed')}>
          <span className="text-5xl" aria-hidden="true">
            🎅
          </span>
          <p className="flex-1">{message}</p>
        </Popup>
      </div>
      {popup === 'closed' && (
        <button type="button" className="btn preset-tonal" onClick={() => setPopup('open')}>
          Show again
        </button>
      )}
    </section>
  );
}
