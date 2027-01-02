import { defineConfig } from 'rolldown';
import svelte from 'rollup-plugin-svelte';
import config from './svelte.config.js';

export default defineConfig({
  input: 'src/index.ts',
  output: { dir: 'dist', format: 'esm' },
  // The elements take their styles from the page they are on. This beta cannot emit the images in
  // Leaflet's CSS either, so the page loads that too.
  moduleTypes: { '.css': 'empty' },
  resolve: { conditionNames: ['svelte', 'browser', 'import', 'default'] },
  plugins: [svelte({ ...config, emitCss: false })],
});
