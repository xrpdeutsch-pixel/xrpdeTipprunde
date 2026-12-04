import React from 'react';
import type {FlagId} from '../config/types';
import type {XY} from '../geo';
import {rng} from '../rand';
import {FONT_ITALIC, FONT_MAP, INK, RED, RED_DARK} from '../theme';
import {clamp01, easeOut, easeOutBack, range} from '../timeline';

/* ---------------- big painted red X ---------------- */
const brush = (len: number, w: number) => {
	// tapered brush stroke along +x, centred
	const h = len / 2;
	return `M${-h} ${-w * 0.25} C ${-h * 0.5} ${-w * 0.62}, ${h * 0.4} ${-w * 0.58}, ${h} ${-w * 0.12}
	L ${h * 1.02} ${w * 0.08} C ${h * 0.45} ${w * 0.5}, ${-h * 0.45} ${w * 0.58}, ${-h * 0.98} ${w * 0.32} Z`;
};

export const XMark: React.FC<{at: XY; frame: number; start: number; size: number; seed: number}> = ({at, frame, start, size, seed}) => {
	if (frame < start - 8) return null;
	const s1 = clamp01((frame - start + 8) / 5);
	const s2 = clamp01((frame - start + 2) / 5);
	const pop = frame < start ? 1.25 : 1 + 0.25 * Math.exp(-(frame - start) / 3) * Math.cos((frame - start) * 0.9);
	const r = rng(seed);
	const splat = Array.from({length: 14}).map(() => {
		const a = r() * Math.PI * 2;
		const d = size * (0.45 + r() * 0.5);
		return {x: Math.cos(a) * d, y: Math.sin(a) * d * 0.9, r: size * (0.012 + r() * 0.035)};
	});
	const sp = clamp01((frame - start) / 4);
	const L = size * 1.25;
	const W = size * 0.24;
	const clipId = `xclip-${seed}`;
	return (
		<g transform={`translate(${at[0]} ${at[1]}) scale(${pop})`}>
			<defs>
				<clipPath id={`${clipId}a`}>
					<rect x={-L / 2 - 4} y={-L} width={(L + 8) * s1} height={L * 2} />
				</clipPath>
				<clipPath id={`${clipId}b`}>
					<rect x={-L / 2 - 4} y={-L} width={(L + 8) * s2} height={L * 2} />
				</clipPath>
			</defs>
			{/* shadow */}
			<g transform={`translate(${size * 0.04} ${size * 0.06})`} opacity={0.25}>
				<path d={brush(L, W)} transform="rotate(42)" fill="#000" clipPath={`url(#${clipId}a)`} />
				<path d={brush(L, W)} transform="rotate(-42) scale(-1 1)" fill="#000" clipPath={`url(#${clipId}b)`} />
			</g>
			<path d={brush(L, W)} transform="rotate(42)" fill={RED} clipPath={`url(#${clipId}a)`} />
			<path d={brush(L * 0.92, W * 0.45)} transform="rotate(42) translate(0 -2)" fill={RED_DARK} opacity={0.45} clipPath={`url(#${clipId}a)`} />
			<path d={brush(L, W)} transform="rotate(-42) scale(-1 1)" fill={RED} clipPath={`url(#${clipId}b)`} />
			<path d={brush(L * 0.92, W * 0.45)} transform="rotate(-42) scale(-1 1) translate(0 2)" fill={RED_DARK} opacity={0.45} clipPath={`url(#${clipId}b)`} />
			{splat.map((p, i) => (
				<circle key={i} cx={p.x * (0.6 + 0.4 * sp)} cy={p.y * (0.6 + 0.4 * sp)} r={p.r * sp} fill={RED} opacity={0.85} />
			))}
		</g>
	);
};

/* ---------------- start marker (origin) ---------------- */
export const StartMarker: React.FC<{at: XY; frame: number; start: number; size: number}> = ({at, frame, start, size}) => {
	if (frame < start) return null;
	const t = easeOutBack(clamp01((frame - start) / 12));
	const ring = clamp01((frame - start) / 16);
	const pulse = (frame - start) % 40 / 40;
	return (
		<g transform={`translate(${at[0]} ${at[1]})`}>
			<circle r={size * 0.5 * (0.4 + pulse * 1.4)} fill="none" stroke={RED} strokeWidth={size * 0.04} opacity={(1 - pulse) * 0.6} />
			<circle r={size * 0.38} fill="none" stroke={RED} strokeWidth={size * 0.07} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ring} transform="rotate(-90)" />
			<circle r={size * 0.16 * t} fill={RED} stroke={RED_DARK} strokeWidth={size * 0.03} />
		</g>
	);
};

/* ---------------- country label in historic lettering ---------------- */
export const CountryLabel: React.FC<{at: XY; text: string; frame: number; start: number; size: number}> = ({at, text, frame, start, size}) => {
	if (frame < start) return null;
	const letters = text.toUpperCase().split('');
	const n = letters.length;
	const sw = clamp01((frame - start - 4) / 14);
	const w = size * n * 0.86;
	return (
		<g transform={`translate(${at[0]} ${at[1]})`}>
			<text fontFamily={FONT_MAP} fontSize={size} textAnchor="middle" letterSpacing={size * 0.22} fill={INK}>
				{letters.map((ch, i) => {
					const o = clamp01((frame - start - i * 1.1) / 6);
					return (
						<tspan key={i} opacity={o} dy={i === 0 ? 0 : undefined}>
							{ch}
						</tspan>
					);
				})}
			</text>
			{/* flourish */}
			<path
				d={`M${-w / 2} ${size * 0.38} C ${-w / 4} ${size * 0.62}, ${-w / 8} ${size * 0.1}, 0 ${size * 0.38} C ${w / 8} ${size * 0.66}, ${w / 4} ${size * 0.14}, ${w / 2} ${size * 0.38}`}
				fill="none"
				stroke={INK}
				strokeWidth={size * 0.05}
				strokeLinecap="round"
				pathLength={1}
				strokeDasharray="1"
				strokeDashoffset={1 - easeOut(sw)}
			/>
			<circle cx={0} cy={size * 0.38} r={size * 0.07 * sw} fill={RED} />
		</g>
	);
};

