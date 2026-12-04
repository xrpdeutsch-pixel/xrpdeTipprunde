import React from 'react';
import {FONT_CAPS, FONT_ITALIC, FONT_MAP, INK, RED} from '../theme';
import {CompassRose} from './Compass';

/** Printed cover on the back of the folded map (seen before it opens). W x H in world units. */
export const Cover: React.FC<{w: number; h: number; title: string}> = ({w, h, title}) => {
	const cx = w / 2;
	return (
		<g>
			<rect x={70} y={70} width={w - 140} height={h - 140} fill="none" stroke={INK} strokeWidth={10} opacity={0.75} />
			<rect x={100} y={100} width={w - 200} height={h - 200} fill="none" stroke={INK} strokeWidth={4} opacity={0.75} />
			<text x={cx} y={430} textAnchor="middle" fontFamily={FONT_MAP} fontSize={90} letterSpacing={30} fill={INK} opacity={0.8}>
				ORBIS TERRARUM
			</text>
			<text x={cx} y={720} textAnchor="middle" fontFamily={FONT_CAPS} fontWeight={900} fontSize={250} letterSpacing={20} fill={INK} opacity={0.85}>
				TABULA
			</text>
			<text x={cx} y={960} textAnchor="middle" fontFamily={FONT_CAPS} fontWeight={900} fontSize={200} letterSpacing={16} fill={RED} opacity={0.85}>
				CULINARIA
			</text>
			<g transform={`translate(${cx} ${1420}) scale(0.62)`} opacity={0.8}>
				<CompassRose spin={0} ring={0} reveal={1} />
			</g>
			<text x={cx} y={1960} textAnchor="middle" fontFamily={FONT_ITALIC} fontStyle="italic" fontSize={90} fill={INK} opacity={0.8}>
				expeditio gastronomica
			</text>
			<text x={cx} y={2120} textAnchor="middle" fontFamily={FONT_MAP} fontSize={110} letterSpacing={24} fill={INK} opacity={0.85}>
				{title}
			</text>
		</g>
	);
};
