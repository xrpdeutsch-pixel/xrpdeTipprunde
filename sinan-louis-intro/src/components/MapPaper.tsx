import React, {useMemo} from 'react';
import {staticFile} from 'remotion';
import {getGeo, MAP_H, MAP_W, MARGIN, PAPER_H, PAPER_W, project} from '../geo';
import {rng} from '../rand';
import {FONT_ITALIC, FONT_MAP, INK, RED} from '../theme';
import {CompassRose} from './Compass';

export const COMPASS_AT = project([-38, 14]);
const RHUMB_NODES = [COMPASS_AT, project([72, -28]), project([-150, 4]), project([150, -38])];

/** Torn / deckled outline of the sheet. */
const deckle = (() => {
	const r = rng(11);
	const pts: string[] = [];
	const step = 14;
	const j = () => (r() - 0.5) * 9 + (r() < 0.04 ? (r() - 0.5) * 22 : 0);
	for (let x = 0; x <= PAPER_W; x += step) pts.push(`${x},${8 + j()}`);
	for (let y = 0; y <= PAPER_H; y += step) pts.push(`${PAPER_W - 8 + j()},${y}`);
	for (let x = PAPER_W; x >= 0; x -= step) pts.push(`${x},${PAPER_H - 8 + j()}`);
	for (let y = PAPER_H; y >= 0; y -= step) pts.push(`${8 + j()},${y}`);
	return 'M' + pts.join(' L') + ' Z';
})();
export const DECKLE_PATH = deckle;

const OCEANS: {t: string; at: [number, number]; size: number; rot?: number}[] = [
	{t: 'Oceanus Atlanticus', at: [-42, 33], size: 46},
	{t: 'Mare Pacificum', at: [-140, 22], size: 54},
	{t: 'Mare del Zur', at: [-112, -22], size: 40},
	{t: 'Oceanus Indicus', at: [78, -18], size: 46},
	{t: 'Oceanus Æthiopicus', at: [-12, -26], size: 38},
	{t: 'Mare Glaciale', at: [10, 72.5], size: 34},
	{t: 'Oceanus Orientalis', at: [158, 12], size: 38},
];
const CONTINENTS: {t: string; at: [number, number]; size: number}[] = [
	{t: 'E U R O P A', at: [40, 59], size: 40},
	{t: 'A F R I C A', at: [20, 8], size: 56},
	{t: 'A S I A', at: [92, 52], size: 64},
	{t: 'AMERICA SEPTENTRIONALIS', at: [-100, 50], size: 44},
	{t: 'AMERICA MERIDIONALIS', at: [-60, -12], size: 40},
	{t: 'AUSTRALIA', at: [134, -26], size: 40},
];

/**
 * The full parchment world map in world units (0..PAPER_W, 0..PAPER_H).
 * `px` = screen pixels per world unit (camera zoom) to keep line weights pleasant.
 */
