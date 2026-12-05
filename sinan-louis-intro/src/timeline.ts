import {interpolateZoom} from 'd3-interpolate';
import {COUNTRIES} from './config/countries';
import type {CountryDef, DishPlacement, IntroProps} from './config/types';
import {PAPER_H, PAPER_W, project, type XY} from './geo';
import VO from './config/voiceover.json';

export const VO_LINES = VO as {file: string; text: string; dur: number}[];
/** Where the word "Food-Reise" starts inside the last voiceover line (s) – the stamp lands there. */
export const VO_STAMP_OFFSET = 1.45;

export const FPS = 30;
export const SW = 3840;
export const SH = 2160;
export const DISH_SIZE = 120; // world units (drawing box 200 -> 120 units)
export const HERO = 1.4; // dishes are drawn bigger while the camera is at their country

/* Pacing (frames @30fps). Change these to make the journey faster / slower. */
export const PACE = {
	bookHold: 96, // leather book on the table before it opens (3.2 s)
	open: 60, // the covers swing open (2 s)
	dive: 60, // camera dives to the start country
	perStop: 96, // flight + stay per country in the universal tour (3.2 s)
	landStop: 270, // the one flight in the country-specific variant (9 s)
	pull: 72, // pull back to the whole world map
	titleHold: 84, // title on screen before the transition
	out: 36, // ink transition
};

/** Master timing – filled in by buildTimeline() (depends on the number of stops). */
export const T = {
	unfoldStart: 0,
	unfoldEnd: 0,
	diveStart: 0,
	diveEnd: 0,
	legsStart: 0,
	legsEnd: 0,
	pullStart: 0,
	pullEnd: 0,
	titleHit: 0,
	subHit: 0,
	sealHit: 0,
	outStart: 0,
	end: 0,
};
type Timing = typeof T;

export const computeTiming = (props: Pick<IntroProps, 'stops' | 'variant' | 'voiceover'>): Timing => {
	const unfoldStart = PACE.bookHold;
	const unfoldEnd = unfoldStart + PACE.open;
	const diveStart = unfoldEnd - 6;
	const diveEnd = diveStart + PACE.dive;
	const legsStart = diveEnd;
	const n = Math.max(1, props.stops.length);
	const legsEnd = legsStart + (props.variant === 'land' ? PACE.landStop * n : PACE.perStop * n);
	const pullStart = legsEnd;
	const pullEnd = pullStart + PACE.pull;
	const titleHit = pullEnd + 14;
	let subHit = titleHit + 30;
	let outStart = subHit + PACE.titleHold;
	if (props.voiceover) {
		// title hit -> line 8, line 9, line 10; the FOOD-REISE stamp lands on the spoken word
		const l8 = titleHit + 6;
		const l9 = l8 + Math.round((VO_LINES[7].dur + 0.15) * FPS);
		const l10 = l9 + Math.round((VO_LINES[8].dur + 0.12) * FPS);
		subHit = l10 + Math.round(VO_STAMP_OFFSET * FPS);
		outStart = Math.max(subHit + 40, l10 + Math.round((VO_LINES[9].dur + 0.5) * FPS));
	}
	const sealHit = subHit + 24;
	const end = outStart + PACE.out;
	return {unfoldStart, unfoldEnd, diveStart, diveEnd, legsStart, legsEnd, pullStart, pullEnd, titleHit, subHit, sealHit, outStart, end};
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) =>
	t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t: number) => t * t * t;
export const easeOutBack = (t: number, s = 1.7) =>
	1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
export const range = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));

export type View = [number, number, number]; // cx, cy, visible width (world units)

export type DishInstance = DishPlacement & {
	xy: XY;
	start: number; // frame the drawing starts
	dur: number;
	size: number;
};

export type Stop = {
	key: string;
	def: CountryDef;
	xy: XY;
	labelXY: XY;
	view: View;
	dishes: DishInstance[];
	arrive: number; // frame the plane lands (X impact)
	leave: number; // frame the next flight starts (or pull back)
};

export type Leg = {
	from: XY;
	ctrl: XY;
	to: XY;
	start: number;
	arrive: number;
	rot: number; // camera roll during arrival
};

export type Timeline = {
	origin: Stop;
	stops: Stop[];
	legs: Leg[];
	fullView: View;
	revealView: View;
	impacts: number[];
};

const bez = (a: XY, c: XY, b: XY, t: number): XY => {
	const u = 1 - t;
	return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
};
export const bezier = bez;
export const bezierTangent = (a: XY, c: XY, b: XY, t: number): XY => [
	2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0]),
	2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1]),
];
/** Sub-curve [0,t] of a quadratic bezier (de Casteljau). */
export const bezierHead = (a: XY, c: XY, b: XY, t: number): [XY, XY, XY] => {
	const c1: XY = [lerp(a[0], c[0], t), lerp(a[1], c[1], t)];
	return [a, c1, bez(a, c, b, t)];
};

