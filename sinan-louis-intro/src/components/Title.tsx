import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import type {IntroProps} from '../config/types';
import {rng} from '../rand';
import {FONT_CAPS} from '../theme';
const FONT_TITLE = FONT_CAPS;
import {clamp01, easeIn, easeOut, range, SH, SW, T} from '../timeline';

/** Stamp physics: falls in from the camera, slams down, tiny overshoot. */
const slam = (frame: number, hit: number, fall = 9) => {
	if (frame < hit - fall) return {visible: false, scale: 3, opacity: 0, blur: 12, z: 0};
	if (frame < hit) {
		const t = easeIn(range(frame, hit - fall, hit));
		return {visible: true, scale: 3 - 2 * t, opacity: Math.min(1, t * 2.5), blur: 14 * (1 - t), z: 0};
	}
	const d = frame - hit;
	const squash = 1 - 0.045 * Math.exp(-d / 2.5) * Math.cos(d * 1.3);
	return {visible: true, scale: squash, opacity: 1, blur: 0, z: d};
};

const DUST = (() => {
	const r = rng(99);
	return Array.from({length: 70}).map(() => ({a: r() * Math.PI * 2, v: 0.4 + r() * 1, s: 6 + r() * 22, y: r() - 0.5}));
})();

const DustBurst: React.FC<{frame: number; hit: number; w: number; h: number}> = ({frame, hit, w, h}) => {
	const d = frame - hit;
	if (d < 0 || d > 40) return null;
	const t = easeOut(d / 40);
	return (
		<svg width={SW} height={SH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<defs>
				<radialGradient id={`dust${hit}`}>
					<stop offset="0" stopColor="#d8b884" stopOpacity={0.9} />
					<stop offset="1" stopColor="#d8b884" stopOpacity={0} />
				</radialGradient>
			</defs>
			{DUST.map((p, i) => {
				const ex = Math.cos(p.a);
				const ey = Math.sin(p.a);
				const x = SW / 2 + ex * (w / 2) * (0.9 + p.v * t * 0.6);
				const y = SH / 2 + p.y * h + ey * h * 0.5 * (0.8 + p.v * t * 0.9) - t * 30;
				return <circle key={i} cx={x} cy={y} r={p.s * (1 + t * 3)} fill={`url(#dust${hit})`} opacity={(1 - t) * 0.7} />;
			})}
			{/* shockwave */}
			<ellipse cx={SW / 2} cy={SH / 2} rx={(w / 2) * (1 + t * 0.5)} ry={(h / 2) * (1 + t * 1.2)} fill="none" stroke="#fff0d0" strokeWidth={10 * (1 - t)} opacity={(1 - t) * 0.5} />
		</svg>
	);
};

export const TitleReveal: React.FC<{frame: number; props: IntroProps}> = ({frame, props}) => {
	if (frame < T.titleHit - 20) return null;
	const a = slam(frame, T.titleHit, 10);
	const b = slam(frame, T.subHit, 8);
	const c = slam(frame, T.sealHit, 8);
	const out = range(frame, T.outStart, T.end);
	const push = 1 + 0.12 * easeIn(out);
	const backdrop = easeOut(range(frame, T.titleHit - 18, T.titleHit + 6));
	const flash = frame >= T.titleHit ? Math.exp(-(frame - T.titleHit) / 3) : 0;
	const shine = range(frame, T.subHit + 6, T.subHit + 40);

	const titleSize = 300;
	return (
		<AbsoluteFill style={{transform: `scale(${push})`}}>
			{/* darkened, burnt backdrop so the lettering pops on the map */}
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 52% 36% at 50% 50%, rgba(18,8,2,${0.78 * backdrop}) 0%, rgba(18,8,2,${0.5 * backdrop}) 55%, rgba(0,0,0,0) 100%)`,
				}}
			/>
			<AbsoluteFill style={{background: '#fff3d6', opacity: flash * 0.35, mixBlendMode: 'screen'}} />
			<DustBurst frame={frame} hit={T.titleHit} w={2400} h={360} />
			<DustBurst frame={frame} hit={T.subHit} w={1500} h={220} />

			<div style={{position: 'absolute', left: 0, right: 0, top: SH / 2 - (props.showLogoSeal ? 380 : 330), display: 'flex', flexDirection: 'column', alignItems: 'center', perspective: 2000}}>
				{/* SINAN & LOUIS – engraved gold with 3D extrusion */}
				{a.visible ? (
					<div style={{position: 'relative', transform: `scale(${a.scale})`, opacity: a.opacity, filter: a.blur > 0.3 ? `blur(${a.blur}px)` : undefined}}>
						{/* extrusion + cast shadow layer */}
						<div
							style={{
								fontFamily: FONT_TITLE,
								fontWeight: 900,
								fontSize: titleSize,
								letterSpacing: '0.04em',
								color: '#2a1406',
								whiteSpace: 'nowrap',
								textShadow: [
									...Array.from({length: 14}).map((_, i) => `${i * 0.8}px ${i * 1.2}px 0 ${i < 7 ? '#3d1d08' : '#241005'}`),
									'18px 30px 30px rgba(0,0,0,0.75)',
									'0 0 80px rgba(0,0,0,0.5)',
								].join(', '),
							}}
						>
							{props.title}
						</div>
						{/* gold face */}
						<div
							style={{
								position: 'absolute',
								inset: 0,
								fontFamily: FONT_TITLE,
								fontWeight: 900,
								fontSize: titleSize,
								letterSpacing: '0.04em',
								whiteSpace: 'nowrap',
								backgroundImage: `linear-gradient(175deg, #fff4cc 0%, #f1cf7a 28%, #b9822c 48%, #7a4a14 52%, #d9a649 70%, #fbe7a6 100%), linear-gradient(100deg, rgba(255,255,255,0) ${shine * 140 - 30}%, rgba(255,255,255,0.85) ${shine * 140 - 20}%, rgba(255,255,255,0) ${shine * 140 - 10}%)`,
								backgroundBlendMode: 'screen',
								WebkitBackgroundClip: 'text',
								backgroundClip: 'text',
								color: 'transparent',
								WebkitTextStroke: '3px #3a1c06',
							}}
						>
							{props.title}
						</div>
					</div>
				) : null}

				{/* ornament line */}
				<svg width={2200} height={70} style={{marginTop: 10, opacity: clamp01((frame - T.titleHit) / 10)}}>
					{(() => {
						const g = easeOut(range(frame, T.titleHit + 2, T.titleHit + 22));
						return (
							<g stroke="#e8c47a" strokeWidth={5} fill="none" strokeLinecap="round">
								<path d={`M${1100 - 1000 * g} 35 L ${1100 - 90} 35`} />
								<path d={`M${1100 + 90} 35 L ${1100 + 1000 * g} 35`} />
								<path d="M1020 35 q 40 -30 80 0 q 40 30 80 0" />
								<path d="M1100 12 L 1114 35 L 1100 58 L 1086 35 Z" fill="#b3161c" />
							</g>
						);
					})()}
				</svg>

				{/* FOOD-REISE – red rubber stamp */}
				{b.visible ? (
					<div
						style={{
							marginTop: 18,
							transform: `rotate(-2.5deg) scale(${b.scale})`,
							opacity: b.opacity * 0.96,
							filter: b.blur > 0.3 ? `blur(${b.blur}px)` : 'drop-shadow(6px 10px 10px rgba(0,0,0,0.55))',
						}}
					>
						<div
							style={{
								border: '16px solid #c0141c',
								outline: '6px solid #c0141c',
								outlineOffset: 12,
								borderRadius: 18,
								padding: '6px 70px 0px',
								fontFamily: FONT_CAPS,
								fontWeight: 900,
								fontSize: 230,
								letterSpacing: '0.14em',
								color: '#c0141c',
								lineHeight: 1.08,
								whiteSpace: 'nowrap',
								WebkitMaskImage: `url(${staticFile('textures/grunge.png')})`,
								WebkitMaskSize: '900px 450px',
								maskImage: `url(${staticFile('textures/grunge.png')})`,
								maskSize: '900px 450px',
							}}
						>
							{props.subtitle}
						</div>
					</div>
				) : null}

				{/* optional wax seal with the logo */}
				{props.showLogoSeal && c.visible ? (
					<div
						style={{
							position: 'absolute',
							right: 300,
							top: 520,
							width: 420,
							height: 420,
							transform: `rotate(8deg) scale(${c.scale})`,
							opacity: c.opacity,
							filter: c.blur > 0.3 ? `blur(${c.blur}px)` : 'drop-shadow(10px 16px 14px rgba(0,0,0,0.6))',
						}}
					>
						<div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #d8262e, #7a0a0e 70%, #4a0508)'}} />
						<div style={{position: 'absolute', inset: 34, borderRadius: '50%', overflow: 'hidden', boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8)'}}>
							<Img src={staticFile('logo.jpg')} style={{position: 'absolute', width: 352 * (1206 / 1180), left: -352 * (15 / 1180), top: -352 * (185 / 1180)}} />
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};
