import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
await build({
  entryPoints: ['src/card.js'],
  outfile: 'dist/hard-hat-clock.js',
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'safari15',
  charset: 'utf8',
  define: {},
  banner: {
    js: `/*! Hard Hat Clock ${version} | MIT License | https://github.com/Krispito23/hard-hat-clock | based on SegmentCrew, (c) 2026 SegmentCrew contributors, https://github.com/pcupit/SegmentCrew */`,
  },
  plugins: [
    {
      name: 'version',
      setup(b) {
        b.onLoad({ filter: /card\.js$/ }, a => ({
          contents: readFileSync(a.path, 'utf8').replace('__VERSION__', version),
          loader: 'js',
        }));
      },
    },
  ],
});
