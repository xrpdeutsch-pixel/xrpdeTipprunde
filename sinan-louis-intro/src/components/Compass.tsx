import React from 'react';
import {INK, RED, RED_DARK, FONT_MAP} from '../theme';

/**
 * Historic 32-point compass rose (drawn in a 1000x1000 box centred at 0,0).
 * `spin` rotates the star, `ring` rotates the outer degree ring.
 */
export const CompassRose: React.FC<{spin: number; ring: number; reveal: number}> = ({spin, ring, reveal}) => {
	const R = 470;
	const point = (len: number, wid: number, ang: number, dark: string, light: string, key: string) => {
		const a = (ang * Math.PI) / 180;
		const tip = [Math.sin(a) * len, -Math.cos(a) * len];
		const l = [Math.sin(a - Math.PI / 2) * wid, -Math.cos(a - Math.PI / 2) * wid];
		const r = [Math.sin(a + Math.PI / 2) * wid, -Math.cos(a + Math.PI / 2) * wid];
		return (
			<g key={key}>
				<path d={`M0 0 L${l[0]} ${l[1]} L${tip[0]} ${tip[1]} Z`} fill={light} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
				<path d={`M0 0 L${r[0]} ${r[1]} L${tip[0]} ${tip[1]} Z`} fill={dark} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
			</g>
		);
	};
	const ticks: React.ReactNode[] = [];
	for (let i = 0; i < 360; i += 2) {
		const a = (i * Math.PI) / 180;
		const long = i % 10 === 0;
		const r0 = long ? R - 34 : R - 20;
		ticks.push(
			<line
				key={i}
				x1={Math.sin(a) * r0}
				y1={-Math.cos(a) * r0}
				x2={Math.sin(a) * (R - 6)}
				y2={-Math.cos(a) * (R - 6)}
				stroke={INK}
				strokeWidth={long ? 3.2 : 1.6}
			/>,
		);
	}
	const labels = ['N', 'O', 'S', 'W'];
	return (
		<g opacity={reveal}>
			{/* outer ring */}
			<g transform={`rotate(${ring})`}>
				<circle r={R} fill="rgba(236,214,168,0.35)" stroke={INK} strokeWidth={6} />
				<circle r={R - 40} fill="none" stroke={INK} strokeWidth={3} />
				<circle r={R - 52} fill="none" stroke={INK} strokeWidth={1.5} strokeDasharray="4 10" />
				{ticks}
				{Array.from({length: 16}).map((_, i) => {
					const a = (i * 22.5 * Math.PI) / 180;
					return (
						<circle key={i} cx={Math.sin(a) * (R - 46)} cy={-Math.cos(a) * (R - 46)} r={i % 4 === 0 ? 7 : 4} fill={i % 4 === 0 ? RED : INK} />
					);
				})}
			</g>
			{/* star */}
			<g transform={`rotate(${spin})`}>
				<circle r={R - 120} fill="none" stroke={INK} strokeWidth={2} />
				<circle r={R - 132} fill="none" stroke={INK} strokeWidth={1} />
				{Array.from({length: 16}).map((_, i) => point(R - 150, 16, i * 22.5 + 11.25, INK, '#e9d2a0', `t${i}`))}
				{Array.from({length: 8}).map((_, i) => point(R - 110, 30, i * 45 + 22.5, '#6b4423', '#efdcb0', `s${i}`))}
				{Array.from({length: 4}).map((_, i) => point(R - 150, 44, i * 90 + 45, RED_DARK, '#f0dfb6', `i${i}`))}
				{Array.from({length: 4}).map((_, i) => point(R + 10, 58, i * 90, i === 0 ? RED : INK, '#f3e4bf', `c${i}`))}
				<circle r={34} fill="#f0dfb6" stroke={INK} strokeWidth={4} />
				<circle r={14} fill={RED} stroke={INK} strokeWidth={3} />
				{/* fleur-de-lis on north */}
				<g transform={`translate(0 ${-R - 70})`}>
					<path
						d="M0 -70 C 18 -40 22 -20 0 10 C -22 -20 -18 -40 0 -70 Z M0 0 C 30 -30 70 -20 60 20 C 50 0 30 0 14 14 Z M0 0 C -30 -30 -70 -20 -60 20 C -50 0 -30 0 -14 14 Z M-40 24 L40 24 L40 34 L-40 34 Z"
						fill={RED}
						stroke={INK}
						strokeWidth={4}
						strokeLinejoin="round"
					/>
				</g>
				{labels.map((l, i) =>
					i === 0 ? null : (
						<text
							key={l}
							x={Math.sin((i * Math.PI) / 2) * (R + 60)}
							y={-Math.cos((i * Math.PI) / 2) * (R + 60) + 26}
							fontFamily={FONT_MAP}
							fontSize={80}
							textAnchor="middle"
							fill={INK}
						>
							{l}
						</text>
					),
				)}
			</g>
		</g>
	);
};
