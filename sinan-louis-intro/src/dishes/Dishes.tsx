import React from 'react';
import type {DishId} from '../config/types';
import {rng} from '../rand';
import {INK} from '../theme';
import {circ, dots, ell, hatchEllipse, Ink, leaf, Plate, seg, Steam, Wash} from './kit';

type DP = {p: number; frame: number};

/* Palette (watercolour) */
const C = {
	meat: '#8a4a22',
	meatDark: '#5e2c12',
	char: '#3b1d0c',
	bread: '#d9a85a',
	breadLight: '#ecc98a',
	tomato: '#c0392b',
	cheese: '#efc75e',
	basil: '#4f7a2c',
	green: '#6f9a3a',
	lettuce: '#8fb04a',
	onion: '#efe1d0',
	rice: '#f6efdc',
	salmon: '#ef8a5a',
	nori: '#2b3a2a',
	yolk: '#f0a020',
	curry: '#c9701f',
	mango: '#f2a93b',
	pistachio: '#7d9a3a',
	syrup: '#c98a2a',
	hummus: '#e2c48c',
	oil: '#b8a33a',
	paprika: '#b03a1e',
	wood: '#9a6a3a',
	bowl: '#e9e0c8',
	chili: '#a8241c',
	lime: '#9cc23a',
	shrimp: '#ef8f6a',
	bean: '#7a3a22',
	foil: '#cfcac0',
	tortilla: '#e8c886',
};

/* ------------------------------- TÜRKEI ------------------------------- */
const Doener: React.FC<DP> = ({p}) => {
	const layers: string[] = [];
	for (let i = 0; i < 11; i++) {
		const y = 46 + i * 9.4;
		const half = 34 - i * 1.4;
		const wob = i % 2 ? 2 : -2;
		layers.push(`M${100 - half} ${y} C ${100 - half / 2} ${y + 3 + wob}, ${100 + half / 2} ${y - 2 - wob}, ${100 + half} ${y + 1}`);
	}
	const chars = [80, 90, 102, 112, 120].map((x, i) => `M${x} ${50 + (i % 2) * 6} C ${x + 2} ${80}, ${x - 2} ${110}, ${x + (x - 100) * -0.25} ${146}`);
	return (
		<g>
			{/* tray + drip */}
			<Wash d={ell(106, 176, 58, 12)} p={p} t0={0.3} color={INK} op={0.18} />
			<Ink d={ell(100, 168, 54, 12)} p={p} t0={0.02} w={2.2} />
			<Wash d={ell(100, 168, 54, 12)} p={p} t0={0.2} color="#b9b1a0" op={0.8} />
			<Ink d="M46 168 L 46 174 A 54 12 0 0 0 154 174 L 154 168" p={p} t0={0.05} w={1.8} />
			{/* skewer */}
			<Ink d="M100 10 L 100 168" p={p} t0={0.0} w={3} />
			<Ink d={ell(100, 12, 5, 2.5)} p={p} t0={0.05} w={1.6} />
			{/* cone of meat */}
			<Wash d="M64 44 C 70 36, 130 36, 136 44 L 120 150 C 114 158, 86 158, 80 150 Z" p={p} t0={0.38} color={C.meat} op={0.85} />
			<Wash d="M118 46 C 128 46, 134 46, 136 44 L 120 150 C 118 154, 114 156, 110 156 Z" p={p} t0={0.48} color={C.meatDark} op={0.7} />
			<Wash d="M68 50 C 72 46, 78 46, 82 50 L 90 150 C 86 152, 82 150, 80 148 Z" p={p} t0={0.5} color="#c7803f" op={0.55} />
			<Ink d="M64 44 C 70 36, 130 36, 136 44" p={p} t0={0.08} w={2.4} />
			<Ink d="M64 44 C 70 52, 130 52, 136 44" p={p} t0={0.1} w={1.6} />
			<Ink d="M64 44 C 66 80, 76 120, 80 150 C 86 158, 114 158, 120 150 C 124 120, 134 80, 136 44" p={p} t0={0.12} w={2.6} />
			{layers.map((d, i) => (
				<Ink key={i} d={d} p={p} t0={0.22 + i * 0.02} w={1.1} op={0.75} />
			))}
			{chars.map((d, i) => (
				<Ink key={`c${i}`} d={d} p={p} t0={0.4 + i * 0.03} w={1.8} color={C.char} op={0.7} />
			))}
			{/* knife slice */}
			<Ink d="M140 70 L 182 52 L 186 58 L 144 78 Z" p={p} t0={0.55} w={1.6} />
			<Wash d="M140 70 L 182 52 L 186 58 L 144 78 Z" p={p} t0={0.65} color="#c9c4bb" op={0.9} />
			<Ink d="M182 52 L 196 46 L 199 52 L 186 58" p={p} t0={0.6} w={2} />
			<Wash d="M182 52 L 196 46 L 199 52 L 186 58 Z" p={p} t0={0.7} color={C.wood} op={0.9} />
			{/* shavings falling */}
			{[0, 1, 2].map((i) => (
				<Ink key={`s${i}`} d={`M${136 + i * 6} ${88 + i * 18} q 6 4 2 9`} p={p} t0={0.7 + i * 0.05} w={2.2} color={C.meatDark} />
			))}
		</g>
	);
};

