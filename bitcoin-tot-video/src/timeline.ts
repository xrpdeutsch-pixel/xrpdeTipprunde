import DATA from './data.json';
import VO from './vo.json';

export type Point = {t: number; price: number; label: string; year?: string};
export type Era = {years: string; headline: string; tag: string; low: Point; high: Point | null};
export const D = DATA as {title: string; subtitle: string; start: Point; eras: Era[]; future: Point; ending: string; disclaimer: string};

export const FPS = 30;
export const W = 1080;
export const H = 1920;

/* Pacing (frames). Change here to speed up / slow down. */
export const P = {
	intro: 96,
	era: 216, // per era with a recovery
	headIn: 22,
	crashEnd: 84, // low reached (relative to era start)
	rallyStart: 96,
	rallyEnd: 172,
	finalEra: 200,
	outro: 170,
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const range = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t: number) => t * t * t;
export const easeOutBack = (t: number, s = 1.7) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

/* ---------- per-era timing, stretched to fit the voice-over ---------- */
export const VO_PARTS = VO.parts as unknown as Record<string, [number, number]>;
const voLen = (k: string) => (VO_PARTS[k] ? Math.ceil((VO_PARTS[k][1] - VO_PARTS[k][0]) * FPS) : 0);
export type EraTiming = {crashEnd: number; rallyStart: number; rallyEnd: number; stamp: number; len: number; future: number; voHead: number; voRes: number};
export const VO_LEAD = 10; // headline voice starts this many frames after era start
export const ERA_T: EraTiming[] = D.eras.map((e, i) => {
	const h = voLen('h' + i);
	const r = voLen('r' + i);
	if (!e.high) {
		const len = Math.max(P.finalEra, VO_LEAD + h + 34);
		return {crashEnd: P.crashEnd, rallyStart: 0, rallyEnd: 0, stamp: Math.max(150, VO_LEAD + h + 4), len, future: 100, voHead: VO_LEAD, voRes: -1};
	}
	const crashEnd = Math.max(P.crashEnd, VO_LEAD + h + 4);
	const rallyStart = crashEnd + 12;
	const rallyEnd = rallyStart + Math.max(P.rallyEnd - P.rallyStart, r - 6);
	return {crashEnd, rallyStart, rallyEnd, stamp: rallyEnd + 8, len: rallyEnd + 44, future: 0, voHead: VO_LEAD, voRes: rallyStart + 4};
});
export const ET = (i: number) => ERA_T[i];
export const eraStart = (i: number) => P.intro + ERA_T.slice(0, i).reduce((a, t) => a + t.len, 0);
export const outroStart = () => eraStart(D.eras.length - 1) + ERA_T[D.eras.length - 1].len;
export const OUTRO_HIT1 = 30;
export const OUTRO_HIT2 = Math.max(62, OUTRO_HIT1 + voLen('o1') + 8);
export const DURATION = outroStart() + Math.max(P.outro, OUTRO_HIT2 + voLen('o2') + 70);

export const fmt = (p: number) => Math.round(p).toLocaleString('de-DE') + ' $';
export const gainPct = (a: number, b: number) => ((b / a - 1) * 100);
export const fmtPct = (x: number) => '+' + Math.round(x).toLocaleString('de-DE') + ' %';

/* -------------------- stylised price path between the anchors -------------------- */
export type Anchor = {t: number; lp: number; kind: 'low' | 'high'; era: number};
export const ANCHORS: Anchor[] = (() => {
	const a: Anchor[] = [{t: D.start.t, lp: Math.log10(D.start.price), kind: 'high', era: -1}];
	D.eras.forEach((e, i) => {
		a.push({t: e.low.t, lp: Math.log10(e.low.price), kind: 'low', era: i});
		if (e.high) a.push({t: e.high.t, lp: Math.log10(e.high.price), kind: 'high', era: i});
	});
	return a;
})();

const noise = (x: number, seed: number) =>
	Math.sin(x * 23.1 + seed) * 0.5 + Math.sin(x * 57.7 + seed * 2.3) * 0.3 + Math.sin(x * 131.3 + seed * 0.7) * 0.2;

