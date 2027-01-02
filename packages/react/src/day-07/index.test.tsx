import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Day07 } from '.';

/** As much of the Web Audio API as playing needs. jsdom has none of it. */
class FakeAudioContext {
  static all: FakeAudioContext[] = [];
  currentTime = 0;
  state = 'running';
  destination = {};
  oscillator = {
    frequency: { value: 0 },
    onended: null as null | (() => void),
    connect: (node: unknown) => node,
    start: vi.fn(),
    stop: vi.fn(),
  };
  constructor() {
    FakeAudioContext.all.push(this);
  }
  createOscillator() {
    return this.oscillator;
  }
  createGain() {
    return { gain: { value: 0, setTargetAtTime: vi.fn() }, connect: (node: unknown) => node };
  }
  async close() {
    this.state = 'closed';
  }
}

beforeEach(() => {
  FakeAudioContext.all = [];
  vi.stubGlobal('AudioContext', FakeAudioContext);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const sounds = () => FakeAudioContext.all.map((context) => context.state);
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });

test('translates the message while it is typed', async () => {
  const user = userEvent.setup();
  render(<Day07 initialText="SOS" />);
  expect(screen.getByRole('status').textContent).toBe('... --- ...');

  const message = screen.getByLabelText('Message');
  await user.type(message, ' e');
  expect(screen.getByRole('status').textContent).toBe('... --- ... / .');

  await user.clear(message);
  expect(button('Play').disabled).toBe(true);
});

test('plays the code to its end', async () => {
  const user = userEvent.setup();
  render(<Day07 />);
  await user.click(button('Play'));
  expect(sounds()).toEqual(['running']);

  act(() => FakeAudioContext.all[0]!.oscillator.onended!());
  expect(button('Play')).toBeTruthy();
  expect(sounds()).toEqual(['closed']);
});

test('stops when asked, and when the message changes', async () => {
  const user = userEvent.setup();
  render(<Day07 />);
  await user.click(button('Play'));
  await user.click(button('Stop'));
  expect(sounds()).toEqual(['closed']);

  await user.click(button('Play'));
  await user.type(screen.getByLabelText('Message'), '!');
  expect(button('Play')).toBeTruthy();
  expect(sounds()).toEqual(['closed', 'closed']);
});

test('stops when it goes away', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<Day07 />);
  await user.click(button('Play'));
  unmount();
  expect(sounds()).toEqual(['closed']);
});