const Adana: React.FC<DP> = ({p}) => {
	const bumps: string[] = [];
	for (let i = 0; i < 9; i++) {
		const x = 38 + i * 14;
		bumps.push(`M${x} ${100 - (x - 100) * 0.32 - 9} q 5 9 0 18`);
	}
	const sumac = dots(41, 26, 70, 150, 26, 9);
	return (
		<g>
			{/* lavash */}
			<Wash d="M18 120 C 30 84, 160 70, 186 98 C 198 120, 170 160, 120 168 C 70 176, 8 160, 18 120 Z" p={p} t0={0.35} color={C.breadLight} op={0.85} />
			<Ink d="M18 120 C 30 84, 160 70, 186 98 C 198 120, 170 160, 120 168 C 70 176, 8 160, 18 120 Z" p={p} t0={0} w={2.2} />
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<Ink key={i} d={circ(40 + i * 24, 140 - (i % 3) * 8 + (i > 3 ? -20 : 0), 2.2 + (i % 2))} p={p} t0={0.45 + i * 0.02} w={1.2} color={C.char} op={0.6} />
			))}
			{/* skewer sword */}
			<Ink d="M14 128 L 186 72" p={p} t0={0.05} w={2.4} />
			<Ink d="M186 72 L 196 69 M 184 66 L 190 80" p={p} t0={0.08} w={3} />
			{/* kebab */}
			<Wash d="M30 124 C 24 112, 34 104, 44 104 L 160 66 C 172 62, 180 72, 176 82 C 172 90, 168 92, 162 94 L 48 132 C 40 134, 32 130, 30 124 Z" p={p} t0={0.38} color={C.meat} op={0.9} />
			<Wash d="M40 128 L 166 88 C 170 86, 174 84, 176 82 C 172 90, 168 92, 162 94 L 48 132 C 44 133, 42 132, 40 128 Z" p={p} t0={0.5} color={C.meatDark} op={0.8} />
			<Ink d="M30 124 C 24 112, 34 104, 44 104 L 160 66 C 172 62, 180 72, 176 82 C 172 90, 168 92, 162 94 L 48 132 C 40 134, 32 130, 30 124 Z" p={p} t0={0.1} w={2.4} />
			{bumps.map((d, i) => (
				<Ink key={`b${i}`} d={d} p={p} t0={0.25 + i * 0.02} w={1.5} op={0.8} />
			))}
			{/* grill marks */}
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<Ink key={`g${i}`} d={`M${52 + i * 20} ${110 - i * 6.4} l 6 14`} p={p} t0={0.55 + i * 0.02} w={3} color={C.char} op={0.7} />
			))}
			{/* grilled pepper */}
			<Wash d="M120 128 C 140 118, 168 116, 182 128 C 176 132, 150 132, 128 140 C 120 142, 116 134, 120 128 Z" p={p} t0={0.6} color={C.green} op={0.9} />
			<Ink d="M120 128 C 140 118, 168 116, 182 128 C 176 132, 150 132, 128 140 C 120 142, 116 134, 120 128 Z M182 128 q 6 -2 9 -8" p={p} t0={0.3} w={1.8} />
			{/* tomato */}
			<Wash d={circ(150, 150, 13)} p={p} t0={0.62} color={C.tomato} op={0.9} />
			<Ink d={circ(150, 150, 13)} p={p} t0={0.32} w={1.8} />
			<Ink d="M144 146 q 6 -6 12 0 M146 156 q 4 3 8 0" p={p} t0={0.5} w={1} op={0.7} />
			{/* onion + sumac */}
			<Wash d={ell(70, 150, 28, 11)} p={p} t0={0.6} color="#d6a0b8" op={0.55} />
			{[0, 1, 2].map((i) => (
				<Ink key={`o${i}`} d={`M${50 + i * 14} ${152} q 8 -8 16 0`} p={p} t0={0.5 + i * 0.03} w={1.2} color="#7a3a5a" />
			))}
			{sumac.map((d, i) =>
				seg(p, 0.75) > i / sumac.length ? <circle key={`m${i}`} cx={d.x} cy={d.y} r={0.9 + d.r} fill={C.chili} opacity={0.8} /> : null,
			)}
		</g>
	);
};

const Baklava: React.FC<DP> = ({p}) => {
	const piece = (ox: number, oy: number, i: number) => {
		const t0 = 0.05 + i * 0.05;
		const top = `M${ox} ${oy - 14} L ${ox + 22} ${oy} L ${ox} ${oy + 14} L ${ox - 22} ${oy} Z`;
		const front = `M${ox - 22} ${oy} L ${ox} ${oy + 14} L ${ox} ${oy + 30} L ${ox - 22} ${oy + 16} Z`;
		const side = `M${ox} ${oy + 14} L ${ox + 22} ${oy} L ${ox + 22} ${oy + 16} L ${ox} ${oy + 30} Z`;
		const layers = [4, 8, 12].map((k) => `M${ox - 22} ${oy + k} L ${ox} ${oy + 14 + k} L ${ox + 22} ${oy + k}`).join(' ');
		const crumbs = dots(70 + i, 9, ox, oy, 12, 6);
		return (
			<g key={i}>
				<Wash d={front} p={p} t0={t0 + 0.35} color={C.syrup} op={0.85} />
				<Wash d={side} p={p} t0={t0 + 0.38} color="#9a5f1a" op={0.85} />
				<Wash d={top} p={p} t0={t0 + 0.32} color="#e0a64a" op={0.9} />
				<Ink d={`${top} ${front} ${side}`} p={p} t0={t0} w={1.6} />
				<Ink d={layers} p={p} t0={t0 + 0.1} w={0.9} op={0.7} />
				{crumbs.map((c, k) => (seg(p, 0.7) * 9 > k ? <circle key={k} cx={c.x} cy={c.y} r={1.4 + c.r} fill={C.pistachio} stroke={INK} strokeWidth={0.4} /> : null))}
			</g>
		);
	};
	const pos: [number, number][] = [
		[56, 76],
		[100, 76],
		[144, 76],
		[78, 104],
		[122, 104],
		[56, 132],
		[100, 132],
		[144, 132],
	];
	return (
		<g>
			{/* copper tray */}
			<Wash d={ell(106, 124, 92, 60)} p={p} t0={0.2} color={INK} op={0.15} />
			<Wash d={ell(100, 116, 92, 60)} p={p} t0={0.25} color="#c07a3a" op={0.55} />
			<Ink d={ell(100, 116, 92, 60)} p={p} t0={0} w={2.4} />
			<Ink d={ell(100, 116, 82, 52)} p={p} t0={0.05} w={1.2} />
			<Ink d={hatchEllipse(100, 116, 92, 60, 5, 30, (x, y) => (x - 100) ** 2 / 82 ** 2 + (y - 116) ** 2 / 52 ** 2 > 1 && y > 116)} p={p} t0={0.3} w={0.7} op={0.5} />
			{pos.map(([x, y], i) => piece(x, y, i))}
		</g>
	);
};

/* ------------------------------- ITALIEN ------------------------------- */
const Pizza: React.FC<DP> = ({p}) => {
	const cx = 100;
	const cy = 112;
	const salami = [
		[72, 100],
		[118, 92],
		[96, 128],
		[136, 120],
		[66, 124],
		[110, 108],
	];
	const mozz = dots(5, 9, cx, cy, 52, 28);
	const slices = [0, 60, 120, 180, 240, 300].map((a) => {
		const r = (a * Math.PI) / 180;
		return `M${cx} ${cy} L ${cx + Math.cos(r) * 70} ${cy + Math.sin(r) * 40}`;
	});
	return (
		<g>
			<Plate p={p} cx={cx} cy={cy + 6} rx={92} ry={54} t0={0} color="#c9a46a" />
			{/* crust */}
			<Wash d={ell(cx, cy, 74, 42)} p={p} t0={0.3} color={C.bread} op={0.95} />
			<Wash d={ell(cx, cy, 64, 35)} p={p} t0={0.35} color={C.tomato} op={0.9} />
			<Ink d={ell(cx, cy, 74, 42)} p={p} t0={0.06} w={2.4} />
			<Ink d={ell(cx, cy, 64, 35)} p={p} t0={0.1} w={1.4} />
			{/* cheese pools */}
			{mozz.map((m, i) => (
				<g key={i}>
					<Wash d={ell(m.x, m.y, 9 + m.r * 6, 5 + m.r * 3)} p={p} t0={0.45 + i * 0.01} color={C.cheese} op={0.95} />
					<Ink d={ell(m.x, m.y, 9 + m.r * 6, 5 + m.r * 3)} p={p} t0={0.3 + i * 0.015} w={0.9} op={0.6} />
				</g>
			))}
			{salami.map(([x, y], i) => (
				<g key={`s${i}`}>
					<Wash d={ell(x, y, 9, 5.5)} p={p} t0={0.5 + i * 0.02} color="#8e1f1a" op={0.9} />
					<Ink d={ell(x, y, 9, 5.5)} p={p} t0={0.3 + i * 0.02} w={1.2} />
					<Ink d={`M${x - 3} ${y - 1} l 1 1 M${x + 2} ${y + 1} l 1 1`} p={p} t0={0.55} w={1} op={0.6} />
				</g>
			))}
			{slices.map((d, i) => (
				<Ink key={`l${i}`} d={d} p={p} t0={0.6 + i * 0.02} w={1} op={0.55} />
			))}
			{/* basil */}
			{[
				[88, 102, 14, -30],
				[126, 106, 12, 160],
				[104, 92, 11, 40],
				[82, 132, 12, -110],
			].map(([x, y, l, a], i) => (
				<g key={`b${i}`}>
					<Wash d={leaf(x, y, l, a)} p={p} t0={0.62 + i * 0.03} color={C.basil} op={1} />
					<Ink d={leaf(x, y, l, a)} p={p} t0={0.5 + i * 0.03} w={0.9} />
				</g>
			))}
			{/* crust shading */}
			<Ink d={hatchEllipse(cx, cy, 74, 42, 3.5, 70, (x, y) => (x - cx) ** 2 / 64 ** 2 + (y - cy) ** 2 / 35 ** 2 > 1 && y > cy)} p={p} t0={0.4} w={0.7} op={0.6} />
		</g>
	);
};

