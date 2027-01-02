import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { tick } from 'svelte';
import { beforeEach, expect, test, vi } from 'vitest';
import Day07 from './index.svelte';

const param = () => ({ value: 0, setTargetAtTime: vi.fn() });

/** Stands in for the browser's sound, and remembers what was played. */
class FakeAudioContext {
  static played: FakeAudioContext[] = [];
  state = 'running';
  currentTime = 0;
  oscillator = {
    frequency: param(),
    connect: (node: unknown) => node,
    start: vi.fn(),
    stop: vi.fn(),
    onended: null as (() => void) | null,
  };

  constructor() {
    FakeAudioContext.played.push(this);
  }
  createOscillator() {
    return this.oscillator;
  }
  createGain() {
    return { gain: param(), connect: vi.fn() };
  }
  async close() {
    this.state = 'closed';
  }
}

const { played } = FakeAudioContext;

beforeEach(() => {
  played.length = 0;
  vi.stubGlobal('AudioContext', FakeAudioContext);
});

const code = () => document.querySelector('output')?.textContent;

test('translates while typing', async () => {
  const user = userEvent.setup();
  render(Day07, { initialText: 'SOS' });
  expect(code()).toBe('... --- ...');

  const message = screen.getByLabelText('Message');
  await user.type(message, ' e');
  expect(code()).toBe('... --- ... / .');

  await user.clear(message);
  expect(code()).toBe('');
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Play' }).disabled).toBe(true);
});

test('plays, until the sound ends or is stopped', async () => {
  const user = userEvent.setup();
  render(Day07);
  await user.click(screen.getByRole('button', { name: 'Play' }));
  expect(played).toHaveLength(1);
  played[0]?.oscillator.onended?.();
  await tick();

  await user.click(screen.getByRole('button', { name: 'Play' }));
  expect(played).toHaveLength(2);
  expect(played[1]?.state).toBe('running');
  await user.click(screen.getByRole('button', { name: 'Stop' }));
  expect(played[1]?.state).toBe('closed');
  expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
});

test('stops when the message changes', async () => {
  const user = userEvent.setup();
  render(Day07);
  await user.click(screen.getByRole('button', { name: 'Play' }));
  await user.type(screen.getByLabelText('Message'), '!');
  expect(played).toHaveLength(1);
  expect(played[0]?.state).toBe('closed');
  expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
});

test('stops when it goes away', async () => {
  const user = userEvent.setup();
  const { unmount } = render(Day07);
  await user.click(screen.getByRole('button', { name: 'Play' }));
  unmount();
  expect(played[0]?.state).toBe('closed');
});
