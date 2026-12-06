// Writes all sound cue times (seconds) derived from src/timeline.ts to scripts/cues.json
import {build} from 'esbuild';
import fs from 'node:fs';
import {createRequire} from 'node:module';
await build({entryPoints: ['src/timeline.ts'], bundle: true, platform: 'node', format: 'cjs', outfile: 'out/_tl.cjs', logLevel: 'error'});
const t = createRequire(import.meta.url)('../out/_tl.cjs');
const s = (f) => f / t.FPS;
const eras = t.D.eras.map((e, i) => {
	const st = t.eraStart(i);
	return {start: s(st), crashFrom: s(st + t.P.headIn), low: s(st + t.P.crashEnd), rallyFrom: s(st + t.P.rallyStart), high: e.high ? s(st + t.P.rallyEnd) : null, stamp: s(st + (e.high ? t.P.rallyEnd + 8 : 150)), future: e.high ? null : s(st + 100)};
});
const out = {fps: t.FPS, duration: s(t.DURATION), intro: s(t.P.intro), outro: s(t.outroStart()), eras};
fs.writeFileSync('scripts/cues.json', JSON.stringify(out, null, 2));
console.log(out);
