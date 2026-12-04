import React from 'react';
import type {XY} from '../geo';
import {RED, RED_DARK} from '../theme';
import {bezierHead, easeInOut, range, type Leg} from '../timeline';

/** Thick red dashed travel route that "draws itself" behind the plane. */
export const Route: React.FC<{leg: Leg; frame: number; width: number}> = ({leg, frame, width}) => {
	if (frame < leg.start) return null;
	const t = easeInOut(range(frame, leg.start, leg.arrive));
	if (t <= 0) return null;
	const [a, c, b] = bezierHead(leg.from, leg.ctrl, leg.to, t);
	const d = `M${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
	const dash = `${width * 2.3} ${width * 1.7}`;
	return (
		<g>
			<path d={d} transform={`translate(${width * 0.25} ${width * 0.35})`} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />
			<path d={d} fill="none" stroke={RED} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />
			<path d={d} fill="none" stroke={RED_DARK} strokeOpacity={0.35} strokeWidth={width * 0.35} strokeDasharray={dash} strokeLinecap="round" transform={`translate(0 ${width * 0.18})`} />
			{t < 1 ? <circle cx={b[0]} cy={b[1]} r={width * 0.55} fill={RED_DARK} /> : null}
		</g>
	);
};

export const routeHead = (leg: Leg, frame: number): XY | null => {
	if (frame < leg.start) return null;
	const t = easeInOut(range(frame, leg.start, leg.arrive));
	return bezierHead(leg.from, leg.ctrl, leg.to, t)[2];
};
