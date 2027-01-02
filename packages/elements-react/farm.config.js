import { defineConfig } from '@farmfe/core';
import { compileReact } from './react-compiler.js';

/** Farm gives `import()` of a CommonJS module no `default`, which every other bundler here does. */
const leafletDefault = () => ({
  vitePlugin: {
    name: 'leaflet-default',
    transform(code, id) {
      if (id.endsWith('leaflet-src.js')) return `${code}\nexports.default = exports;`;
    },
  },
  filters: ['leaflet-src\\.js$'],
});

export default defineConfig({
  compilation: {
    input: { index: './src/index.ts' },
    output: { path: 'dist-farm', targetEnv: 'library-browser', format: 'esm' },
    // Farm's library output refers to its own chunks by names a browser cannot resolve: emit one file.
    partialBundling: { enforceResources: [{ name: 'index', test: ['.+'] }] },
    persistentCache: false,
  },
  plugins: ['@farmfe/plugin-react'],
  vitePlugins: [
    leafletDefault,
    {
      name: 'react-compiler',
      transform(code, id) {
        if (id.endsWith('.tsx')) return compileReact(code, id);
      },
    },
  ],
});