const ROLLS = [-4, 3.5, -2.5, 5, -3.5, 2.5, -5, 4];

const stopView = (def: CountryDef, xy: XY, labelXY: XY, dishes: {xy: XY; size: number}[]): View => {
	let x0 = Math.min(xy[0], labelXY[0] - 90);
	let x1 = Math.max(xy[0], labelXY[0] + 90);
	let y0 = Math.min(xy[1], labelXY[1] - 30);
	let y1 = Math.max(xy[1], labelXY[1] + 30);
	for (const d of dishes) {
		const h = d.size * HERO * 0.5;
		x0 = Math.min(x0, d.xy[0] - h);
		x1 = Math.max(x1, d.xy[0] + h);
		y0 = Math.min(y0, d.xy[1] - h);
		y1 = Math.max(y1, d.xy[1] + h * 1.25);
	}
	const w = Math.max(def.viewWidth ?? 0, (x1 - x0) * 1.12, (y1 - y0) * 1.12 * (SW / SH), 480);
	return [(x0 + x1) / 2, (y0 + y1) / 2 + w * 0.02, w];
};

const memo = new Map<string, Timeline>();

export const buildTimeline = (props: IntroProps): Timeline => {
	Object.assign(T, computeTiming(props));
	const key = JSON.stringify([props.origin, props.stops, props.dishOverride, props.variant]);
	const hit = memo.get(key);
	if (hit) return hit;

	const mkStop = (k: string, isOrigin: boolean): Stop => {
		const def = COUNTRIES[k];
		if (!def) throw new Error(`Unknown country "${k}" – see src/config/countries.ts`);
		const xy = project(def.anchor);
		const labelXY = project([def.anchor[0] + def.labelOffset[0], def.anchor[1] + def.labelOffset[1]]);
		let placements = def.dishes;
		const ov = props.dishOverride?.[k];
		if (ov) placements = ov.map((id) => def.dishes.find((d) => d.dish === id)).filter(Boolean) as DishPlacement[];
		if (isOrigin) placements = [];
		const big = props.variant === 'land' ? 1.25 : 1;
		const dishes: DishInstance[] = placements.map((p) => ({
			...p,
			xy: project(p.at),
			start: 0,
			dur: 0,
			size: DISH_SIZE * (p.scale ?? 1) * big,
		}));
		const view: View = isOrigin ? [xy[0], xy[1] - 10, 620] : stopView(def, xy, labelXY, dishes);
		return {key: k, def, xy, labelXY, view, dishes, arrive: 0, leave: 0};
	};

	const origin = mkStop(props.origin, true);
	const stops = props.stops.map((k) => mkStop(k, false));
	const n = stops.length;
	const span = T.legsEnd - T.legsStart;
	const flightShare = n === 1 ? 0.45 : 0.5;
	const totalFlight = Math.round(span * flightShare);
	const totalDwell = span - totalFlight;
	const minF = Math.min(36, Math.floor(totalFlight / Math.max(1, n)));

	const pts = [origin.xy, ...stops.map((s) => s.xy)];
	const dists = stops.map((_, i) => Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]));
	const sumD = dists.reduce((a, b) => a + b, 0) || 1;
	const flights = dists.map((d) => minF + (totalFlight - minF * n) * Math.sqrt(d) / dists.reduce((a, b) => a + Math.sqrt(b), 0));
	void sumD;

	const legs: Leg[] = [];
	let f = T.legsStart;
	const impacts: number[] = [];
	stops.forEach((s, i) => {
		const from = pts[i];
		const to = pts[i + 1];
		const dx = to[0] - from[0];
		const dy = to[1] - from[1];
		const d = Math.hypot(dx, dy);
		// arc "north" (like a great circle on a Mercator chart)
		let nx = -dy / d;
		let ny = dx / d;
		if (ny > 0) {
			nx = -nx;
			ny = -ny;
		}
		const curv = Math.min(0.28, 0.16 + d / 9000);
		const ctrl: XY = [(from[0] + to[0]) / 2 + nx * d * curv, (from[1] + to[1]) / 2 + ny * d * curv];
		const start = Math.round(f);
		const arrive = Math.round(f + flights[i]);
		const dwell = totalDwell / n;
		f = arrive + dwell;
		legs.push({from, ctrl, to, start, arrive, rot: ROLLS[i % ROLLS.length]});
		s.arrive = arrive;
		s.leave = Math.round(f);
		impacts.push(arrive);
		// dish timing
		const window = s.leave - arrive + (i < n - 1 ? flights[i + 1] ?? 0 : 30);
		const dur = Math.max(30, Math.min(n === 1 ? 70 : 60, window * 0.8));
		const stagger = Math.min(n === 1 ? 30 : 12, (s.leave - arrive) * 0.3);
		s.dishes.forEach((dsh, j) => {
			dsh.start = arrive + 4 + j * stagger;
			dsh.dur = dur;
		});
	});
	if (stops.length) stops[stops.length - 1].leave = T.pullStart;
	origin.arrive = T.diveEnd - 14;
	origin.leave = T.legsStart;

	const fullW = PAPER_W / 0.94;
	const fullView: View = [PAPER_W / 2, PAPER_H / 2, fullW];
	const revealView: View = [PAPER_W / 2, PAPER_H / 2 + 20, PAPER_W * 1.0];

	const tl: Timeline = {origin, stops, legs, fullView, revealView, impacts};
	memo.set(key, tl);
	return tl;
};

