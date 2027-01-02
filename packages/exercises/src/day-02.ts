const moods = [
  { from: 0, emoji: '😐', text: 'Santa is hungry' },
  { from: 1, emoji: '🙂', text: 'Santa is content' },
  { from: 5, emoji: '😄', text: 'Santa is merry' },
  { from: 10, emoji: '🎅', text: 'Santa is jolly' },
  { from: 20, emoji: '🤢', text: 'Santa needs a lie-down' },
];

export const moodFor = (cookies: number) => moods.findLast((mood) => cookies >= mood.from)!;