/* ---------------- dish caption ---------------- */
export const DishCaption: React.FC<{at: XY; text: string; opacity: number; size: number}> = ({at, text, opacity, size}) => (
	<text x={at[0]} y={at[1]} fontFamily={FONT_ITALIC} fontStyle="italic" fontSize={size} textAnchor="middle" fill={INK} opacity={opacity} letterSpacing={size * 0.04}>
		{text}
	</text>
);

/* ---------------- aged flags on a pin ---------------- */
const FlagArt: React.FC<{id: FlagId}> = ({id}) => {
	// 30 x 20 box
	switch (id) {
		case 'de':
			return (
				<>
					<rect width={30} height={6.67} fill="#1a1410" />
					<rect y={6.67} width={30} height={6.67} fill="#b3201c" />
					<rect y={13.33} width={30} height={6.67} fill="#d9a520" />
				</>
			);
		case 'tr':
			return (
				<>
					<rect width={30} height={20} fill="#b3201c" />
					<circle cx={11} cy={10} r={5} fill="#f1e4c8" />
					<circle cx={12.3} cy={10} r={4} fill="#b3201c" />
					<path d="M17.5 10 l3.4 -1.1 -2.1 2.9 0 -3.6 2.1 2.9 Z" fill="#f1e4c8" />
				</>
			);
		case 'it':
			return (
				<>
					<rect width={10} height={20} fill="#2f7a3a" />
					<rect x={10} width={10} height={20} fill="#f1e4c8" />
					<rect x={20} width={10} height={20} fill="#b3201c" />
				</>
			);
		case 'lb':
			return (
				<>
					<rect width={30} height={20} fill="#f1e4c8" />
					<rect width={30} height={5} fill="#b3201c" />
					<rect y={15} width={30} height={5} fill="#b3201c" />
					<path d="M15 6 L19 10.5 L17 10.5 L20 13.5 L10 13.5 L13 10.5 L11 10.5 Z M14.4 13.5 h1.2 v1.5 h-1.2Z" fill="#2f7a3a" />
				</>
			);
		case 'jp':
			return (
				<>
					<rect width={30} height={20} fill="#f1e4c8" />
					<circle cx={15} cy={10} r={6} fill="#b3201c" />
				</>
			);
		case 'mx':
			return (
				<>
					<rect width={10} height={20} fill="#2f7a3a" />
					<rect x={10} width={10} height={20} fill="#f1e4c8" />
					<rect x={20} width={10} height={20} fill="#b3201c" />
					<circle cx={15} cy={10} r={2.6} fill="#7a5a2a" />
				</>
			);
		case 'th':
			return (
				<>
					<rect width={30} height={20} fill="#b3201c" />
					<rect y={3.33} width={30} height={13.33} fill="#f1e4c8" />
					<rect y={6.67} width={30} height={6.67} fill="#26316e" />
				</>
			);
		case 'in':
			return (
				<>
					<rect width={30} height={6.67} fill="#d9822b" />
					<rect y={6.67} width={30} height={6.67} fill="#f1e4c8" />
					<rect y={13.33} width={30} height={6.67} fill="#2f7a3a" />
					<circle cx={15} cy={10} r={2.6} fill="none" stroke="#26316e" strokeWidth={0.6} />
				</>
			);
		default:
			return null;
	}
};

export const FlagPin: React.FC<{at: XY; id: FlagId; frame: number; start: number; size: number}> = ({at, id, frame, start, size}) => {
	if (id === 'none' || frame < start) return null;
	const t = easeOutBack(clamp01((frame - start) / 10), 2.2);
	const k = size / 30;
	const wave = Math.sin(frame * 0.35) * 4;
	const pole = size * 1.5;
	return (
		<g transform={`translate(${at[0]} ${at[1]}) scale(${t})`}>
			<ellipse cx={size * 0.12} cy={size * 0.04} rx={size * 0.16} ry={size * 0.06} fill="#000" opacity={0.25} />
			<line x1={0} y1={0} x2={0} y2={-pole} stroke={INK} strokeWidth={size * 0.06} strokeLinecap="round" />
			<circle cx={0} cy={-pole} r={size * 0.07} fill="#c89b3c" stroke={INK} strokeWidth={size * 0.02} />
			<g transform={`translate(0 ${-pole + size * 0.04}) scale(${k}) skewY(${wave})`}>
				<g opacity={0.88}>
					<FlagArt id={id} />
				</g>
				{/* aged sheen + outline */}
				<rect width={30} height={20} fill="url(#flagShade)" />
				<rect width={30} height={20} fill="none" stroke={INK} strokeWidth={0.7} />
			</g>
		</g>
	);
};

/* ---------------- visited country wash ---------------- */
export const VisitedCountry: React.FC<{d: string; frame: number; start: number; strokeW: number}> = ({d, frame, start, strokeW}) => {
	if (frame < start || !d) return null;
	const t = range(frame, start, start + 14);
	return (
		<g>
			<path d={d} fill={RED} fillOpacity={0.16 * t} stroke={RED_DARK} strokeOpacity={0.8 * t} strokeWidth={strokeW} strokeLinejoin="round" />
		</g>
	);
};
