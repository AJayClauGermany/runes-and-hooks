const codes: Record<string, string> = Object.fromEntries(
  (
    'A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. ' +
    'S... T- U..- V...- W.-- X-..- Y-.-- Z--.. 0----- 1.---- 2..--- 3...-- 4....- 5..... 6-.... ' +
    '7--... 8---.. 9----.'
  )
    .split(' ')
    .map((entry) => [entry[0]!, entry.slice(1)]),
);

/** Characters that have no code are left out. */
export const toMorse = (text: string) =>
  text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) =>
      Array.from(word, (letter) => codes[letter])
        .filter(Boolean)
        .join(' '),
    )
    .filter(Boolean)
    .join(' / ');

/** When each beep starts and how long it lasts, in units of one dot. */
export function beeps(morse: string) {
  const result: { start: number; length: number }[] = [];
  let time = 0;
  for (const symbol of morse) {
    if (symbol === '.' || symbol === '-') {
      const length = symbol === '.' ? 1 : 3;
      result.push({ start: time, length });
      time += length + 1;
    } else {
      // A letter's gap is 3 and a word's is 7: each symbol has left 1, and ` / ` comes through as 3.
      time += 2;
    }
  }
  return result;
}

const dot = 0.08;

/** Plays the code aloud. Returns what stops it, at any moment; `onEnd` is then not called. */
export function playMorse(morse: string, onEnd: () => void) {
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const schedule = beeps(morse);
  const last = schedule.at(-1);
  gain.gain.value = 0;
  oscillator.frequency.value = 600;
  oscillator.connect(gain).connect(context.destination);
  const begin = context.currentTime + 0.05;
  for (const { start, length } of schedule) {
    gain.gain.setTargetAtTime(0.3, begin + start * dot, 0.004);
    gain.gain.setTargetAtTime(0, begin + (start + length) * dot, 0.004);
  }
  // Closing twice is an error, and `state` still says "running" while the first is under way.
  let stopped = false;
  function stop() {
    if (stopped) return;
    stopped = true;
    oscillator.onended = null;
    void context.close();
  }
  oscillator.onended = () => {
    stop();
    onEnd();
  };
  oscillator.start();
  oscillator.stop(begin + (last ? last.start + last.length + 1 : 0) * dot);
  return stop;
}