const Pasta: React.FC<DP> = ({p, frame}) => {
	const cx = 96;
	const cy = 120;
	const strands: string[] = [];
	const r = rng(9);
	for (let i = 0; i < 16; i++) {
		const a0 = r() * Math.PI * 2;
		const rr = 12 + r() * 40;
		const sx = cx + Math.cos(a0) * rr;
		const sy = cy - 4 + Math.sin(a0) * rr * 0.45;
		const a1 = a0 + 1.4 + r() * 1.6;
		const ex = cx + Math.cos(a1) * (rr * 0.8);
		const ey = cy - 4 + Math.sin(a1) * rr * 0.36;
		strands.push(`M${sx} ${sy} Q ${cx + Math.cos((a0 + a1) / 2) * rr * 1.5} ${cy - 4 + Math.sin((a0 + a1) / 2) * rr * 0.7} ${ex} ${ey}`);
	}
	return (
		<g>
			{/* deep plate */}
			<Plate p={p} cx={cx} cy={cy + 4} rx={86} ry={46} t0={0} color="#f0e6cf" />
			<Wash d={ell(cx, cy - 4, 56, 26)} p={p} t0={0.35} color={C.cheese} op={0.75} />
			{strands.map((d, i) => (
				<Ink key={i} d={d} p={p} t0={0.12 + i * 0.015} w={1.4} op={0.85} />
			))}
			{/* sauce */}
			<Wash d="M74 104 C 80 92, 116 90, 122 104 C 126 116, 104 122, 92 120 C 80 118, 70 112, 74 104 Z" p={p} t0={0.5} color={C.tomato} op={0.9} />
			<Ink d="M74 104 C 80 92, 116 90, 122 104 C 126 116, 104 122, 92 120 C 80 118, 70 112, 74 104 Z" p={p} t0={0.3} w={1.3} op={0.8} />
			<Ink d="M86 102 q 6 -4 12 0 M94 112 q 8 2 14 -4" p={p} t0={0.55} w={1} color="#7d1a12" />
			{/* basil top */}
			<Wash d={leaf(96, 98, 16, -60)} p={p} t0={0.66} color={C.basil} op={1} />
			<Wash d={leaf(98, 99, 14, 10)} p={p} t0={0.68} color={C.basil} op={1} />
			<Ink d={`${leaf(96, 98, 16, -60)} ${leaf(98, 99, 14, 10)}`} p={p} t0={0.55} w={0.9} />
			{/* parmesan */}
			{dots(17, 22, 98, 108, 26, 10).map((d, i) =>
				seg(p, 0.75) * 22 > i ? <rect key={i} x={d.x} y={d.y} width={2.2} height={1.6} transform={`rotate(${d.a} ${d.x} ${d.y})`} fill="#fff6d8" stroke={INK} strokeWidth={0.3} /> : null,
			)}
			{/* fork with twirl */}
			<Ink d="M150 30 L 132 92" p={p} t0={0.2} w={3} />
			<Ink d="M126 90 L 122 106 M131 92 L 127 108 M136 94 L 132 110 M141 96 L 137 112" p={p} t0={0.25} w={1.6} />
			<Wash d={ell(132, 102, 13, 9)} p={p} t0={0.55} color={C.cheese} op={0.9} />
			<Ink d={`M120 98 c 6 -6 18 -6 24 0 M119 104 c 6 -6 20 -6 26 0 M120 110 c 6 -5 18 -5 24 0`} p={p} t0={0.35} w={1.4} />
			<Steam x={70} y={84} frame={frame} p={p} n={3} h={40} />
		</g>
	);
};

/* ------------------------------- LIBANON ------------------------------- */
const Shawarma: React.FC<DP> = ({p}) => {
	return (
		<g>
			<Wash d={ell(106, 172, 52, 10)} p={p} t0={0.3} color={INK} op={0.18} />
			{/* filling bursting out at top */}
			<Wash d="M58 64 C 62 40, 86 30, 100 40 C 114 26, 140 36, 142 60 L 132 70 L 66 74 Z" p={p} t0={0.4} color={C.meat} op={0.9} />
			<Wash d="M58 64 C 54 52, 66 44, 74 50 C 70 58, 66 66, 62 70 Z M136 50 C 148 46, 152 60, 142 66 L 134 66 Z" p={p} t0={0.45} color={C.lettuce} op={0.95} />
			<Wash d={ell(96, 52, 9, 5)} p={p} t0={0.5} color={C.tomato} op={0.95} />
			<Wash d={ell(118, 50, 8, 4.5)} p={p} t0={0.52} color={C.tomato} op={0.95} />
			<Ink d="M58 64 C 54 52, 66 44, 74 50 M66 48 C 74 36, 88 34, 96 42 C 104 30, 124 30, 128 42 C 138 40, 152 48, 144 64" p={p} t0={0.15} w={1.8} />
			<Ink d={`${ell(96, 52, 9, 5)} ${ell(118, 50, 8, 4.5)}`} p={p} t0={0.25} w={1.2} />
			<Ink d="M76 56 q 8 -6 14 2 M104 58 q 6 -6 12 0 M84 46 l 10 6" p={p} t0={0.35} w={1.6} color={C.char} />
			{/* white garlic sauce drip */}
			<Wash d="M80 64 q 6 10 2 18 q 6 -2 8 -14 Z" p={p} t0={0.6} color="#fbf6e8" op={1} />
			{/* wrap */}
			<Wash d="M56 66 C 80 74, 120 74, 146 64 L 108 176 C 104 182, 96 182, 92 176 Z" p={p} t0={0.35} color={C.tortilla} op={0.95} />
			<Wash d="M120 70 C 132 68, 140 66, 146 64 L 108 176 C 106 178, 104 180, 102 180 Z" p={p} t0={0.45} color="#b88a4a" op={0.55} />
			<Ink d="M56 66 C 80 74, 120 74, 146 64 L 108 176 C 104 182, 96 182, 92 176 Z" p={p} t0={0.05} w={2.4} />
			<Ink d="M70 72 C 86 100, 92 140, 96 176 M128 70 C 120 100, 110 130, 104 150" p={p} t0={0.2} w={1.2} op={0.7} />
			{/* grill marks */}
			{[0, 1, 2, 3].map((i) => (
				<Ink key={i} d={`M${78 + i * 12} ${92 + i * 6} l 10 -4`} p={p} t0={0.55 + i * 0.02} w={2.4} color={C.char} op={0.65} />
			))}
			{/* paper sleeve */}
			<Wash d="M76 126 L 126 120 L 108 176 C 104 182, 96 182, 92 176 Z" p={p} t0={0.5} color="#f4ecd8" op={0.95} />
			<Ink d="M76 126 L 126 120 M76 126 L 92 176 M126 120 L 108 176" p={p} t0={0.3} w={1.8} />
			<Ink d="M82 134 L 120 130 M86 146 L 116 142" p={p} t0={0.45} w={0.9} op={0.6} />
			<Wash d="M84 138 L 118 134 L 116 140 L 85 144 Z" p={p} t0={0.65} color="#b3161c" op={0.75} />
		</g>
	);
};

