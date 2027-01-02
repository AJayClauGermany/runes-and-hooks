import { fileURLToPath } from 'node:url';
import { contentPath, skeleton } from '@skeletonlabs/skeleton/plugin';
import * as themes from '@skeletonlabs/skeleton/themes';
import type { Config } from 'tailwindcss';

const local = (glob: string) => fileURLToPath(new URL(glob, import.meta.url));

/** Where class names are used by the React exercises and by Skeleton's React components. */
export const reactContent = [local('../react/src/**/*.tsx'), contentPath(import.meta.url, 'react')];

/** Where class names are used by the Svelte exercises and by Skeleton's Svelte components. */
export const svelteContent = [
  local('../svelte/src/**/*.svelte'),
  contentPath(import.meta.url, 'svelte'),
];

/** Shared by all four sites, so that a visual difference comes from the framework. */
export const preset = {
  content: [],
  darkMode: 'media',
  theme: {
    extend: {
      // Here, and not in a component's styles, so that both frameworks animate with the same classes.
      // Each exercise sets the duration and the delay.
      keyframes: {
        'pop-in': { from: { transform: 'scale(0)' }, '70%': { transform: 'scale(1.2)' } },
        'rise-in': { from: { transform: 'translateY(1rem)', opacity: '0' } },
        snowfall: {
          from: { transform: 'translate(0, -10%)' },
          to: { transform: 'translate(var(--drift, 0), 110%)' },
        },
        glow: { '0%, 45%': { opacity: '1' }, '55%, 95%': { opacity: '0.15' } },
      },
      animation: {
        'pop-in': 'pop-in 300ms ease-out',
        'rise-in': 'rise-in 300ms ease-out',
        snowfall: 'snowfall linear infinite',
        glow: 'glow linear infinite',
      },
    },
  },
  plugins: [skeleton({ themes: [themes.cerberus] })],
} satisfies Config;
