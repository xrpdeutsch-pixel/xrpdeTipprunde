import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CountryLabel, DishCaption, FlagPin, StartMarker, VisitedCountry, XMark} from './components/Markers';
import {MapPaper} from './components/MapPaper';
import {Plane} from './components/Plane';
import {Route} from './components/Route';
import {Unfold} from './components/Unfold';
import {Atmosphere} from './components/Atmosphere';
import {TitleReveal} from './components/Title';
import {Outro} from './components/Outro';
import {SoundDesign} from './components/Sound';
import type {IntroProps} from './config/types';
import {DishOnMap} from './dishes/Dishes';
import {getGeo, PAPER_H, PAPER_W} from './geo';
import {buildTimeline, cameraAt, clamp01, easeInOut, easeOut, HERO, lerp, planeAt, range, shakeAt, SH, SW, T} from './timeline';
import {DECKLE_PATH} from './components/MapPaper';

const OVERSCAN = 1.7;
const VW = SW * OVERSCAN;
const VH = SH * OVERSCAN;

export const FoodReise: React.FC<IntroProps> = (props) => {
	const frame = useCurrentFrame();
	const tl = buildTimeline(props);
	const cam = cameraAt(tl, frame, props.variant);
	const px = SW / cam.w; // screen pixels per world unit
	const geo = getGeo();

	const impacts = [
		...tl.impacts.map((f) => ({f, amp: props.variant === 'land' ? 16 : 11})),
		{f: T.titleHit, amp: 26},
		{f: T.subHit, amp: 18},
		...(props.showLogoSeal ? [{f: T.sealHit, amp: 10}] : []),
	];
	const shake = shakeAt(frame, impacts);

	// compass animation (Scene 1 spin, then a lazy drift)
	const compassSpin = -540 * (1 - easeOut(range(frame, T.unfoldStart, T.diveEnd))) + Math.sin(frame / 22) * 3;
	const compassRing = 90 * (1 - easeInOut(range(frame, T.unfoldStart, T.diveEnd))) + frame * 0.05;

	const unfolding = frame <= T.unfoldEnd;
	const u = range(frame, T.unfoldStart, T.unfoldEnd);
	const logoGlow = 0.5 + 0.5 * Math.sin(frame / 9) * Math.sin(frame / 9);

	// screen-constant helpers
	const k = (screenPx: number) => screenPx / px;
	const soft = (screenPx: number, p = 0.5) => screenPx / Math.pow(px, p);

	const plane = planeAt(tl, frame);
	const planeVisible = frame >= T.diveEnd - 24;
	const planeIn = easeOut(range(frame, T.diveEnd - 24, T.diveEnd - 2));
	const parked = plane.alt === 0 && plane.legIndex >= 0;
	const planeScale = k(250) * (0.75 + 0.35 * plane.alt) * (parked ? 0.9 : 1) * (0.4 + 0.6 * planeIn);
	const shadowOff = (10 + 70 * plane.alt) * (2 - planeIn);

	const worldTf = `translate(${VW / 2} ${VH / 2}) rotate(${cam.rot}) scale(${px}) translate(${-cam.cx} ${-cam.cy})`;

	const labelSize = 20;
	const routeW = 9.5 / Math.pow(px, 0.48);

	return (
		<AbsoluteFill style={{background: '#080402', overflow: 'hidden'}}>
			{/* the table */}
			<AbsoluteFill
				style={{
					background: 'radial-gradient(ellipse at 50% 45%, #3a2414 0%, #1c0f07 45%, #060302 100%)',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					left: -(VW - SW) / 2,
					top: -(VH - SH) / 2,
					width: VW,
					height: VH,
					transformStyle: 'preserve-3d',
					transformOrigin: '50% 50%',
					transform: `translate(${shake.x}px, ${shake.y}px) perspective(4200px) rotateX(${cam.tilt}deg)`,
				}}
			>
				{unfolding ? (
					<div
						style={{
							position: 'absolute',
							left: VW / 2,
							top: VH / 2,
							width: 0,
							height: 0,
							transformStyle: 'preserve-3d',
							transformOrigin: '0 0',
							transform: `rotate(${cam.rot}deg) scale(${px}) translate(${-cam.cx}px, ${-cam.cy}px)`,
						}}
					>
						<Unfold u={u} px={px} compassSpin={compassSpin} compassRing={compassRing} title={props.title} subtitle={props.subtitle} frame={frame} glow={logoGlow} />
					</div>
				) : (
					<svg width={VW} height={VH} style={{position: 'absolute', left: 0, top: 0}}>
						<defs>
							<filter id="planeShadowBlur" x="-50%" y="-50%" width="200%" height="200%">
								<feGaussianBlur stdDeviation={3} />
							</filter>
							<linearGradient id="flagShade" x1="0" x2="1" y1="0" y2="0">
								<stop offset="0" stopColor="#fff" stopOpacity={0.15} />
								<stop offset="0.5" stopColor="#000" stopOpacity={0.12} />
								<stop offset="1" stopColor="#5a3a1a" stopOpacity={0.3} />
							</linearGradient>
						</defs>
						<g transform={worldTf}>
							{/* paper shadow on the table */}
							{[60, 40, 22, 10].map((o, i) => (
								<path key={i} d={DECKLE_PATH} transform={`translate(${o * 0.6} ${o})`} fill="#000" opacity={0.12} />
							))}
							<MapPaper px={px} compassSpin={compassSpin} compassRing={compassRing} idPrefix="m" />

							{/* visited countries */}
							{tl.stops.map((s) => (
								<VisitedCountry key={s.key} d={geo.countries[s.def.iso]} frame={frame} start={s.arrive} strokeW={soft(3.5, 0.6)} />
							))}
							<VisitedCountry d={geo.countries[tl.origin.def.iso]} frame={frame} start={tl.origin.arrive} strokeW={soft(3.5, 0.6)} />

							{/* routes */}
							{tl.legs.map((leg, i) => (
								<Route key={i} leg={leg} frame={frame} width={routeW} />
							))}

							{/* dishes */}
							{tl.stops.flatMap((s) =>
								s.dishes.map((d, j) => {
									const p = clamp01((frame - d.start) / d.dur);
									if (p <= 0) return null;
									const hero = lerp(HERO, 1, easeInOut(range(frame, s.leave - 4, s.leave + 18)));
									const size = d.size * hero;
									return (
										<g key={`${s.key}-${j}`}>
											<DishOnMap id={d.dish} x={d.xy[0]} y={d.xy[1]} size={size} p={p} frame={frame} />
											{props.showDishLabels ? (
												<DishCaption at={[d.xy[0], d.xy[1] + size * 0.6]} text={d.label} opacity={clamp01((p - 0.5) * 3)} size={size * 0.11} />
											) : null}
										</g>
									);
								}),
							)}

							{/* origin */}
							<StartMarker at={tl.origin.xy} frame={frame} start={tl.origin.arrive} size={34} />
							<CountryLabel at={tl.origin.labelXY} text={tl.origin.def.name} frame={frame} start={tl.origin.arrive + 2} size={labelSize} />
							{props.showFlags ? <FlagPin at={[tl.origin.xy[0] + 14, tl.origin.xy[1] - 6]} id={tl.origin.def.flag} frame={frame} start={tl.origin.arrive + 6} size={18} /> : null}

							{/* destinations */}
							{tl.stops.map((s, i) => (
								<g key={s.key}>
									<XMark at={s.xy} frame={frame} start={s.arrive} size={40} seed={i + 3} />
									<CountryLabel at={s.labelXY} text={s.def.name} frame={frame} start={s.arrive + 2} size={labelSize} />
									{props.showFlags ? <FlagPin at={[s.xy[0] + 20, s.xy[1] - 8]} id={s.def.flag} frame={frame} start={s.arrive + 5} size={18} /> : null}
								</g>
							))}

							{/* the plane */}
							{planeVisible ? (
								<g transform={`translate(${plane.pos[0]} ${plane.pos[1]}) rotate(${(plane.angle * 180) / Math.PI}) scale(${planeScale / 130})`} opacity={planeIn}>
									<Plane frame={frame} shadowDx={shadowOff * 0.5} shadowDy={shadowOff} shadowBlur={plane.alt} />
								</g>
							) : null}
						</g>
					</svg>
				)}
			</div>

			{/* golden light spilling out of the opening book */}
			<AbsoluteFill
				style={{
					background: 'radial-gradient(ellipse 30% 55% at 50% 50%, rgba(255,214,140,0.9) 0%, rgba(255,170,70,0.35) 45%, rgba(0,0,0,0) 100%)',
					mixBlendMode: 'screen',
					opacity: Math.sin(Math.PI * range(frame, T.unfoldStart + 4, T.unfoldEnd)) * 0.75,
				}}
			/>
			<Atmosphere frame={frame} />
			<AbsoluteFill style={{background: '#000', opacity: 1 - easeOut(range(frame, 0, 26))}} />
			<TitleReveal frame={frame} props={props} />
			{props.outroTransition ? <Outro frame={frame} /> : null}
			<SoundDesign props={props} tl={tl} />
		</AbsoluteFill>
	);
};

void PAPER_W;
void PAPER_H;