const Hummus: React.FC<DP> = ({p}) => {
	const cx = 92;
	const cy = 112;
	const chick = [
		[80, 104],
		[96, 100],
		[108, 110],
		[88, 116],
	];
	const pap = dots(23, 26, cx, cy - 2, 44, 18);
	return (
		<g>
			<Plate p={p} cx={cx} cy={cy + 6} rx={80} ry={44} t0={0} color="#e2d6bd" />
			<Wash d={ell(cx, cy, 62, 32)} p={p} t0={0.3} color={C.hummus} op={0.95} />
			{/* swirl grooves */}
			<Ink d={`M${cx - 54} ${cy} A 54 27 0 1 1 ${cx + 54} ${cy} M${cx - 40} ${cy + 2} A 40 19 0 1 0 ${cx + 40} ${cy + 2} M${cx - 26} ${cy} A 26 12 0 1 1 ${cx + 26} ${cy}`} p={p} t0={0.12} w={1.3} op={0.7} />
			{/* olive oil pool */}
			<Wash d={ell(cx, cy, 22, 10)} p={p} t0={0.5} color={C.oil} op={0.75} />
			<Ink d={ell(cx, cy, 22, 10)} p={p} t0={0.35} w={1} op={0.6} />
			{chick.map(([x, y], i) => (
				<g key={i}>
					<Wash d={circ(x, y, 4.5)} p={p} t0={0.55 + i * 0.02} color="#e8c37a" op={1} />
					<Ink d={`${circ(x, y, 4.5)} M${x - 1} ${y - 4} q 2 3 0 6`} p={p} t0={0.4 + i * 0.03} w={1} />
				</g>
			))}
			{pap.map((d, i) => (seg(p, 0.7) * 26 > i ? <circle key={i} cx={d.x} cy={d.y} r={0.8 + d.r * 0.8} fill={C.paprika} opacity={0.85} /> : null))}
			<Wash d={leaf(112, 96, 10, -40)} p={p} t0={0.72} color={C.green} op={1} />
			<Wash d={leaf(70, 112, 9, 200)} p={p} t0={0.74} color={C.green} op={1} />
			{/* pita triangles */}
			{[
				[150, 80, -20],
				[164, 116, 10],
				[148, 150, 30],
			].map(([x, y, a], i) => (
				<g key={`p${i}`} transform={`rotate(${a} ${x} ${y})`}>
					<Wash d={`M${x - 22} ${y + 12} L ${x + 22} ${y + 12} L ${x} ${y - 20} Z`} p={p} t0={0.45 + i * 0.04} color={C.breadLight} op={1} />
					<Ink d={`M${x - 22} ${y + 12} L ${x + 22} ${y + 12} L ${x} ${y - 20} Z`} p={p} t0={0.2 + i * 0.05} w={1.8} />
					<Ink d={`M${x - 8} ${y + 2} l 3 0 M${x + 4} ${y - 4} l 2 1 M${x + 6} ${y + 6} l 3 0`} p={p} t0={0.6} w={1.4} color={C.char} op={0.6} />
				</g>
			))}
		</g>
	);
};

