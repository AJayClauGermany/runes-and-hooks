import { afterEach, expect, test, vi } from 'vitest';
import { dataUrl, seeded, shuffle } from './data';
import { moodFor } from './day-02';
import { totalWeight } from './day-03';
import { average, chartPoints } from './day-04';
import { formatMinute, summarise, tasksBy, type Task } from './day-05';
import { addTap, beatsPerMinute } from './day-06';
import { beeps, playMorse, toMorse } from './day-07';
import { deal, isBetter } from './day-08';
import { nextChristmas, timeUntil } from './day-09';
import { elfName } from './day-11';
import { nudge } from './day-12';
import { averageLoad, planDeliveries } from './day-13';
import { flakes } from './day-14';
import { move, parseProgram, stacks } from './day-16';
import { percentSpent, totalCost } from './day-17';
import { layLights } from './day-19';
import { pickOther, splitJoke } from './day-20';
import { snowflake, snowflakeFileName } from './day-22';
import { sendPost, timeOf } from './day-23';
import { landing, linesThrough, sleighAt, type Destination } from './day-24';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

test('data: addresses and shuffling', () => {
  expect(dataUrl(23)).toBe('https://advent.sveltesociety.dev/data/2023/day-twenty-three.json');
  expect(dataUrl(8, '/3.png')).toBe('https://advent.sveltesociety.dev/data/2023/day-eight/3.png');
  expect(shuffle([1, 2, 3, 4], seeded(1)).sort()).toEqual([1, 2, 3, 4]);
});

test('day 2: the mood follows the cookies', () => {
  expect(moodFor(0).text).toBe('Santa is hungry');
  expect(moodFor(9).text).toBe('Santa is merry');
});

test('day 3: weights add up without float noise', () => {
  expect(totalWeight([{ weight: 0.1 }, { weight: 0.2 }])).toBe(0.3);
});

test('day 4: averages and the chart', () => {
  expect(average([1, 60, 70], 2)).toBe(65);
  expect(average([], 10)).toBe(0);
  expect(chartPoints([40, 140])).toMatch(/,100\.0 300\.0,0\.0$/);
});

test('day 5: the replay counts only what is done', () => {
  const task = (elf: string, time: string, task: Task['task'] = 'CREATED_TOY'): Task => ({
    elf,
    task,
    minutesTaken: 10,
    date: `2023-12-05T${time}:00.000Z`,
  });
  const tasks = [task('A', '01:00'), task('B', '01:30'), task('A', '03:00', 'WRAPPED_PRESENT')];
  expect(tasksBy(tasks, 120)).toHaveLength(2);
  expect(tasksBy(tasks, 120, 'A')).toHaveLength(1);
  const summary = summarise(tasksBy(tasks, 120), 120);
  expect(summary.toys).toEqual({ count: 2, perHour: 1, averageMinutes: 10 });
  expect(summary.hours[1]).toBe(2);
  expect(formatMinute(485)).toBe('08:05');
});

test('day 6: half a second between taps is 120 beats a minute', () => {
  const taps = [0, 500, 1000].reduce<number[]>(addTap, []);
  expect(beatsPerMinute(taps)).toBe(120);
  expect(addTap(taps, 9000)).toEqual([9000]);
  expect(beatsPerMinute([0])).toBeUndefined();
  expect(addTap([500], 500)).toEqual([500]);
});

test('day 7: Morse code and its timing', () => {
  expect(toMorse(' Hello  World! ')).toBe('.... . .-.. .-.. --- / .-- --- .-. .-.. -..');
  expect(beeps('.- . / .')).toEqual([
    { start: 0, length: 1 },
    { start: 2, length: 3 },
    { start: 8, length: 1 },
    { start: 16, length: 1 },
  ]);
});

test('day 7: the sound stops once, however often it is asked to', () => {
  const close = vi.fn(async () => {});
  const oscillator = {
    frequency: {},
    connect: (node: unknown) => node,
    start() {},
    stop() {},
    onended: null as (() => void) | null,
  };
  const gain = { gain: { setTargetAtTime() {} }, connect() {} };
  const context = {
    currentTime: 0,
    close,
    createOscillator: () => oscillator,
    createGain: () => gain,
  };
  vi.stubGlobal('AudioContext', function () {
    return context;
  });
  const onEnd = vi.fn();

  const stopEarly = playMorse('.-', onEnd);
  stopEarly();
  stopEarly();
  expect(close).toHaveBeenCalledTimes(1);
  expect(oscillator.onended).toBeNull();
  expect(onEnd).not.toHaveBeenCalled();

  const stopLate = playMorse('.-', onEnd);
  oscillator.onended!();
  stopLate();
  expect(close).toHaveBeenCalledTimes(2);
  expect(onEnd).toHaveBeenCalledTimes(1);
});

test('day 8: pairs, and the better score', () => {
  const pictures = deal(3).map((card) => card.picture);
  expect(pictures.sort()).toEqual([1, 1, 2, 2, 3, 3]);
  expect(isBetter({ moves: 5, seconds: 9 }, { moves: 5, seconds: 10 })).toBe(true);
  expect(isBetter({ moves: 6, seconds: 1 }, { moves: 5, seconds: 10 })).toBe(false);
});

