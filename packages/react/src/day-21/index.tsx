'use client';

import {
  describeSky,
  findMe,
  getWeather,
  places,
  sleighAdvice,
  type Place,
  type Weather,
} from '@repo/exercises/day-21';
import { useEffect, useRef, useState } from 'react';

export interface Day21Props {
  label?: string;
}

export function Day21({ label = 'React' }: Day21Props) {
  // Each choice has a number, so that the same place can be asked for again.
  const [{ id, place }, setChoice] = useState({ id: 0, place: places[0]! });
  const [refused, setRefused] = useState(false);
  const lastId = useRef(0);

  function choose(chosen: Place) {
    lastId.current += 1;
    setChoice({ id: lastId.current, place: chosen });
    setRefused(false);
  }

  async function chooseMyLocation() {
    const myId = ++lastId.current;
    setRefused(false);
    try {
      const here = await findMe();
      // Finding someone takes a while, and they may have chosen another place since.
      if (myId === lastId.current) setChoice({ id: myId, place: here });
    } catch {
      if (myId === lastId.current) setRefused(true);
    }
  }

  return (
    <section className="card preset-filled-surface-100-900 space-y-4 p-6">
      <h2 className="h4">{label}</h2>
      <div className="flex flex-wrap gap-2">
        {places.map((option) => (
          <PlaceButton
            key={option.name}
            name={option.name}
            isChosen={option === place}
            onChoose={() => choose(option)}
          />
        ))}
        <PlaceButton
          name="Use my location"
          isChosen={!places.includes(place)}
          onChoose={chooseMyLocation}
        />
      </div>
      {refused && <p role="alert">Could not find where you are.</p>}
      {/* The key gives each choice a component of its own, which takes its request with it. */}
      <WeatherAt key={id} place={place} />
    </section>
  );
}

interface PlaceButtonProps {
  name: string;
  isChosen: boolean;
  onChoose: () => void;
}

function PlaceButton({ name, isChosen, onChoose }: PlaceButtonProps) {
  return (
    <button
      type="button"
      className={`btn ${isChosen ? 'preset-filled-primary-500' : 'preset-tonal'}`}
      aria-pressed={isChosen}
      onClick={onChoose}
    >
      {name}
    </button>
  );
}

function WeatherAt({ place }: { place: Place }) {
  const [weather, setWeather] = useState<Weather>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getWeather(place, controller.signal)
      .then(setWeather)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [place]);

  if (!weather) {
    return failed ? <p role="alert">Could not load the data.</p> : <p role="status">Loading…</p>;
  }

  const sky = describeSky(weather.code);

  return (
    <>
      <h3 className="h5">{place.name}</h3>
      <p className="flex items-center gap-4">
        <span className="text-6xl" aria-hidden="true">
          {sky.emoji}
        </span>
        {sky.text}
      </p>
      <dl className="grid grid-cols-2 gap-4">
        <Reading name="Temperature" value={`${weather.temperature} °C`} />
        <Reading name="Feels like" value={`${weather.feelsLike} °C`} />
        <Reading name="Wind" value={`${weather.wind} km/h`} />
        <Reading name="Snowfall" value={`${weather.snowfall} cm`} />
      </dl>
      <p>{sleighAdvice(weather)}</p>
    </>
  );
}

function Reading({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd className="text-xl">{value}</dd>
    </div>
  );
}