/* ------------------------------- JAPAN ------------------------------- */
const Sushi: React.FC<DP> = ({p}) => {
	const nigiri = (x: number, y: number, i: number) => (
		<g key={`n${i}`}>
			<Wash d={ell(x, y + 6, 22, 11)} p={p} t0={0.4} color={C.rice} op={1} />
			<Ink d={ell(x, y + 6, 22, 11)} p={p} t0={0.12 + i * 0.04} w={1.6} />
			{dots(30 + i, 10, x, y + 8, 16, 6).map((d, k) => (
				<Ink key={k} d={ell(d.x, d.y, 2, 1.1)} p={p} t0={0.3} w={0.6} op={0.6} />
			))}
			<Wash d={`M${x - 24} ${y + 2} C ${x - 20} ${y - 12}, ${x + 18} ${y - 14}, ${x + 26} ${y} C ${x + 18} ${y + 6}, ${x - 18} ${y + 8}, ${x - 24} ${y + 2} Z`} p={p} t0={0.45} color={C.salmon} op={1} />
			<Ink d={`M${x - 24} ${y + 2} C ${x - 20} ${y - 12}, ${x + 18} ${y - 14}, ${x + 26} ${y} C ${x + 18} ${y + 6}, ${x - 18} ${y + 8}, ${x - 24} ${y + 2} Z`} p={p} t0={0.18 + i * 0.04} w={1.8} />
			{[-14, -6, 2, 10, 18].map((o, k) => (
				<Ink key={`s${k}`} d={`M${x + o} ${y - 7} q 3 5 -1 10`} p={p} t0={0.5 + k * 0.02} w={1.6} color="#fff3e2" />
			))}
		</g>
	);
	const maki = (x: number, y: number, i: number) => (
		<g key={`m${i}`}>
			<Wash d={`M${x - 15} ${y} L ${x - 15} ${y + 12} A 15 7 0 0 0 ${x + 15} ${y + 12} L ${x + 15} ${y} Z`} p={p} t0={0.45} color={C.nori} op={0.95} />
			<Wash d={ell(x, y, 15, 7)} p={p} t0={0.45} color={C.nori} op={1} />
			<Wash d={ell(x, y, 12, 5.4)} p={p} t0={0.5} color={C.rice} op={1} />
			<Wash d={ell(x, y, 4.5, 2.4)} p={p} t0={0.55} color={i % 2 ? C.salmon : '#7aa64a'} op={1} />
			<Ink d={`${ell(x, y, 15, 7)} M${x - 15} ${y} L ${x - 15} ${y + 12} A 15 7 0 0 0 ${x + 15} ${y + 12} L ${x + 15} ${y}`} p={p} t0={0.15 + i * 0.04} w={1.6} />
			<Ink d={ell(x, y, 4.5, 2.4)} p={p} t0={0.3} w={1} />
		</g>
	);
	return (
		<g>
			{/* wooden geta board */}
			<Wash d="M14 116 L 172 82 L 190 108 L 32 146 Z" p={p} t0={0.3} color={C.wood} op={0.75} />
			<Wash d="M32 146 L 190 108 L 190 116 L 32 156 Z" p={p} t0={0.35} color="#6a4220" op={0.85} />
			<Ink d="M14 116 L 172 82 L 190 108 L 32 146 Z M32 146 L 32 156 L 190 116 L 190 108 M14 116 L 14 124 L 32 156" p={p} t0={0} w={2} />
			<Ink d="M30 120 L 170 90 M40 128 L 178 98 M50 136 L 184 104" p={p} t0={0.2} w={0.7} op={0.45} />
			{nigiri(62, 108, 0)}
			{nigiri(110, 98, 1)}
			{maki(146, 96, 0)}
			{maki(158, 112, 1)}
			{maki(132, 116, 2)}
			{/* wasabi + ginger */}
			<Wash d="M48 128 C 50 120, 64 120, 64 128 C 60 132, 52 132, 48 128 Z" p={p} t0={0.55} color="#8ab83a" op={1} />
			<Ink d="M48 128 C 50 120, 64 120, 64 128 C 60 132, 52 132, 48 128 Z" p={p} t0={0.35} w={1.2} />
			<Wash d="M74 132 C 80 124, 92 124, 94 130 C 88 134, 80 136, 74 132 Z" p={p} t0={0.58} color="#f2b4a4" op={1} />
			<Ink d="M74 132 C 80 124, 92 124, 94 130 C 88 134, 80 136, 74 132 Z M78 130 q 6 -4 12 -1" p={p} t0={0.38} w={1.1} />
			{/* chopsticks */}
			<Ink d="M24 70 L 150 40 M26 78 L 152 52" p={p} t0={0.25} w={3} />
			<Wash d="M24 68 L 150 38 L 151 42 L 25 72 Z M26 76 L 152 50 L 153 54 L 27 80 Z" p={p} t0={0.5} color="#2a1a10" op={0.9} />
		</g>
	);
};

const Ramen: React.FC<DP> = ({p, frame}) => {
	const cx = 96;
	const cy = 96;
	const noodles = Array.from({length: 8}).map(
		(_, i) => `M${cx - 50 + i * 2} ${cy + 4 + i * 2} C ${cx - 30} ${cy - 6 + i * 3}, ${cx - 10} ${cy + 14 + i}, ${cx + 10} ${cy + 2 + i * 2} S ${cx + 40} ${cy + 10 + i}, ${cx + 52 - i * 2} ${cy + 2 + i * 2}`,
	);
	const scallion = dots(61, 12, cx + 10, cy + 4, 40, 14);
	return (
		<g>
			{/* bowl body */}
			<Wash d={`M${cx - 74} ${cy} C ${cx - 70} ${cy + 66}, ${cx + 70} ${cy + 66}, ${cx + 74} ${cy} Z`} p={p} t0={0.3} color="#7a1f18" op={0.85} />
			<Ink d={`M${cx - 74} ${cy} C ${cx - 70} ${cy + 66}, ${cx + 70} ${cy + 66}, ${cx + 74} ${cy}`} p={p} t0={0} w={2.6} />
			<Ink d={`M${cx - 28} ${cy + 46} L ${cx - 24} ${cy + 56} L ${cx + 24} ${cy + 56} L ${cx + 28} ${cy + 46}`} p={p} t0={0.1} w={1.8} />
			<Ink d={`M${cx - 60} ${cy + 22} C ${cx - 30} ${cy + 34}, ${cx + 30} ${cy + 34}, ${cx + 60} ${cy + 22}`} p={p} t0={0.2} w={1.2} op={0.7} />
			{/* wave pattern */}
			{[0, 1, 2, 3, 4].map((i) => (
				<Ink key={`w${i}`} d={`M${cx - 52 + i * 22} ${cy + 36} q 6 -8 12 0 q 4 4 8 0`} p={p} t0={0.4 + i * 0.03} w={1.2} color="#f3e4c4" />
			))}
			{/* broth */}
			<Wash d={ell(cx, cy, 74, 22)} p={p} t0={0.35} color="#d79a4a" op={0.95} />
			<Ink d={ell(cx, cy, 74, 22)} p={p} t0={0.05} w={2.4} />
			{noodles.map((d, i) => (
				<Ink key={i} d={d} p={p} t0={0.2 + i * 0.02} w={1.6} color="#7a5a1a" op={0.9} />
			))}
			{/* chashu */}
			{[
				[cx + 30, cy - 4],
				[cx + 44, cy + 4],
			].map(([x, y], i) => (
				<g key={`c${i}`}>
					<Wash d={ell(x, y, 15, 8)} p={p} t0={0.5 + i * 0.02} color="#c48a6a" op={1} />
					<Ink d={`${ell(x, y, 15, 8)} ${ell(x, y, 9, 4.5)}`} p={p} t0={0.3 + i * 0.03} w={1.3} />
				</g>
			))}
			{/* egg halves */}
			{[
				[cx - 34, cy - 2],
				[cx - 14, cy + 6],
			].map(([x, y], i) => (
				<g key={`e${i}`}>
					<Wash d={ell(x, y, 12, 8)} p={p} t0={0.5} color="#fbf3dc" op={1} />
					<Wash d={ell(x, y, 6, 4.4)} p={p} t0={0.55} color={C.yolk} op={1} />
					<Ink d={ell(x, y, 12, 8)} p={p} t0={0.32 + i * 0.03} w={1.3} />
				</g>
			))}
			{/* nori sheet */}
			<Wash d={`M${cx + 6} ${cy - 2} L ${cx + 14} ${cy - 46} L ${cx + 36} ${cy - 42} L ${cx + 22} ${cy + 2} Z`} p={p} t0={0.55} color={C.nori} op={0.95} />
			<Ink d={`M${cx + 6} ${cy - 2} L ${cx + 14} ${cy - 46} L ${cx + 36} ${cy - 42} L ${cx + 22} ${cy + 2} Z`} p={p} t0={0.35} w={1.4} />
			{scallion.map((d, i) => (seg(p, 0.7) * 12 > i ? <ellipse key={i} cx={d.x} cy={d.y} rx={2.4} ry={1.6} fill="#9cc23a" stroke={INK} strokeWidth={0.5} /> : null))}
			{/* chopsticks lifting noodles */}
			<Ink d={`M${cx - 70} ${cy - 70} L ${cx - 6} ${cy - 18} M${cx - 62} ${cy - 76} L ${cx + 2} ${cy - 24}`} p={p} t0={0.25} w={3} />
			<Ink d={`M${cx - 8} ${cy - 20} C ${cx - 12} ${cy - 4}, ${cx - 4} ${cy}, ${cx - 6} ${cy + 6} M${cx - 4} ${cy - 22} C ${cx - 2} ${cy - 6}, ${cx + 4} ${cy - 2}, ${cx} ${cy + 6}`} p={p} t0={0.45} w={1.6} color="#7a5a1a" />
			<Steam x={cx - 30} y={cy - 26} frame={frame} p={p} n={3} h={46} />
		</g>
	);
};

