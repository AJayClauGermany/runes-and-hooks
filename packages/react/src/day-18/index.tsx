'use client';

import { getQuestions, type Answer, type Question } from '@repo/exercises/day-18';
import { useEffect, useState } from 'react';

export interface Day18Props {
  label?: string;
}

export function Day18({ label = 'React' }: Day18Props) {
  const [round, setRound] = useState(1);

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      {/* A new key makes a new quiz, which loads its own questions and starts from nothing. */}
      <Quiz key={round} onAgain={() => setRound((current) => current + 1)} />
    </section>
  );
}

function Quiz({ onAgain }: { onAgain: () => void }) {
  const [questions, setQuestions] = useState<Question[]>();
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [choice, setChoice] = useState<Answer>();

  useEffect(() => {
    const controller = new AbortController();
    getQuestions(controller.signal)
      .then(setQuestions)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  if (failed) return <p role="alert">Could not load the data.</p>;
  if (!questions) return <p role="status">Loading…</p>;

  const question = questions[index];
  if (!question) {
    return (
      <>
        <p>
          You got {score} of {questions.length}.
        </p>
        <button type="button" className="btn preset-filled-primary-500" onClick={onAgain}>
          Play again
        </button>
      </>
    );
  }

  function choose(answer: Answer) {
    setChoice(answer);
    if (answer.correct) setScore((current) => current + 1);
  }

  function goOn() {
    setChoice(undefined);
    setIndex((current) => current + 1);
  }

  function presetFor(answer: Answer) {
    if (choice && answer.correct) return 'preset-filled-success-500';
    return answer === choice ? 'preset-filled-error-500' : 'preset-tonal';
  }

  return (
    <>
      <div className="flex justify-between">
        <p>
          Question {index + 1} of {questions.length}
        </p>
        <p>Score: {score}</p>
      </div>
      <h3 className="h5">{question.question}</h3>
      <div className="grid gap-2">
        {question.answers.map((answer) => (
          <button
            key={answer.text}
            type="button"
            className={`btn whitespace-normal ${presetFor(answer)}`}
            disabled={choice !== undefined}
            onClick={() => choose(answer)}
          >
            {answer.text}
          </button>
        ))}
      </div>
      {choice && (
        <>
          <p role="status">
            {choice.correct
              ? 'Right!'
              : `Wrong: it is ${question.answers.find(({ correct }) => correct)?.text}.`}
          </p>
          <button type="button" className="btn preset-filled-primary-500" onClick={goOn}>
            {index + 1 < questions.length ? 'Next question' : 'See the result'}
          </button>
        </>
      )}
    </>
  );
}
