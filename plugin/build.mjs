import { build } from 'esbuild';

await build({
  entryPoints: ['plugin/main.ts'],
  bundle: true,
  platform: 'browser',
  format: 'cjs',
  target: 'es2022',
  external: ['obsidian', 'electron', '@codemirror/state', '@codemirror/view'],
  outfile: 'plugin/main.js',
  sourcemap: true,
});
console.log('built plugin/main.js');