/* ------------------------------- MEXIKO ------------------------------- */
const Tacos: React.FC<DP> = ({p}) => {
	const taco = (x: number, y: number, i: number) => {
		const shell = `M${x - 34} ${y} C ${x - 34} ${y + 40}, ${x + 34} ${y + 40}, ${x + 34} ${y}`;
		return (
			<g key={i}>
				{/* filling */}
				<Wash d={`M${x - 32} ${y} C ${x - 24} ${y - 14}, ${x + 24} ${y - 14}, ${x + 32} ${y} Z`} p={p} t0={0.42 + i * 0.03} color={C.meat} op={0.95} />
				<Wash d={`M${x - 34} ${y + 2} C ${x - 30} ${y - 10}, ${x - 18} ${y - 14}, ${x - 10} ${y - 8} C ${x} ${y - 16}, ${x + 18} ${y - 14}, ${x + 34} ${y + 2} Z`} p={p} t0={0.48 + i * 0.03} color={C.lettuce} op={0.85} />
				{[-18, 0, 16].map((o, k) => (
					<g key={k}>
						<Wash d={ell(x + o, y - 8 - (k % 2) * 3, 5, 3.5)} p={p} t0={0.55} color={C.tomato} op={1} />
						<Ink d={ell(x + o, y - 8 - (k % 2) * 3, 5, 3.5)} p={p} t0={0.4} w={0.9} />
					</g>
				))}
				{[-24, -8, 8, 22].map((o, k) => (
					<Ink key={`ch${k}`} d={`M${x + o} ${y - 4} l 4 -5`} p={p} t0={0.6} w={2} color="#e9b23a" />
				))}
				<Ink d={`M${x - 34} ${y + 2} C ${x - 28} ${y - 10}, ${x - 18} ${y - 14}, ${x - 10} ${y - 8} C ${x} ${y - 16}, ${x + 20} ${y - 14}, ${x + 34} ${y + 2}`} p={p} t0={0.2 + i * 0.05} w={1.4} />
				{/* shell */}
				<Wash d={`${shell} Z`} p={p} t0={0.38 + i * 0.03} color={C.tortilla} op={1} />
				<Ink d={shell} p={p} t0={0.05 + i * 0.05} w={2.4} />
				<Ink d={`M${x - 26} ${y + 6} C ${x - 22} ${y + 28}, ${x + 22} ${y + 28}, ${x + 26} ${y + 6}`} p={p} t0={0.3} w={1} op={0.5} />
				{[0, 1, 2, 3].map((k) => (
					<Ink key={`sp${k}`} d={circ(x - 14 + k * 10, y + 16 + (k % 2) * 4, 1.4)} p={p} t0={0.6} w={1} color={C.char} op={0.6} />
				))}
			</g>
		);
	};
	return (
		<g>
			<Plate p={p} cx={100} cy={128} rx={92} ry={42} t0={0} color="#e8dcc2" />
			{taco(66, 104, 0)}
			{taco(132, 104, 1)}
			{/* lime wedge */}
			<Wash d="M86 150 C 92 136, 112 136, 118 150 Z" p={p} t0={0.6} color={C.lime} op={1} />
			<Ink d="M86 150 C 92 136, 112 136, 118 150 Z M102 150 L 102 140 M94 150 L 97 142 M110 150 L 107 142" p={p} t0={0.4} w={1.3} />
			{/* chili */}
			<Wash d="M150 152 C 160 146, 176 146, 184 136 C 186 146, 172 158, 152 158 Z" p={p} t0={0.62} color={C.chili} op={1} />
			<Ink d="M150 152 C 160 146, 176 146, 184 136 C 186 146, 172 158, 152 158 Z M150 155 q -6 -2 -8 -8" p={p} t0={0.42} w={1.3} />
		</g>
	);
};

const Burrito: React.FC<DP> = ({p}) => {
	return (
		<g>
			<Plate p={p} cx={100} cy={130} rx={90} ry={40} t0={0} color="#e8dcc2" />
			{/* foil-wrapped half */}
			<Wash d="M20 120 L 86 84 L 112 132 L 46 166 Z" p={p} t0={0.35} color={C.foil} op={1} />
			<Ink d="M20 120 L 86 84 L 112 132 L 46 166 Z M30 132 L 92 96 M38 146 L 100 110 M26 126 l 10 6 l -4 6" p={p} t0={0.05} w={1.8} />
			<Ink d="M40 120 l 8 4 M60 110 l 6 6 M70 140 l 8 2" p={p} t0={0.3} w={1.6} color="#fff" />
			{/* tortilla body */}
			<Wash d="M86 84 C 110 70, 150 64, 170 74 L 178 112 C 160 128, 132 130, 112 132 Z" p={p} t0={0.38} color={C.tortilla} op={1} />
			<Ink d="M86 84 C 110 70, 150 64, 170 74 M112 132 C 132 130, 160 128, 178 112" p={p} t0={0.12} w={2.2} />
			<Ink d="M96 96 C 120 86, 150 82, 168 86 M104 116 C 128 110, 152 106, 172 100" p={p} t0={0.3} w={0.9} op={0.5} />
			{[0, 1, 2, 3, 4].map((k) => (
				<Ink key={k} d={circ(110 + k * 12, 92 + (k % 2) * 16, 1.8)} p={p} t0={0.6} w={1.2} color={C.char} op={0.6} />
			))}
			{/* cut face with layers */}
			<Wash d={ell(174, 93, 14, 22)} p={p} t0={0.42} color="#f4ead0" op={1} />
			<Wash d={ell(174, 93, 11, 18)} p={p} t0={0.46} color={C.rice} op={1} />
			<Wash d="M166 86 C 172 78, 182 80, 184 90 L 172 96 Z" p={p} t0={0.5} color={C.meat} op={1} />
			<Wash d="M164 98 C 170 92, 180 94, 184 100 C 180 108, 168 110, 164 98 Z" p={p} t0={0.52} color={C.bean} op={1} />
			<Wash d={ell(176, 84, 4, 3)} p={p} t0={0.55} color={C.tomato} op={1} />
			<Wash d={ell(168, 104, 3, 2.4)} p={p} t0={0.56} color={C.lettuce} op={1} />
			<Wash d={ell(180, 102, 3.4, 2.4)} p={p} t0={0.57} color={C.cheese} op={1} />
			<Ink d={`${ell(174, 93, 14, 22)} ${ell(174, 93, 11, 18)}`} p={p} t0={0.18} w={1.8} />
			{/* salsa */}
			<Wash d={ell(150, 150, 16, 7)} p={p} t0={0.6} color={C.tomato} op={0.9} />
			<Ink d={`${ell(150, 150, 16, 7)} ${ell(150, 148, 16, 7)}`} p={p} t0={0.4} w={1.3} />
		</g>
	);
};

