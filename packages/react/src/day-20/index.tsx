'use client';

import { getJokes, pickOther, splitJoke } from '@repo/exercises/day-20';
import { useEffect, useState } from 'react';

export interface Day20Props {
  label?: string;
}

export function Day20({ label = 'React' }: Day20Props) {
  const [jokes, setJokes] = useState<string[]>();
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState<number>();

  useEffect(() => {
    const controller = new AbortController();
    getJokes(controller.signal)
      .then(setJokes)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  const joke = index === undefined ? undefined : jokes?.[index];

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      {!jokes && !failed && <p role="status">Loading…</p>}
      {failed && <p role="alert">Could not load the data.</p>}
      {jokes && (
        <>
          <button
            type="button"
            className="btn preset-filled-primary-500"
            onClick={() => setIndex(pickOther(jokes.length, index))}
          >
            Pull a cracker
          </button>
          {/* The key starts each joke afresh: its punchline is hidden and the last voice stops. */}
          {joke && <Joke key={index} joke={joke} />}
        </>
      )}
    </section>
  );
}

function Joke({ joke }: { joke: string }) {
  const { question, punchline } = splitJoke(joke);
  const [revealed, setRevealed] = useState(!question);
  // Safe to ask while rendering, because there is no joke until a button is pressed in a browser.
  const canSpeak = 'speechSynthesis' in window;

  useEffect(() => {
    if (!canSpeak) return;
    return () => speechSynthesis.cancel();
  }, [canSpeak]);

  function readAloud() {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(revealed ? joke : question));
  }

  return (
    <>
      {question && <p className="text-xl">{question}</p>}
      {revealed && <p>{punchline}</p>}
      <div className="flex gap-2">
        {!revealed && (
          <button type="button" className="btn preset-tonal" onClick={() => setRevealed(true)}>
            Why?
          </button>
        )}
        {canSpeak && (
          <button type="button" className="btn preset-tonal" onClick={readAloud}>
            Read it aloud
          </button>
        )}
      </div>
    </>
  );
}
