// Quick look-dev: renders selected frames as JPEGs.
// node scripts/stills.mjs <CompositionId> <outDir> <scale> <frame> [frame...]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [id, outDir, scale, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id, browserExecutable: process.env.REMOTION_BROWSER});
for (const f of frames) {
	const t = Date.now();
	await renderStill({composition, serveUrl, output: `${outDir}/${id}-${f}.jpg`, frame: Number(f), scale: Number(scale), imageFormat: 'jpeg', browserExecutable: process.env.REMOTION_BROWSER});
	console.log(f, Date.now() - t, 'ms');
}
