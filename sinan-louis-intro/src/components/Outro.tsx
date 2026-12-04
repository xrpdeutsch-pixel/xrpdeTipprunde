import React from 'react';
import {AbsoluteFill} from 'remotion';
import {rng} from '../rand';
import {range, SH, SW, T} from '../timeline';

const BLOBS = (() => {
	const r = rng(1234);
	const pts: {x: number; y: number; d: number}[] = [];
	// ink seeps in from the edges and corners
	for (let i = 0; i < 14; i++) {
		const side = i % 4;
		const t = r();
		const x = side === 0 ? t * SW : side === 1 ? SW + 80 : side === 2 ? t * SW : -80;
		const y = side === 0 ? -80 : side === 1 ? t * SH : side === 2 ? SH + 80 : t * SH;
		pts.push({x, y, d: r() * 6});
	}
	return pts;
})();

/** Cinematic exit: push-in while black ink floods the frame from the edges -> hard cut to the episode. */
export const Outro: React.FC<{frame: number}> = ({frame}) => {
	if (frame < T.outStart) return null;
	const t = range(frame, T.outStart, T.end - 3);
	const e = t * t;
	return (
		<AbsoluteFill>
			<svg width={SW} height={SH}>
				<defs>
					<filter id="inkEdge" x="-20%" y="-20%" width="140%" height="140%">
						<feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves={3} seed={4} result="n" />
						<feDisplacementMap in="SourceGraphic" in2="n" scale={260} xChannelSelector="R" yChannelSelector="G" />
					</filter>
				</defs>
				<g filter="url(#inkEdge)">
					{BLOBS.map((b, i) => {
						const local = Math.max(0, e * 1.25 - b.d * 0.03);
						return <circle key={i} cx={b.x} cy={b.y} r={local * 2600} fill="#040201" />;
					})}
				</g>
			</svg>
			<AbsoluteFill style={{background: '#040201', opacity: range(frame, T.end - 6, T.end - 1)}} />
		</AbsoluteFill>
	);
};
