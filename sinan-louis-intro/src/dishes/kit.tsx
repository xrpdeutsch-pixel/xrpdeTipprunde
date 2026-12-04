import React from 'react';
import {rng} from '../rand';
import {INK} from '../theme';

/* Drawing toolkit for the ink + watercolour dish illustrations.
 * Every dish lives in a 200 x 200 box. `p` = drawing progress 0..1. */

export const seg = (p: number, t0: number, len = 0.3) => Math.max(0, Math.min(1, (p - t0) / len));

export const Ink: React.FC<{d: string; p: number; t0?: number; w?: number; len?: number; color?: string; op?: number; dash?: string}> = ({
	d,
	p,
	t0 = 0,
	w = 2.2,
	len = 0.32,
	color = INK,
	op = 1,
}) => {
	const s = seg(p, t0, len);
	if (s <= 0) return null;
	return (
		<path
			d={d}
			fill="none"
			stroke={color}
			strokeOpacity={op}
			strokeWidth={w}
			strokeLinecap="round"
			strokeLinejoin="round"
			pathLength={1}
			strokeDasharray="1 1"
			strokeDashoffset={1 - s}
		/>
	);
};

/** Watercolour wash: soft fill that blooms in. */
export const Wash: React.FC<{d: string; p: number; t0?: number; color: string; op?: number; len?: number}> = ({d, p, t0 = 0.45, color, op = 0.75, len = 0.3}) => {
	const s = seg(p, t0, len);
	if (s <= 0) return null;
	return <path d={d} fill={color} fillOpacity={op * s} />;
};

export const ell = (cx: number, cy: number, rx: number, ry: number) =>
	`M${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;

export const circ = (cx: number, cy: number, r: number) => ell(cx, cy, r, r);

/** Parallel hatching lines clipped to an ellipse (engraving shading). */
export const hatchEllipse = (
	cx: number,
	cy: number,
	rx: number,
	ry: number,
	spacing: number,
	angleDeg: number,
	keep: (x: number, y: number) => boolean = () => true,
) => {
	const a = (angleDeg * Math.PI) / 180;
	const ux = Math.cos(a);
	const uy = Math.sin(a);
	const nx = -uy;
	const ny = ux;
	const R = Math.max(rx, ry);
	let d = '';
	for (let c = -R; c <= R; c += spacing) {
		const px = cx + nx * c;
		const py = cy + ny * c;
		// solve ((px+ux s - cx)/rx)^2 + ((py+uy s-cy)/ry)^2 = 1
		const A = (ux * ux) / (rx * rx) + (uy * uy) / (ry * ry);
		const B = (2 * ux * (px - cx)) / (rx * rx) + (2 * uy * (py - cy)) / (ry * ry);
		const C = ((px - cx) * (px - cx)) / (rx * rx) + ((py - cy) * (py - cy)) / (ry * ry) - 1;
		const disc = B * B - 4 * A * C;
		if (disc <= 0) continue;
		const s0 = (-B - Math.sqrt(disc)) / (2 * A);
		const s1 = (-B + Math.sqrt(disc)) / (2 * A);
		// split into kept sub-segments
		const steps = 12;
		let open: [number, number] | null = null;
		for (let k = 0; k <= steps; k++) {
			const s = s0 + ((s1 - s0) * k) / steps;
			const x = px + ux * s;
			const y = py + uy * s;
			const ok = keep(x, y);
			if (ok && !open) open = [x, y];
			if ((!ok || k === steps) && open) {
				d += `M${open[0].toFixed(1)} ${open[1].toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)} `;
				open = null;
			}
		}
	}
	return d;
};

/** Random dots (seeds, spices, crumbs) inside an ellipse. */
export const dots = (seed: number, n: number, cx: number, cy: number, rx: number, ry: number) => {
	const r = rng(seed);
	const out: {x: number; y: number; r: number; a: number}[] = [];
	while (out.length < n) {
		const x = (r() * 2 - 1) * rx;
		const y = (r() * 2 - 1) * ry;
		if ((x * x) / (rx * rx) + (y * y) / (ry * ry) > 1) continue;
		out.push({x: cx + x, y: cy + y, r: r(), a: r() * 180});
	}
	return out;
};

/** A plate seen in perspective, with rim, inner well and hatched cast shadow. */
export const Plate: React.FC<{p: number; cx: number; cy: number; rx: number; ry: number; t0?: number; color?: string}> = ({
	p,
	cx,
	cy,
	rx,
	ry,
	t0 = 0,
	color = '#f3ead2',
}) => (
	<g>
		<Wash d={ell(cx + 6, cy + 9, rx, ry)} p={p} t0={t0 + 0.2} color="#3a2412" op={0.16} />
		<Ink d={hatchEllipse(cx + 6, cy + 8, rx + 2, ry + 2, 4, 60, (x, y) => (x - cx) ** 2 / rx ** 2 + (y - cy) ** 2 / ry ** 2 > 1)} p={p} t0={t0 + 0.25} w={0.9} op={0.6} />
		<Wash d={ell(cx, cy, rx, ry)} p={p} t0={t0 + 0.15} color={color} op={0.9} />
		<Ink d={ell(cx, cy, rx, ry)} p={p} t0={t0} w={2.4} />
		<Ink d={ell(cx, cy + 1.5, rx * 0.78, ry * 0.74)} p={p} t0={t0 + 0.08} w={1.2} op={0.7} />
		<Ink d={`M${cx - rx * 0.92} ${cy + ry * 0.25} A ${rx} ${ry} 0 0 0 ${cx + rx * 0.92} ${cy + ry * 0.25}`} p={p} t0={t0 + 0.12} w={1.2} op={0.5} />
	</g>
);

/** Small leaf shape (basil, coriander, parsley…). */
export const leaf = (x: number, y: number, len: number, angle: number) => {
	const a = (angle * Math.PI) / 180;
	const ex = x + Math.cos(a) * len;
	const ey = y + Math.sin(a) * len;
	const nx = -Math.sin(a) * len * 0.38;
	const ny = Math.cos(a) * len * 0.38;
	const mx = (x + ex) / 2;
	const my = (y + ey) / 2;
	return `M${x} ${y} Q ${mx + nx} ${my + ny} ${ex} ${ey} Q ${mx - nx} ${my - ny} ${x} ${y} Z`;
};

/** Steam wisps (animated by frame). */
export const Steam: React.FC<{x: number; y: number; frame: number; p: number; n?: number; h?: number}> = ({x, y, frame, p, n = 3, h = 50}) => {
	const s = seg(p, 0.6, 0.3);
	if (s <= 0) return null;
	return (
		<g opacity={0.55 * s}>
			{Array.from({length: n}).map((_, i) => {
				const ph = frame * 0.08 + i * 2.1;
				const ox = x + (i - (n - 1) / 2) * 14;
				const w1 = Math.sin(ph) * 6;
				const w2 = Math.cos(ph * 1.3) * 7;
				return (
					<path
						key={i}
						d={`M${ox} ${y} C ${ox + 8 + w1} ${y - h * 0.3}, ${ox - 8 + w2} ${y - h * 0.6}, ${ox + w1} ${y - h}`}
						fill="none"
						stroke={INK}
						strokeWidth={1.4}
						strokeLinecap="round"
						opacity={0.6 - i * 0.1}
					/>
				);
			})}
		</g>
	);
};
