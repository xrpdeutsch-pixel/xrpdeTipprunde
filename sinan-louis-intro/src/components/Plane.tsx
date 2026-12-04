import React from 'react';
import {INK, RED} from '../theme';

const BODY = 'M48 0 C 46 -5, 40 -7.5, 30 -7.5 L -30 -5.5 C -40 -4.5, -48 -2.5, -52 0 C -48 2.5, -40 4.5, -30 5.5 L 30 7.5 C 40 7.5, 46 5, 48 0 Z';
const WING = 'M14 -6 L 6 -62 C 4 -66, -4 -66, -6 -62 L -10 -6 Z M14 6 L 6 62 C 4 66, -4 66, -6 62 L -10 6 Z';
const TAIL = 'M-38 -4 L -46 -22 C -47 -25, -52 -25, -52 -22 L -50 -4 Z M-38 4 L -46 22 C -47 25, -52 25, -52 22 L -50 4 Z';
const NACELLES = 'M24 -24 C 24 -28, 4 -28, 0 -24 L 0 -18 C 4 -14, 24 -14, 24 -18 Z M24 24 C 24 28, 4 28, 0 24 L 0 18 C 4 14, 24 14, 24 18 Z';

/** Nostalgic twin-prop airliner, top view, nose pointing +x. 120 units wingspan. */
export const Plane: React.FC<{frame: number; shadowDx: number; shadowDy: number; shadowBlur: number}> = ({frame, shadowDx, shadowDy, shadowBlur}) => {
	const prop = (cy: number, k: number) => {
		const a = frame * 1.7 + k;
		return (
			<g transform={`translate(26.5 ${cy})`}>
				<ellipse rx={1.6} ry={13} fill={INK} opacity={0.18} />
				<line x1={0} y1={-13 * Math.cos(a)} x2={0} y2={13 * Math.cos(a)} stroke={INK} strokeWidth={1.6} opacity={0.7} />
				<line x1={0} y1={-13 * Math.sin(a)} x2={0} y2={13 * Math.sin(a)} stroke={INK} strokeWidth={1.2} opacity={0.4} />
				<circle r={2} fill="#c89b3c" stroke={INK} strokeWidth={0.6} />
			</g>
		);
	};
	const silhouette = (fill: string, stroke?: string) => (
		<g fill={fill} stroke={stroke} strokeWidth={stroke ? 1.4 : 0} strokeLinejoin="round">
			<path d={WING} />
			<path d={TAIL} />
			<path d={NACELLES} />
			<path d={BODY} />
		</g>
	);
	return (
		<g>
			<g transform={`translate(${shadowDx} ${shadowDy})`} opacity={0.28} filter={shadowBlur > 0.5 ? 'url(#planeShadowBlur)' : undefined}>
				{silhouette('#1a0d04')}
			</g>
			{silhouette('#efe2bf', INK)}
			{/* wing panel lines + red tips */}
			<path d="M10 -6 L 3 -60 M10 6 L 3 60 M-6 -30 L 10 -30 M-6 30 L 10 30" stroke={INK} strokeWidth={0.6} opacity={0.5} fill="none" />
			<path d="M5 -56 L 6 -62 C 4 -66, -4 -66, -6 -62 L -5.6 -56 Z M5 56 L 6 62 C 4 66, -4 66, -6 62 L -5.6 56 Z" fill={RED} stroke={INK} strokeWidth={1} />
			<path d="M-47 -18 L-46 -22 C -47 -25, -52 -25, -52 -22 L -51.6 -18 Z M-47 18 L-46 22 C -47 25, -52 25, -52 22 L -51.6 18 Z" fill={RED} stroke={INK} strokeWidth={0.8} />
			{/* cheat line */}
			<path d="M44 -2 L -46 -1.6 L -46 1.6 L 44 2 Z" fill={RED} opacity={0.9} />
			<path d="M46 -3.2 C 44 -5, 41 -5.5, 38 -5 L 38 5 C 41 5.5, 44 5, 46 3.2 Z" fill="#2a1c12" opacity={0.85} />
			{/* metallic highlight */}
			<path d="M36 -5.5 L -30 -3.6" stroke="#fff6dc" strokeWidth={1.4} opacity={0.7} strokeLinecap="round" />
			{prop(-21, 0)}
			{prop(21, 1.3)}
		</g>
	);
};