/** log10(price) at time t (between two anchors). Anchors are hit exactly. */
export const priceAt = (t: number): number => {
	if (t <= ANCHORS[0].t) return ANCHORS[0].lp;
	for (let i = 0; i < ANCHORS.length - 1; i++) {
		const A = ANCHORS[i];
		const B = ANCHORS[i + 1];
		if (t <= B.t) {
			const u = (t - A.t) / (B.t - A.t);
			// crashes: fast drop then grind; rallies: slow start then parabolic
			const shape = B.lp < A.lp ? 1 - Math.pow(1 - u, 2.2) : Math.pow(u, 1.6);
			const env = Math.sin(Math.PI * u);
			const amp = 0.09 * Math.abs(B.lp - A.lp) + 0.05;
			return lerp(A.lp, B.lp, shape) + noise(t, i * 3.1) * amp * env;
		}
	}
	return ANCHORS[ANCHORS.length - 1].lp;
};

/** Where the line head is (time) at a given frame. */
export const headAt = (frame: number): {t: number; era: number; phase: 'intro' | 'crash' | 'low' | 'rally' | 'hold' | 'final' | 'outro'} => {
		if (frame < P.intro) return {t: D.start.t, era: 0, phase: 'intro'};
	for (let i = 0; i < D.eras.length; i++) {
		const e = D.eras[i];
		const s = eraStart(i);
		const isLast = i === D.eras.length - 1;
		const end = s + ET(i).len;
		if (frame < end) {
			const f = frame - s;
			const T = ET(i);
			const prev = i === 0 ? D.start : D.eras[i - 1].high;
			const fromT = prev ? prev.t : e.low.t;
			if (f < T.crashEnd) return {t: lerp(fromT, e.low.t, easeInOut(range(f, P.headIn, T.crashEnd))), era: i, phase: 'crash'};
			if (!e.high) return {t: e.low.t, era: i, phase: 'final'};
			if (f < T.rallyStart) return {t: e.low.t, era: i, phase: 'low'};
			if (f < T.rallyEnd) return {t: lerp(e.low.t, e.high.t, easeInOut(range(f, T.rallyStart, T.rallyEnd))), era: i, phase: 'rally'};
			return {t: e.high.t, era: i, phase: 'hold'};
		}
	}
	return {t: D.eras[D.eras.length - 1].low.t, era: D.eras.length - 1, phase: 'outro'};
};

/* ------------------------------ camera ------------------------------ */
export type View = {t0: number; t1: number; l0: number; l1: number};
export const FULL: View = {t0: 2013.3, t1: 2028.2, l0: Math.log10(60), l1: Math.log10(700000)};

const eraView = (i: number): View => {
	const e = D.eras[i];
	const prev = i === 0 ? D.start : D.eras[i - 1].high;
	const end = e.high ?? D.future;
	const ts = [e.low.t, ...(prev ? [prev.t] : []), end.t];
	const ps = [e.low.price, ...(prev ? [prev.price] : []), end.price];
	let t0 = Math.min(...ts);
	let t1 = Math.max(...ts);
	const span = Math.max(t1 - t0, 1.2);
	const pad = span * 0.22;
	const l0 = Math.log10(Math.min(...ps));
	const l1 = Math.log10(Math.max(...ps));
	const lspan = Math.max(l1 - l0, 0.6);
	return {t0: t0 - pad, t1: t1 + pad * 1.15, l0: l0 - lspan * 0.42, l1: l1 + lspan * 0.3};
};

const mixView = (a: View, b: View, k: number): View => ({t0: lerp(a.t0, b.t0, k), t1: lerp(a.t1, b.t1, k), l0: lerp(a.l0, b.l0, k), l1: lerp(a.l1, b.l1, k)});

export const cameraAt = (frame: number): View => {
	if (frame < P.intro) return mixView(FULL, eraView(0), easeInOut(range(frame, P.intro - 40, P.intro + 10)));
	const os = outroStart();
	if (frame >= os) return mixView(eraView(D.eras.length - 1), FULL, easeInOut(range(frame, os, os + 50)));
	for (let i = 0; i < D.eras.length; i++) {
		const s = eraStart(i);
		const end = s + ET(i).len;
		if (frame < end) {
			const cur = eraView(i);
			if (i === 0) return cur;
			// glide from the previous era's view during the first frames
			return mixView(eraView(i - 1), cur, easeInOut(range(frame, s - 18, s + 34)));
		}
	}
	return FULL;
};