export const MapPaper: React.FC<{px: number; compassSpin: number; compassRing: number; idPrefix: string}> = ({
	px,
	compassSpin,
	compassRing,
	idPrefix,
}) => {
	const geo = getGeo();
	const lw = (screenPx: number, worldMin = 0.6) => Math.max(worldMin, screenPx / Math.pow(px, 0.75));
	const rhumbs = useMemo(() => {
		const out: React.ReactNode[] = [];
		RHUMB_NODES.forEach(([cx, cy], n) => {
			for (let i = 0; i < 32; i++) {
				const a = (i / 32) * Math.PI * 2;
				const col = i % 4 === 0 ? RED : i % 2 === 0 ? '#4d6b3a' : INK;
				out.push(
					<line
						key={`${n}-${i}`}
						x1={cx}
						y1={cy}
						x2={cx + Math.cos(a) * 5200}
						y2={cy + Math.sin(a) * 5200}
						stroke={col}
						strokeOpacity={i % 4 === 0 ? 0.32 : 0.2}
						strokeWidth={i % 4 === 0 ? 1.6 : 1}
					/>,
				);
			}
		});
		return out;
	}, []);

	// map border with alternating degree band
	const band = useMemo(() => {
		const segs: React.ReactNode[] = [];
		const bw = 22;
		for (let lon = -180; lon < 180; lon += 10) {
			const x0 = MARGIN + ((lon + 180) / 360) * MAP_W;
			const x1 = MARGIN + ((lon + 190) / 360) * MAP_W;
			if ((lon / 10) % 2 === 0) {
				segs.push(<rect key={`t${lon}`} x={x0} y={MARGIN - bw} width={x1 - x0} height={bw} fill={INK} opacity={0.85} />);
				segs.push(<rect key={`b${lon}`} x={x0} y={MARGIN + MAP_H} width={x1 - x0} height={bw} fill={INK} opacity={0.85} />);
			}
		}
		for (let lat = -50; lat <= 70; lat += 10) {
			const [, y0] = project([0, lat + 10]);
			const [, y1] = project([0, lat]);
			if ((lat / 10) % 2 === 0) {
				segs.push(<rect key={`l${lat}`} x={MARGIN - bw} y={Math.max(MARGIN, y0)} width={bw} height={Math.min(y1, MARGIN + MAP_H) - Math.max(MARGIN, y0)} fill={INK} opacity={0.85} />);
				segs.push(<rect key={`r${lat}`} x={MARGIN + MAP_W} y={Math.max(MARGIN, y0)} width={bw} height={Math.min(y1, MARGIN + MAP_H) - Math.max(MARGIN, y0)} fill={INK} opacity={0.85} />);
			}
		}
		return segs;
	}, []);

	const id = (s: string) => `${idPrefix}-${s}`;
	const ripple = [7, 15, 25, 38];
	const [, eq] = project([0, 0]);
	const [, tcN] = project([0, 23.44]);
	const [, tcS] = project([0, -23.44]);

	return (
		<g>
			<defs>
				<clipPath id={id('sheet')}>
					<path d={DECKLE_PATH} />
				</clipPath>
				<clipPath id={id('mapRect')}>
					<rect x={MARGIN} y={MARGIN} width={MAP_W} height={MAP_H} />
				</clipPath>
				<mask id={id('ripple')} maskUnits="userSpaceOnUse" x={0} y={0} width={PAPER_W} height={PAPER_H}>
					<rect x={0} y={0} width={PAPER_W} height={PAPER_H} fill="black" />
					{ripple
						.slice()
						.reverse()
						.map((d, i) => (
							<g key={i}>
								<path d={geo.land} fill="none" stroke="white" strokeOpacity={0.3 + i * 0.22} strokeWidth={d * 2 + lw(1.1)} strokeLinejoin="round" />
								<path d={geo.land} fill="none" stroke="black" strokeWidth={Math.max(0.1, d * 2 - lw(1.1))} strokeLinejoin="round" />
							</g>
						))}
					<path d={geo.land} fill="black" />
				</mask>
			</defs>

			<g clipPath={`url(#${id('sheet')})`}>
				<image href={staticFile('textures/parchment.jpg')} x={0} y={0} width={PAPER_W} height={PAPER_H} preserveAspectRatio="none" />

				<g clipPath={`url(#${id('mapRect')})`}>
					{/* portolan rhumb lines */}
					<g>{rhumbs}</g>
					{/* graticule */}
					<path d={geo.graticule} fill="none" stroke={INK} strokeOpacity={0.28} strokeWidth={lw(0.9)} />
					<line x1={MARGIN} x2={MARGIN + MAP_W} y1={eq} y2={eq} stroke={INK} strokeOpacity={0.45} strokeWidth={lw(1.6)} />
					<line x1={MARGIN} x2={MARGIN + MAP_W} y1={tcN} y2={tcN} stroke={INK} strokeOpacity={0.35} strokeWidth={lw(1.1)} strokeDasharray="14 10" />
					<line x1={MARGIN} x2={MARGIN + MAP_W} y1={tcS} y2={tcS} stroke={INK} strokeOpacity={0.35} strokeWidth={lw(1.1)} strokeDasharray="14 10" />
					<text x={MARGIN + 60} y={eq - 10} fontFamily={FONT_ITALIC} fontStyle="italic" fontSize={26} fill={INK} opacity={0.7}>
						Linea Æquinoctialis
					</text>
					<text x={MARGIN + 60} y={tcN - 10} fontFamily={FONT_ITALIC} fontStyle="italic" fontSize={22} fill={INK} opacity={0.6}>
						Tropicus Cancri
					</text>
					<text x={MARGIN + 60} y={tcS - 10} fontFamily={FONT_ITALIC} fontStyle="italic" fontSize={22} fill={INK} opacity={0.6}>
						Tropicus Capricorni
					</text>

					{/* engraved coastal ripples */}
					<rect x={0} y={0} width={PAPER_W} height={PAPER_H} fill={INK} mask={`url(#${id('ripple')})`} opacity={0.75} />

					{/* land: aged wash + coast */}
					<path d={geo.land} fill="#8a5a26" fillOpacity={0.16} />
					<path d={geo.borders} fill="none" stroke={INK} strokeOpacity={0.55} strokeWidth={lw(1.1)} strokeDasharray={`${lw(5)} ${lw(4)}`} />
					<path d={geo.land} fill="none" stroke={INK} strokeWidth={lw(2.4, 1)} strokeLinejoin="round" />

					{/* lettering */}
					{OCEANS.map((o) => {
						const [x, y] = project(o.at);
						return (
							<text key={o.t} x={x} y={y} fontFamily={FONT_ITALIC} fontStyle="italic" fontSize={o.size} letterSpacing={o.size * 0.25} textAnchor="middle" fill={INK} opacity={0.62}>
								{o.t}
							</text>
						);
					})}
					{CONTINENTS.map((o) => {
						const [x, y] = project(o.at);
						return (
							<text key={o.t} x={x} y={y} fontFamily={FONT_MAP} fontSize={o.size} letterSpacing={o.size * 0.3} textAnchor="middle" fill={INK} opacity={0.42}>
								{o.t}
							</text>
						);
					})}

					{/* compass rose */}
					<g transform={`translate(${COMPASS_AT[0]} ${COMPASS_AT[1]}) scale(0.36)`}>
						<CompassRose spin={compassSpin} ring={compassRing} reveal={1} />
					</g>
				</g>

				{/* border */}
				<rect x={MARGIN} y={MARGIN} width={MAP_W} height={MAP_H} fill="none" stroke={INK} strokeWidth={3} />
				<rect x={MARGIN - 22} y={MARGIN - 22} width={MAP_W + 44} height={MAP_H + 44} fill="none" stroke={INK} strokeWidth={3} />
				<rect x={MARGIN - 40} y={MARGIN - 40} width={MAP_W + 80} height={MAP_H + 80} fill="none" stroke={INK} strokeWidth={6} />
				{band}
			</g>
		</g>
	);
};