/* ------------------------------- THAILAND ------------------------------- */
const PadThai: React.FC<DP> = ({p}) => {
	const cx = 96;
	const cy = 116;
	const r = rng(77);
	const noodles = Array.from({length: 18}).map(() => {
		const x0 = cx - 50 + r() * 80;
		const y0 = cy - 18 + r() * 30;
		return `M${x0} ${y0} c ${10 + r() * 10} ${-8 + r() * 6}, ${16 + r() * 10} ${6 + r() * 8}, ${28 + r() * 10} ${-2 + r() * 6}`;
	});
	const shrimp = (x: number, y: number, a: number, i: number) => (
		<g key={i} transform={`rotate(${a} ${x} ${y})`}>
			<Wash d={`M${x - 12} ${y} C ${x - 12} ${y - 14}, ${x + 12} ${y - 14}, ${x + 12} ${y} C ${x + 6} ${y}, ${x + 6} ${y - 6}, ${x} ${y - 6} C ${x - 6} ${y - 6}, ${x - 6} ${y}, ${x - 12} ${y} Z`} p={p} t0={0.5} color={C.shrimp} op={1} />
			<Ink d={`M${x - 12} ${y} C ${x - 12} ${y - 14}, ${x + 12} ${y - 14}, ${x + 12} ${y} C ${x + 6} ${y}, ${x + 6} ${y - 6}, ${x} ${y - 6} C ${x - 6} ${y - 6}, ${x - 6} ${y}, ${x - 12} ${y} Z M${x - 6} ${y - 10} l 2 4 M${x} ${y - 11} l 0 5 M${x + 6} ${y - 10} l -2 4 M${x + 12} ${y} l 5 3 l -1 -6`} p={p} t0={0.3 + i * 0.03} w={1.2} />
		</g>
	);
	return (
		<g>
			<Plate p={p} cx={cx} cy={cy + 6} rx={90} ry={48} t0={0} color="#ecdcc0" />
			<Wash d={ell(cx, cy, 60, 28)} p={p} t0={0.32} color="#d9a24a" op={0.9} />
			{noodles.map((d, i) => (
				<Ink key={i} d={d} p={p} t0={0.12 + i * 0.012} w={2} color="#8a5a1a" op={0.85} />
			))}
			{shrimp(76, 108, -15, 0)}
			{shrimp(108, 100, 20, 1)}
			{shrimp(118, 124, 170, 2)}
			{/* bean sprouts */}
			{[0, 1, 2, 3, 4].map((k) => (
				<Ink key={`b${k}`} d={`M${62 + k * 10} ${126 - (k % 2) * 6} q 4 -8 10 -6`} p={p} t0={0.5 + k * 0.02} w={1.6} color="#f6f0d8" />
			))}
			{/* peanuts */}
			{dots(31, 18, cx + 4, cy - 2, 34, 12).map((d, i) =>
				seg(p, 0.7) * 18 > i ? <ellipse key={i} cx={d.x} cy={d.y} rx={2.4} ry={1.6} transform={`rotate(${d.a} ${d.x} ${d.y})`} fill="#c79a5a" stroke={INK} strokeWidth={0.5} /> : null,
			)}
			{/* coriander + lime */}
			<Wash d={`${leaf(96, 96, 10, -70)} ${leaf(98, 96, 9, 10)} ${leaf(96, 97, 9, 140)}`} p={p} t0={0.66} color={C.green} op={1} />
			<Wash d="M150 120 C 156 104, 176 104, 182 120 Z" p={p} t0={0.62} color={C.lime} op={1} />
			<Ink d="M150 120 C 156 104, 176 104, 182 120 Z M166 120 L 166 108 M158 120 L 161 111 M174 120 L 171 111" p={p} t0={0.42} w={1.3} />
			{/* chopsticks */}
			<Ink d="M30 60 L 170 76 M28 68 L 168 84" p={p} t0={0.25} w={2.6} />
		</g>
	);
};

const MangoRice: React.FC<DP> = ({p}) => {
	const grains = dots(91, 40, 70, 110, 32, 18);
	const slices = [0, 1, 2, 3, 4].map((i) => {
		const x = 112 + i * 13;
		const y = 112 - i * 3;
		return `M${x - 8} ${y + 14} C ${x - 10} ${y - 4}, ${x + 6} ${y - 22}, ${x + 16} ${y - 18} C ${x + 10} ${y - 6}, ${x + 6} ${y + 8}, ${x + 2} ${y + 16} Z`;
	});
	return (
		<g>
			<Plate p={p} cx={100} cy={124} rx={90} ry={44} t0={0} color="#efe5cf" />
			{/* banana leaf */}
			<Wash d="M24 118 C 50 84, 150 76, 184 104 C 160 140, 60 150, 24 118 Z" p={p} t0={0.3} color="#5f8a34" op={0.8} />
			<Ink d="M24 118 C 50 84, 150 76, 184 104 C 160 140, 60 150, 24 118 Z M24 118 C 80 112, 130 106, 184 104" p={p} t0={0.06} w={1.6} />
			{/* sticky rice dome */}
			<Wash d="M38 122 C 38 82, 102 82, 102 122 C 90 132, 50 132, 38 122 Z" p={p} t0={0.38} color={C.rice} op={1} />
			<Ink d="M38 122 C 38 82, 102 82, 102 122 C 90 132, 50 132, 38 122 Z" p={p} t0={0.12} w={2} />
			{grains.map((g, i) => (
				<Ink key={i} d={ell(g.x, g.y, 2.4, 1.2)} p={p} t0={0.3 + (i / grains.length) * 0.3} w={0.6} op={0.6} />
			))}
			{/* coconut cream + sesame */}
			<Wash d="M50 100 C 60 92, 80 92, 90 100 C 86 106, 78 104, 74 110 C 70 104, 56 108, 50 100 Z" p={p} t0={0.6} color="#fffaf0" op={1} />
			{dots(13, 10, 70, 102, 16, 5).map((d, i) =>
				seg(p, 0.75) * 10 > i ? <ellipse key={`se${i}`} cx={d.x} cy={d.y} rx={1.4} ry={0.8} fill="#2a1a10" transform={`rotate(${d.a} ${d.x} ${d.y})`} /> : null,
			)}
			{/* mango slices fanned */}
			{slices.map((d, i) => (
				<g key={`m${i}`}>
					<Wash d={d} p={p} t0={0.45 + i * 0.03} color={C.mango} op={1} />
					<Ink d={d} p={p} t0={0.2 + i * 0.03} w={1.4} />
				</g>
			))}
			<Ink d="M110 122 c 8 -10 40 -18 66 -20" p={p} t0={0.5} w={0.8} op={0.5} />
			<Wash d={leaf(150, 132, 16, 20)} p={p} t0={0.66} color="#7aa64a" op={1} />
		</g>
	);
};

