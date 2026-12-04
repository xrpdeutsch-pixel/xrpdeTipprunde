import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {rng} from '../rand';
import {range, SH, SW, T} from '../timeline';

const MOTES = (() => {
	const r = rng(5);
	return Array.from({length: 46}).map(() => ({
		x: r() * SW,
		y: r() * SH,
		s: 2 + r() * 7,
		v: 0.3 + r() * 1.2,
		ph: r() * 6.28,
		o: 0.15 + r() * 0.45,
	}));
})();

/** Screen-space cinematography: warm key light, light sweep, vignette, dust, flicker and film grain. */
export const Atmosphere: React.FC<{frame: number}> = ({frame}) => {
	const sweep = range(frame, 28, T.unfoldStart + 6);
	const sweepX = -40 + sweep * 180; // percent
	const flicker = 0.92 + 0.05 * Math.sin(frame * 0.7) + 0.03 * Math.sin(frame * 2.3 + 1);
	const lx = 42 + Math.sin(frame / 90) * 10;
	const ly = 34 + Math.cos(frame / 120) * 6;
	const reveal = range(frame, T.pullEnd - 10, T.titleHit);
	return (
		<>
			{/* warm key light */}
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 70% 75% at ${lx}% ${ly}%, rgba(255,196,110,${0.28 * flicker}) 0%, rgba(255,170,80,0.08) 45%, rgba(0,0,0,0) 70%)`,
					mixBlendMode: 'screen',
				}}
			/>
			{/* light sweep across the parchment in scene 1 */}
			{sweep > 0 && sweep < 1 ? (
				<AbsoluteFill
					style={{
						background: `linear-gradient(105deg, rgba(0,0,0,0) ${sweepX - 18}%, rgba(255,214,150,0.38) ${sweepX}%, rgba(0,0,0,0) ${sweepX + 18}%)`,
						mixBlendMode: 'screen',
					}}
				/>
			) : null}
			{/* warm grade */}
			<AbsoluteFill style={{background: '#ff9a3c', opacity: 0.1, mixBlendMode: 'soft-light'}} />
			{/* vignette (stronger while titles are on) */}
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 45%, rgba(10,4,0,${0.55 + 0.15 * reveal}) 85%, rgba(0,0,0,${0.85 + 0.1 * reveal}) 100%)`,
				}}
			/>
			{/* dust motes in the light */}
			<svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
				<defs>
					<radialGradient id="mote">
						<stop offset="0" stopColor="#fff1cf" stopOpacity={1} />
						<stop offset="1" stopColor="#fff1cf" stopOpacity={0} />
					</radialGradient>
				</defs>
				{MOTES.map((m, i) => {
					const x = (m.x + frame * m.v * 2 + Math.sin(frame / 30 + m.ph) * 30) % SW;
					const y = (m.y - frame * m.v * 0.8 + SH * 2) % SH;
					return <circle key={i} cx={x} cy={y} r={m.s * 2} fill="url(#mote)" opacity={m.o * flicker} />;
				})}
			</svg>
			{/* film grain */}
			<AbsoluteFill
				style={{
					backgroundImage: `url(${staticFile(`textures/grain${frame % 6}.png`)})`,
					backgroundSize: '768px 768px',
					backgroundPosition: `${(frame * 137) % 512}px ${(frame * 71) % 512}px`,
					opacity: 0.11,
					mixBlendMode: 'overlay',
				}}
			/>
		</>
	);
};
