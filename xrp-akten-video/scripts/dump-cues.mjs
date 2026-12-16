// Writes scene + voice-over timing (seconds) from src/timeline.ts to scripts/cues.json
import {build} from 'esbuild';
import fs from 'node:fs';
import {createRequire} from 'node:module';
await build({entryPoints: ['src/timeline.ts'], bundle: true, platform: 'node', format: 'cjs', outfile: 'out/_tl.cjs', logLevel: 'error', loader: {'.json': 'json'}});
const t = createRequire(import.meta.url)('../out/_tl.cjs');
const s = (f) => f / t.FPS;
const scenes = t.SCENE_T.map((x) => ({id: x.id, mood: x.mood, start: s(x.start), dur: s(x.dur)}));
const vo = t.SCENE_T.filter((x) => t.VO_PARTS[x.id]).map((x) => ({src: t.VO_PARTS[x.id], at: s(x.start + t.leadOf(x.id))}));
fs.writeFileSync('scripts/cues.json', JSON.stringify({fps: t.FPS, duration: s(t.DURATION), scenes, vo}, null, 2));
console.log(s(t.DURATION).toFixed(1) + ' s, ' + vo.length + ' VO parts');