/* --------------------------- voiceover ---------------------------- */
export type VoCue = {file: string; text: string; from: number; dur: number};

export const voiceoverCues = (tl: Timeline): VoCue[] => {
	const f = (sec: number) => Math.round(sec * FPS);
	const L = VO_LINES;
	const at: number[] = [];
	at[0] = 6; // over the closed book
	at[1] = T.unfoldStart + 10; // right after the book bursts open
	at[2] = Math.max(at[1] + f(L[1].dur + 0.15), T.unfoldStart + f(3.4));
	// "Jedes Land / Jede Kultur / Jedes Gericht" on landings
	const arr = tl.legs.map((l) => l.arrive);
	const earliest = at[2] + f(L[2].dur + 0.3);
	let slots: number[];
	if (arr.length >= 4) slots = arr.slice(1, 4);
	else {
		const a0 = Math.max(arr[0] ?? earliest, earliest);
		slots = [a0, a0 + f(1.6), a0 + f(3.2)];
	}
	let prev = earliest;
	slots.forEach((s, i) => {
		at[3 + i] = Math.max(s, prev);
		prev = at[3 + i] + f(L[3 + i].dur + 0.2);
	});
	at[6] = Math.max(T.pullStart, prev);
	at[7] = T.titleHit + 6;
	at[8] = at[7] + f(L[7].dur + 0.15);
	at[9] = at[8] + f(L[8].dur + 0.12);
	return L.map((l, i) => ({file: l.file, text: l.text, from: at[i], dur: f(l.dur)}));
};

/* ----------------------------- camera ----------------------------- */
export type Cam = {cx: number; cy: number; w: number; rot: number; tilt: number};

const zoomBetween = (a: View, b: View, t: number): View => {
	const r = interpolateZoom(a, b)(t);
	return [r[0], r[1], r[2]];
};

export const planeAt = (tl: Timeline, frame: number) => {
	const {legs, origin} = tl;
	if (!legs.length || frame < legs[0].start) {
		return {pos: origin.xy, angle: legs.length ? Math.atan2(legs[0].ctrl[1] - origin.xy[1], legs[0].ctrl[0] - origin.xy[0]) : 0, alt: 0, legIndex: -1, t: 0};
	}
	for (let i = 0; i < legs.length; i++) {
		const L = legs[i];
		const next = legs[i + 1];
		if (frame < L.arrive) {
			const t = easeInOut(range(frame, L.start, L.arrive));
			const tan = bezierTangent(L.from, L.ctrl, L.to, Math.min(0.999, Math.max(0.001, t)));
			return {pos: bezier(L.from, L.ctrl, L.to, t), angle: Math.atan2(tan[1], tan[0]), alt: Math.sin(Math.PI * t), legIndex: i, t};
		}
		if (!next || frame < next.start) {
			// parked: slowly turn towards next destination
			const tanEnd = bezierTangent(L.from, L.ctrl, L.to, 0.999);
			let angle = Math.atan2(tanEnd[1], tanEnd[0]);
			if (next) {
				const tn = Math.atan2(next.ctrl[1] - next.from[1], next.ctrl[0] - next.from[0]);
				let dA = tn - angle;
				while (dA > Math.PI) dA -= 2 * Math.PI;
				while (dA < -Math.PI) dA += 2 * Math.PI;
				angle += dA * easeInOut(range(frame, L.arrive + 4, next.start));
			}
			return {pos: L.to, angle, alt: 0, legIndex: i, t: 1};
		}
	}
	const L = legs[legs.length - 1];
	return {pos: L.to, angle: 0, alt: 0, legIndex: legs.length - 1, t: 1};
};

