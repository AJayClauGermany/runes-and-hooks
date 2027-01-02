# Runes and hooks

How close did Svelte 5 and React 19 come to each other when they were released? In late 2024, people
said runes made Svelte look like React. This repository checks: the same UI exercises, written
idiomatically in both, with the tools of the time.

The exercises are the 24 challenges of Svelte Society's
[Advent of Svelte 2023](https://advent.sveltesociety.dev/2023). Day 0 is ours, and only proves that
everything is wired up. The other days are added one by one: `ready` in
`packages/exercises/src/index.ts` says which are done.

## Run it

You need Node.js 22 and pnpm 9.15.9, which [Corepack](https://nodejs.org/api/corepack.html) can
provide.

```bash
corepack enable
pnpm install
pnpm dev
```

| Where                 | Address                 | Framework      | Bundler                                 | Shows                                  |
| --------------------- | ----------------------- | -------------- | --------------------------------------- | -------------------------------------- |
| `apps/next`           | <http://localhost:3000> | Next.js 15.5   | Turbopack in dev, webpack for the build | The React exercises                    |
| `apps/sveltekit`      | <http://localhost:5173> | SvelteKit 2.15 | Vite 6                                  | The Svelte exercises                   |
| `apps/docs`           | <http://localhost:4321> | Astro 5.1      | Vite 6                                  | Both as islands, with their source     |
| `apps/compare`        | <http://localhost:3001> | Nuxt 3.21      | Rspack 1.7                              | Both as web components, side by side   |
| `packages/elements-*` |                         | none           | Rolldown beta, and Farm 1.6             | The web components as standalone files |

Other commands: `pnpm build`, `pnpm build:farm`, `pnpm test`, `pnpm lint`, `pnpm check-types` and
`pnpm format`.

## Where things are

- `packages/exercises`: the calendar, which days are ready, and what each day is
  ([SPEC.md](packages/exercises/SPEC.md)). Also each day's types, data loading and plain functions, which
  know nothing of either framework and so are written once.
- `packages/react`, `packages/svelte`: the exercises. Every site uses these; nothing is written twice.
- `packages/elements-react`, `packages/elements-svelte`: the same exercises as custom elements.
- `packages/tailwind-config`: the Skeleton theme and the styles all four sites share.
- `packages/eslint-config`, `packages/typescript-config`: shared settings.

## Add a day

For day 1, with day 0 as the pattern and `packages/exercises/SPEC.md` as the brief:

1. Write `packages/react/src/day-01/index.tsx` and `packages/svelte/src/day-01/index.svelte`, each
   with a test beside it, and add them to `days` in each package's `src/index.ts`.
2. Wrap them as elements in `packages/elements-react/src/day-01.ts` and
   `packages/elements-svelte/src/day-01.svelte`, and import those in each `src/index.ts`.
3. Describe the comparison in `apps/docs/src/content/days/day-01.mdx`.
4. Add `1` to `ready` in `packages/exercises/src/index.ts`. A test fails if either framework lacks a
   day that is ready.

## Deploy to Vercel

Make one Vercel project for each site, all from this repository, with the site's own folder (such as
`apps/docs`) as the Root Directory. Keep the detected settings, and add the environment variable
`ENABLE_EXPERIMENTAL_COREPACK=1` so that Vercel uses the pnpm version in `package.json`. Each site's
`package.json` asks for Node.js 22 itself, because Vercel does not take that from the root one.

## Versions

Each version is the minor release that was current at the end of 2024, at its last patch. They are all
in `pnpm-workspace.yaml`, which is also where a migration to a newer stack would start.

Next.js and Nuxt are the exception, because their 2024 minors have security holes that were never
fixed there and these sites are public. Each is at the last release of the major version it had in
2024: Next.js 15.5 (not 15.1) and Nuxt 3.21 (not 3.15). Nuxt brings its own newer parts with it (Vue
3.5.48, Nitro, Rspack 1.7, Vite 7). React and Svelte, which are what is compared, have not moved.

- **Skeleton** is the v3 pre-release of 18 December 2024. Version 2 had no React package.
- **React Compiler** was a beta and a Babel plugin. It is on in every React build.

## What the bundlers would and would not do

- **Farm** runs Vite's plugins but is not Vite, and SvelteKit and Astro both call Vite itself, so it
  cannot build either. It builds the web components instead, as a second opinion on Rolldown.
- **Turbopack** did not do production builds in Next.js 15.1, and they are still a beta in 15.5.
- **Rspack in Nuxt** 3.15 needed help to find its loaders under pnpm and to render pages in dev, and
  had to stay at Rspack 1.2.2. Nuxt 3.21 needs none of that.
- **Rolldown and Farm** cannot run React Compiler themselves, so Babel runs first.
- **Do not compare the sizes of the element bundles yet.** Skeleton's Svelte package brings in
  components that day 0 does not use, which makes the Svelte bundle look larger than it is.
