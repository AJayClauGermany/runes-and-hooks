/** The midnight that ends Christmas Eve, in the visitor's own time zone. */
export function nextChristmas(now: Date) {
  const christmas = new Date(now.getFullYear(), 11, 25);
  return christmas > now ? christmas : new Date(now.getFullYear() + 1, 11, 25);
}

export function timeUntil(target: Date, now: Date) {
  const seconds = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 1000));
  return [
    { unit: 'days', value: Math.floor(seconds / 86_400) },
    { unit: 'hours', value: Math.floor(seconds / 3600) % 24 },
    { unit: 'minutes', value: Math.floor(seconds / 60) % 60 },
    { unit: 'seconds', value: seconds % 60 },
  ];
}
