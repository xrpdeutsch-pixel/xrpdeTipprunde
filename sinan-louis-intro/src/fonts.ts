import {continueRender, delayRender, staticFile} from 'remotion';

const FONTS: [string, string, string, string][] = [
	['IM Fell English SC', 'IMFellEnglishSC-normal-400.woff2', 'normal', '400'],
	['IM Fell English', 'IMFellEnglish-normal-400.woff2', 'normal', '400'],
	['IM Fell English', 'IMFellEnglish-italic-400.woff2', 'italic', '400'],
	['Cinzel Decorative', 'CinzelDecorative-normal-700.woff2', 'normal', '700'],
	['Cinzel Decorative', 'CinzelDecorative-normal-900.woff2', 'normal', '900'],
	['Cinzel', 'Cinzel-normal-900.woff2', 'normal', '100 900'],
];

let started = false;
export const loadFonts = () => {
	if (started || typeof document === 'undefined') return;
	started = true;
	const handle = delayRender('fonts');
	Promise.all(
		FONTS.map(([family, file, style, weight]) => {
			const f = new FontFace(family, `url(${staticFile('fonts/' + file)}) format('woff2')`, {style, weight});
			return f.load().then((ff) => document.fonts.add(ff));
		}),
	)
		.then(() => continueRender(handle))
		.catch((e) => {
			console.error(e);
			continueRender(handle);
		});
};
