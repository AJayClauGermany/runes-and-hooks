import { dataUrl, getJson } from './data';

export type TaskType = 'CREATED_TOY' | 'WRAPPED_PRESENT';

export interface Task {
  elf: string;
  task: TaskType;
  minutesTaken: number;
  date: string;
}

export const getTasks = (signal?: AbortSignal) => getJson<Task[]>(dataUrl(5), signal);

/** The feed's day is over, so it is replayed: this is the minute of the day it starts at. */
export const firstMinute = 8 * 60;
export const lastMinute = 24 * 60;

const minuteOf = (task: Task) => {
  const date = new Date(task.date);
  return date.getUTCHours() * 60 + date.getUTCMinutes();
};

export const elvesIn = (tasks: readonly Task[]) =>
  [...new Set(tasks.map((task) => task.elf))].sort();

/** What was done by `minute`, by everyone or, if `elf` is not empty, by one elf. */
export const tasksBy = (tasks: readonly Task[], minute: number, elf = '') =>
  tasks.filter((task) => minuteOf(task) <= minute && (!elf || task.elf === elf));

export function summarise(tasks: readonly Task[], minute: number) {
  const of = (type: TaskType) => {
    const done = tasks.filter(({ task }) => task === type);
    const minutes = done.reduce((sum, { minutesTaken }) => sum + minutesTaken, 0);
    return {
      count: done.length,
      perHour: minute ? Math.round((done.length / (minute / 60)) * 10) / 10 : 0,
      averageMinutes: done.length ? Math.round((minutes / done.length) * 10) / 10 : 0,
    };
  };
  const perHour = Array.from({ length: 24 }, () => 0);
  for (const task of tasks) perHour[Math.floor(minuteOf(task) / 60)]! += 1;
  return { toys: of('CREATED_TOY'), presents: of('WRAPPED_PRESENT'), hours: perHour };
}

/** 485 is 08:05. */
export const formatMinute = (minute: number) =>
  `${String(Math.floor(minute / 60) % 24).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