export const cameraAt = (tl: Timeline, frame: number, variant: IntroProps['variant']): Cam => {
	const {legs, stops, origin, fullView, revealView} = tl;
	let v: View;
	let rot = 0;
	let tilt = 0;

	if (frame < T.unfoldStart) {
		// the closed book: slow, heavy push-in
		const t = range(frame, 0, T.unfoldStart);
		v = [fullView[0], fullView[1] + 30, fullView[2] * lerp(0.86, 0.72, easeOut(t))];
		rot = lerp(-12, -6, easeInOut(t));
		tilt = lerp(50, 38, easeOut(t));
	} else if (frame < T.diveStart) {
		// covers open, camera rises to reveal the whole map
		const t = easeInOut(range(frame, T.unfoldStart, T.diveStart));
		v = [fullView[0], fullView[1] + 30 * (1 - t), fullView[2] * lerp(0.72, 0.98, t)];
		rot = lerp(-6, -2, t);
		tilt = lerp(38, 14, t);
	} else if (frame < T.diveEnd) {
		const t = easeInOut(range(frame, T.diveStart, T.diveEnd));
		const a: View = [fullView[0], fullView[1], fullView[2] * 0.98];
		v = zoomBetween(a, origin.view, t);
		rot = lerp(-2, legs.length ? legs[0].rot * 0.5 : 0, t);
		tilt = lerp(14, 30, t);
	} else if (!legs.length || frame < legs[0].start) {
		v = origin.view;
		rot = legs.length ? legs[0].rot * 0.5 : 0;
		tilt = 30;
	} else if (frame < T.pullStart) {
		v = origin.view;
		for (let i = 0; i < legs.length; i++) {
			const L = legs[i];
			const prevView = i === 0 ? origin.view : stops[i - 1].view;
			const prevRot = i === 0 ? L.rot * 0.5 : legs[i - 1].rot;
			if (frame < L.start) break;
			if (frame < L.arrive) {
				const raw = range(frame, L.start, L.arrive);
				const t = easeInOut(raw);
				// begin from where the dwell push-in ended
				const pv: View = i === 0 ? prevView : [prevView[0], prevView[1], prevView[2] * (variant === 'land' ? 0.8 : 0.94)];
				const z = zoomBetween(pv, stops[i].view, t);
				const pl = planeAt(tl, frame).pos;
				const follow = 0.35 * Math.sin(Math.PI * t);
				v = [lerp(z[0], pl[0], follow), lerp(z[1], pl[1], follow), z[2]];
				rot = lerp(prevRot, L.rot, t);
				tilt = 26 + 10 * Math.sin(Math.PI * raw);
			} else {
				const next = legs[i + 1];
				const end = next ? next.start : T.pullStart;
				const t = range(frame, L.arrive, end);
				const sv = stops[i].view;
				const push = variant === 'land' ? 0.8 : 0.94;
				// arrival punch: tiny zoom bounce
				const punch = 1 - 0.035 * Math.exp(-range(frame, L.arrive, L.arrive + 30) * 6) * Math.sin(range(frame, L.arrive, L.arrive + 30) * Math.PI * 3);
				v = [sv[0], sv[1], sv[2] * lerp(1, push, easeOut(t)) * punch];
				rot = L.rot + (variant === 'land' ? -7 * easeInOut(t) : 0);
				tilt = 26 - 2 * easeOut(t);
			}
		}
	} else {
		const last = stops.length ? stops[stops.length - 1] : origin;
		const lastRot = legs.length ? legs[legs.length - 1].rot + (variant === 'land' ? -7 : 0) : 0;
		const lastV: View = [last.view[0], last.view[1], last.view[2] * (variant === 'land' ? 0.8 : 0.94)];
		if (frame < T.pullEnd) {
			const t = easeInOut(range(frame, T.pullStart, T.pullEnd));
			v = zoomBetween(lastV, revealView, t);
			rot = lerp(lastRot, 0, t);
			tilt = lerp(24, 8, t);
		} else {
			const t = range(frame, T.pullEnd, T.end);
			v = [revealView[0], revealView[1], revealView[2] * lerp(1, 0.955, easeOut(t))];
			rot = 0;
			tilt = lerp(8, 5, easeOut(t));
		}
	}
	return {cx: v[0], cy: v[1], w: v[2], rot, tilt};
};

/** Screen shake from impacts (X marks, title stamps). */
export const shakeAt = (frame: number, impacts: {f: number; amp: number}[]) => {
	let x = 0;
	let y = 0;
	for (const im of impacts) {
		const dt = frame - im.f;
		if (dt < 0 || dt > 18) continue;
		const a = im.amp * Math.exp(-dt / 4.5);
		x += a * Math.sin(dt * 2.7 + im.f);
		y += a * Math.cos(dt * 3.3 + im.f * 0.7);
	}
	return {x, y};
};