/* ------------------------------- INDIEN ------------------------------- */
const Curry: React.FC<DP> = ({p, frame}) => {
	const cx = 92;
	const cy = 100;
	const chunks = [
		[cx - 24, cy - 2],
		[cx + 8, cy - 8],
		[cx + 26, cy + 4],
		[cx - 6, cy + 10],
	];
	return (
		<g>
			{/* karahi / copper bowl */}
			<Wash d={`M${cx - 66} ${cy} C ${cx - 60} ${cy + 54}, ${cx + 60} ${cy + 54}, ${cx + 66} ${cy} Z`} p={p} t0={0.3} color="#b56a2a" op={0.85} />
			<Ink d={`M${cx - 66} ${cy} C ${cx - 60} ${cy + 54}, ${cx + 60} ${cy + 54}, ${cx + 66} ${cy}`} p={p} t0={0} w={2.6} />
			<Ink d={hatchEllipse(cx, cy + 22, 60, 26, 4, 75, (x, y) => y > cy + 10 && x > cx + 10)} p={p} t0={0.3} w={0.7} op={0.6} />
			<Ink d={`M${cx - 70} ${cy - 4} c -10 0 -14 10 -6 14 M${cx + 70} ${cy - 4} c 10 0 14 10 6 14`} p={p} t0={0.1} w={2.4} />
			<Wash d={ell(cx, cy, 66, 20)} p={p} t0={0.35} color={C.curry} op={1} />
			<Ink d={ell(cx, cy, 66, 20)} p={p} t0={0.05} w={2.4} />
			{chunks.map(([x, y], i) => (
				<g key={i}>
					<Wash d={`M${x - 8} ${y} q 2 -8 10 -6 q 8 2 6 8 q -6 6 -16 -2 Z`} p={p} t0={0.5 + i * 0.02} color="#e9b46a" op={1} />
					<Ink d={`M${x - 8} ${y} q 2 -8 10 -6 q 8 2 6 8 q -6 6 -16 -2 Z`} p={p} t0={0.3 + i * 0.03} w={1.2} />
				</g>
			))}
			{/* cream swirl */}
			<Ink d={`M${cx - 30} ${cy + 2} C ${cx - 10} ${cy - 12}, ${cx + 20} ${cy - 10}, ${cx + 14} ${cy} C ${cx + 8} ${cy + 8}, ${cx - 10} ${cy + 4}, ${cx - 2} ${cy - 2}`} p={p} t0={0.55} w={2.6} color="#fff4e0" />
			<Wash d={`${leaf(cx + 18, cy - 10, 9, -50)} ${leaf(cx - 20, cy - 8, 8, 200)} ${leaf(cx + 34, cy - 2, 8, 30)}`} p={p} t0={0.65} color={C.green} op={1} />
			{/* rice bowl */}
			<Wash d={`M128 150 C 130 174, 182 174, 184 150 Z`} p={p} t0={0.4} color="#e9e0c8" op={1} />
			<Ink d={`M128 150 C 130 174, 182 174, 184 150`} p={p} t0={0.2} w={2} />
			<Wash d="M128 150 C 132 134, 180 134, 184 150 Z" p={p} t0={0.45} color={C.rice} op={1} />
			<Ink d="M128 150 C 132 134, 180 134, 184 150 Z" p={p} t0={0.25} w={1.6} />
			{dots(19, 16, 156, 144, 22, 5).map((g, i) => (
				<Ink key={`r${i}`} d={ell(g.x, g.y, 2.4, 1)} p={p} t0={0.45} w={0.6} op={0.6} />
			))}
			<Steam x={cx} y={cy - 18} frame={frame} p={p} n={3} h={44} />
		</g>
	);
};

const Naan: React.FC<DP> = ({p}) => {
	const bubbles = dots(55, 14, 98, 104, 52, 30);
	return (
		<g>
			<Wash d="M24 120 C 18 70, 120 40, 176 70 C 196 96, 170 150, 110 156 C 60 160, 28 150, 24 120 Z" p={p} t0={0.2} color={INK} op={0.15} />
			<Wash d="M20 112 C 14 64, 118 34, 172 62 C 192 88, 166 142, 106 148 C 56 152, 24 142, 20 112 Z" p={p} t0={0.3} color={C.breadLight} op={1} />
			<Wash d="M120 140 C 150 134, 176 112, 172 62 C 192 88, 166 142, 106 148 Z" p={p} t0={0.4} color={C.bread} op={0.8} />
			<Ink d="M20 112 C 14 64, 118 34, 172 62 C 192 88, 166 142, 106 148 C 56 152, 24 142, 20 112 Z" p={p} t0={0} w={2.4} />
			<Ink d="M30 110 C 30 76, 110 52, 160 70" p={p} t0={0.15} w={1} op={0.5} />
			{bubbles.map((b, i) => (
				<g key={i}>
					<Wash d={ell(b.x, b.y, 5 + b.r * 6, 3 + b.r * 3)} p={p} t0={0.45 + i * 0.01} color="#6a3a14" op={0.65} />
					<Ink d={`M${b.x - 5 - b.r * 5} ${b.y} a ${5 + b.r * 5} ${3 + b.r * 3} 0 0 1 ${10 + b.r * 10} 0`} p={p} t0={0.25 + i * 0.015} w={1.1} />
				</g>
			))}
			{/* butter gloss */}
			<Ink d="M60 90 q 20 -14 50 -10 M70 120 q 30 4 60 -10" p={p} t0={0.6} w={2.2} color="#fff6d8" op={0.9} />
			<Wash d={`${leaf(120, 100, 9, -20)} ${leaf(80, 108, 8, 150)} ${leaf(140, 120, 8, 60)}`} p={p} t0={0.68} color={C.green} op={1} />
		</g>
	);
};

export const DISH_ART: Record<DishId, React.FC<DP>> = {
	doener: Doener,
	adana: Adana,
	baklava: Baklava,
	pizza: Pizza,
	pasta: Pasta,
	shawarma: Shawarma,
	hummus: Hummus,
	sushi: Sushi,
	ramen: Ramen,
	tacos: Tacos,
	burrito: Burrito,
	padthai: PadThai,
	mangorice: MangoRice,
	curry: Curry,
	naan: Naan,
};

/** A dish drawing placed on the map, centred at (x, y), `size` world units wide. */
export const DishOnMap: React.FC<{id: DishId; x: number; y: number; size: number; p: number; frame: number}> = ({id, x, y, size, p, frame}) => {
	const Art = DISH_ART[id];
	const s = size / 200;
	const pop = 0.92 + 0.08 * Math.min(1, p * 3);
	return (
		<g transform={`translate(${x - 100 * s * pop} ${y - 100 * s * pop}) scale(${s * pop})`}>
			<Art p={p} frame={frame} />
		</g>
	);
};
