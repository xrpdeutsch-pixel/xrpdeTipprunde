// Exports the audio cue list of a variant (same logic as the video) -> out/cues-<variant>.json
import {build} from 'esbuild';
await build({
	stdin: {
		contents: `import {buildTimeline, T, voiceoverCues} from './src/timeline';
import {buildCues, duckAt} from './src/components/Sound';
import {UNIVERSAL, LAND} from './src/config/presets';
const out = {};
for (const [k, p] of Object.entries({universal: UNIVERSAL, land: LAND})) {
  const tl = buildTimeline(p);
  out[k] = {end: T.end, music: p.musicFile, musicVolume: p.musicVolume, sfxVolume: p.sfxVolume, cues: buildCues(tl, p), vo: p.voiceover ? voiceoverCues(tl) : [], voVolume: p.voVolume, duck: Array.from({length: T.end}, (_, f) => duckAt(f, p.voiceover ? voiceoverCues(tl) : []))};
}
console.log(JSON.stringify(out));`,
		resolveDir: process.cwd(),
		loader: 'tsx',
	},
	bundle: true,
	platform: 'node',
	format: 'esm',
	outfile: 'out/_cues.mjs',
	external: ['remotion', 'react'],
	logLevel: 'error',
	jsx: 'automatic',
});
