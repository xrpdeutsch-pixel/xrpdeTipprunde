import {continueRender, delayRender, staticFile} from 'remotion';

const FONTS: [string, string, string][] = [
	['Inter', 'Inter-500', '500'],
	['Inter', 'Inter-800', '800'],
	['Inter', 'Inter-900', '900'],
	['JetBrains Mono', 'JetBrainsMono-700', '700'],
	['JetBrains Mono', 'JetBrainsMono-800', '800'],
	['Anton', 'Anton-400', '400'],
];

let started = false;
export const loadFonts = () => {
	if (started || typeof document === 'undefined') return;
	started = true;
	const handle = delayRender('fonts');
	Promise.all(
		FONTS.flatMap(([family, base, weight]) =>
			['latin', 'latin-ext'].map((sub) => {
				const f = new FontFace(family, `url(${staticFile(`fonts/${base}-${sub}.woff2`)}) format('woff2')`, {weight});
				return f.load().then((ff) => document.fonts.add(ff));
			}),
		),
	)
		.then(() => continueRender(handle))
		.catch((e) => {
			console.error(e);
			continueRender(handle);
		});
};
