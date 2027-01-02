'use client';

import { formatSeconds } from '@repo/exercises/data';
import {
  deal,
  isBetter,
  loadBest,
  openFor,
  pictureUrl,
  saveBest,
  type Card,
  type Score,
} from '@repo/exercises/day-08';
import { useEffect, useState } from 'react';

export interface Day08Props {
  label?: string;
  pairs?: number;
}

interface Game {
  cards: Card[];
  /** One card, or two that differ and are about to close. */
  open: Card[];
  /** The pictures of the pairs that are found. */
  found: number[];
  moves: number;
}

const newGame = (cards: Card[]): Game => ({ cards, open: [], found: [], moves: 0 });

function openCard(game: Game, card: Card): Game {
  const [first] = game.open;
  if (!first) return { ...game, open: [card] };
  const moves = game.moves + 1;
  return first.picture === card.picture
    ? { ...game, moves, open: [], found: [...game.found, card.picture] }
    : { ...game, moves, open: [first, card] };
}

export function Day08({ label = 'React', pairs = 24 }: Day08Props) {
  const [game, setGame] = useState(() => newGame([]));
  const [seconds, setSeconds] = useState(0);
  const [best, setBest] = useState<Score>();

  const finished = game.found.length === pairs;
  const running = !finished && (game.open.length > 0 || game.moves > 0);
  const mismatched = game.open.length === 2;

  // The server cannot shuffle the same way or read the best score, so both wait until here.
  useEffect(() => {
    setGame(newGame(deal(pairs)));
    setSeconds(0);
    setBest(loadBest(label, pairs));
  }, [label, pairs]);

  useEffect(() => {
    if (!running) return;
    const start = Date.now();
    const timer = setInterval(() => {
      setSeconds(Math.round((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!mismatched) return;
    const timer = setTimeout(() => setGame((current) => ({ ...current, open: [] })), openFor);
    return () => clearTimeout(timer);
  }, [mismatched]);

  function handleOpen(card: Card) {
    if (mismatched) return;
    const next = openCard(game, card);
    setGame(next);

    const score = { moves: next.moves, seconds };
    if (next.found.length === pairs && isBetter(score, best)) {
      setBest(score);
      saveBest(label, pairs, score);
    }
  }

  function handleNewGame() {
    setGame(newGame(deal(pairs)));
    setSeconds(0);
  }

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      <div className="flex flex-wrap gap-4">
        <p>Moves: {game.moves}</p>
        <p>Time: {formatSeconds(seconds)}</p>
        <p>Best: {best ? `${best.moves} moves in ${formatSeconds(best.seconds)}` : '–'}</p>
      </div>
      <button type="button" className="btn preset-tonal" onClick={handleNewGame}>
        New game
      </button>
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
        {Array.from({ length: pairs * 2 }, (_, index) => {
          const card = game.cards[index];
          return (
            <CardButton
              key={index}
              position={index + 1}
              card={card}
              isOpen={card !== undefined && game.open.includes(card)}
              isFound={card !== undefined && game.found.includes(card.picture)}
              onOpen={handleOpen}
            />
          );
        })}
      </div>
      {finished && <p role="status">All {pairs} pairs found!</p>}
    </section>
  );
}

interface CardButtonProps {
  position: number;
  /** Undefined until the cards are dealt. */
  card: Card | undefined;
  isOpen: boolean;
  isFound: boolean;
  onOpen: (card: Card) => void;
}

function CardButton({ position, card, isOpen, isFound, onOpen }: CardButtonProps) {
  const faceUp = card && (isOpen || isFound);

  return (
    <button
      type="button"
      className={`bg-primary-500 aspect-square overflow-hidden rounded ${isFound ? 'opacity-50' : ''}`}
      aria-label={faceUp ? undefined : `Card ${position}`}
      disabled={!card || isOpen || isFound}
      onClick={() => card && onOpen(card)}
    >
      {faceUp && (
        <img
          className="size-full object-cover"
          src={pictureUrl(card.picture)}
          alt={`Picture ${card.picture}`}
        />
      )}
    </button>
  );
}