test('day 9: the countdown, and the year after', () => {
  expect(nextChristmas(new Date(2024, 11, 25)).getFullYear()).toBe(2025);
  const left = timeUntil(new Date(2024, 11, 25), new Date(2024, 11, 23, 22, 58, 57));
  expect(left.map(({ value }) => value)).toEqual([1, 1, 1, 3]);
});

test('day 11: a name keeps its elf name', () => {
  const names = { firstNames: ['A', 'B', 'C'], lastNames: ['D', 'E', 'F'] };
  expect(elfName(' Rich ', names)).toBe(elfName('rich', names));
});

test('day 12: arrow keys move, and stop at the edge', () => {
  expect(nudge({ x: 1, y: 50 }, 'ArrowLeft')).toEqual({ x: 0, y: 50 });
  expect(nudge({ x: 1, y: 50 }, 'a')).toBeUndefined();
});

test('day 13: no sleigh is over its capacity and no present is lost', () => {
  const random = seeded(3);
  const presents = Array.from({ length: 500 }, (_, id) => ({
    id,
    name: '',
    weight: Math.round((3 + random() * 5) * 100) / 100,
  }));
  const plan = planDeliveries(presents, 100);
  expect(plan.flatMap((delivery) => delivery.presents)).toHaveLength(500);
  expect(plan.every(({ weight }) => weight <= 100)).toBe(true);
  expect(plan.length).toBe(Math.ceil(totalWeight(presents) / 100));
  expect(averageLoad(plan)).toBeGreaterThan(90);
});

test('day 14: the same snow every time', () => {
  expect(flakes(20)).toEqual(flakes(20));
  expect(flakes(20).slice(0, 5)).toEqual(flakes(5));
});

test('day 16: programs, walls and stacks', () => {
  expect(parseProgram('right 2, Down').steps).toHaveLength(3);
  expect(parseProgram('jump').error).toContain('jump');
  expect(parseProgram(' ').error).toBeTruthy();
  expect(move({ x: 0, y: 20 }, { x: -1, y: 0 })).toEqual({ x: 0, y: 20 });
  const gift = { name: '', x: 3, y: 4 };
  expect(
    stacks([
      { ...gift, id: 0 },
      { ...gift, id: 1 },
    ]),
  ).toEqual([{ x: 3, y: 4, count: 2 }]);
});

test('day 17: what is spent', () => {
  const costs = [0.1, 0.2].map((cost, id) => ({ id, name: 'Gift', cost }));
  expect(totalCost(costs)).toBe(0.3);
  expect(percentSpent(1, 3)).toBe(33);
  expect(percentSpent(4, 3)).toBe(100);
  expect(percentSpent(1, 0)).toBe(100);
  expect(percentSpent(0, 0)).toBe(0);
});

test('day 19: a chase lights up in order', () => {
  expect(layLights(4, ['r', 'g'], 'chase').map(({ delay }) => delay)).toEqual([0, 0.25, 0.5, 0.75]);
});

test('day 20: jokes split at the question, and never repeat', () => {
  expect(splitJoke('Why? Because.')).toEqual({ question: 'Why?', punchline: 'Because.' });
  for (let i = 0; i < 20; i++) expect(pickOther(3, 1)).not.toBe(1);
});

test('day 22: a name keeps its snowflake', () => {
  expect(snowflake('Ada')).toEqual(snowflake(' ada '));
  expect(snowflake('Ada').arm).not.toBe(snowflake('Bob').arm);
  expect(snowflakeFileName('Ada L.')).toBe('snowflake-ada-l-.svg');
});

test('day 23: a post has the local time, in the form of the feed', async () => {
  vi.stubEnv('TZ', 'America/New_York');
  vi.useFakeTimers({ now: new Date('2024-12-25T02:05:07Z') });
  const sending = sendPost('Hello', 0);
  await vi.runAllTimersAsync();
  const post = await sending;
  expect(post.timestamp).toBe('2024-12-24T21:05:07');
  expect(timeOf(post)).toBe('21:05');
});

test('day 23: a post that is too long is refused', async () => {
  await expect(sendPost('x'.repeat(141), 0)).rejects.toThrow('140');
});

test('day 24: Santa flies the short way round', () => {
  const stop = (id: string, arrival: number, departure: number | null, lng: number) =>
    ({ id, arrival, departure, location: { lat: 0, lng } }) as Destination;
  const flight = [stop('a', 0, 100, 170), stop('b', 200, 300, -170), stop('c', 400, null, 0)];
  expect(sleighAt(flight, 50)).toMatchObject({ last: 0, next: undefined });
  expect(sleighAt(flight, 175)).toMatchObject({ next: { id: 'b' }, location: { lng: -175 } });
  expect(sleighAt(flight, landing(flight))).toMatchObject({ last: 2, next: undefined });
  expect(sleighAt([], 0)).toBeUndefined();
});

test('day 24: the route goes over the edge of the map, and not back across it', () => {
  const through = (...lngs: number[]) =>
    linesThrough(lngs.map((lng) => ({ location: { lat: 1, lng } }) as Destination)).map((line) =>
      line.map(({ lng }) => lng),
    );
  expect(through()).toEqual([]);
  expect(through(0)).toEqual([[0]]);
  expect(through(0, 90, 170)).toEqual([[0, 90, 170]]);
  expect(through(170, -170, 160)).toEqual([
    [170, 190],
    [-190, -170, -200],
    [190, 160],
  ]);
});
