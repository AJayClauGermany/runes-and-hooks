import { defineConfig } from 'rolldown';
import { compileReact } from './react-compiler.js';

export default defineConfig({
  input: 'src/index.ts',
  output: { dir: 'dist', format: 'esm' },
  // The elements take their styles from the page they are on. This beta cannot emit the images in
  // Leaflet's CSS either, so the page loads that too.
  moduleTypes: { '.css': 'empty' },
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [
    {
      name: 'react-compiler',
      transform(code, id) {
        if (id.endsWith('.tsx')) return compileReact(code, id);
      },
    },
  ],
});
