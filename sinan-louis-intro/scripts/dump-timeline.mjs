// Writes the timing of both variants to scripts/cues.json (used by gen_music.py).
import {build} from 'esbuild';
import fs from 'node:fs';
await build({
	stdin: {
		contents: `import {buildTimeline, T} from './src/timeline';
import {UNIVERSAL, LAND} from './src/config/presets';
const out = {};
for (const [k, p] of Object.entries({universal: UNIVERSAL, land: LAND})) {
  const tl = buildTimeline(p);
  out[k] = {T: {...T}, arrivals: tl.legs.map(l => l.arrive), starts: tl.legs.map(l => l.start)};
}
console.log(JSON.stringify(out));`,
		resolveDir: process.cwd(),
		loader: 'ts',
	},
	bundle: true,
	platform: 'node',
	format: 'esm',
	outfile: 'out/_tl.mjs',
	loader: {'.json': 'json'},
	logLevel: 'error',
});
