// Writes all sound cue times (seconds) derived from src/timeline.ts to scripts/cues.json
import {build} from 'esbuild';
import fs from 'node:fs';
import {createRequire} from 'node:module';
await build({entryPoints: ['src/timeline.ts'], bundle: true, platform: 'node', format: 'cjs', outfile: 'out/_tl.cjs', logLevel: 'error', loader: {'.json': 'json'}});
const t = createRequire(import.meta.url)('../out/_tl.cjs');
const s = (f) => f / t.FPS;
const vo = [];
const P = t.VO_PARTS;
if (P.intro) vo.push({src: P.intro, at: s(4)});
const eras = t.D.eras.map((e, i) => {
	const st = t.eraStart(i);
	const T = t.ET(i);
	if (P['h' + i]) vo.push({src: P['h' + i], at: s(st + T.voHead)});
	if (P['r' + i] && T.voRes >= 0) vo.push({src: P['r' + i], at: s(st + T.voRes)});
	return {start: s(st), crashFrom: s(st + t.P.headIn), low: s(st + T.crashEnd), rallyFrom: s(st + T.rallyStart), high: e.high ? s(st + T.rallyEnd) : null, stamp: s(st + T.stamp), future: e.high ? null : s(st + T.future)};
});
const os = t.outroStart();
if (P.o1) vo.push({src: P.o1, at: s(os + t.OUTRO_HIT1 - 2)});
if (P.o2) vo.push({src: P.o2, at: s(os + t.OUTRO_HIT2 - 2)});
const out = {fps: t.FPS, duration: s(t.DURATION), intro: s(t.P.intro), outro: s(os), hit1: s(os + t.OUTRO_HIT1), hit2: s(os + t.OUTRO_HIT2), eras, vo};
fs.writeFileSync('scripts/cues.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out));
