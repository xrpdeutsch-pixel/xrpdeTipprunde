import React from 'react';
import {staticFile} from 'remotion';
import {PAPER_H, PAPER_W} from '../geo';
import {clamp01, easeInOut, easeOut} from '../timeline';
import {MapPaper} from './MapPaper';
import {Cover} from './Cover';

/**
 * Scene 1 opener: the folded map opens in two moves –
 * first the bottom half flips down, then the side flaps swing open.
 * Rendered with real CSS 3D transforms (preserve-3d) in world units.
 */
export const Unfold: React.FC<{u: number; px: number; compassSpin: number; compassRing: number; title: string; subtitle: string; frame: number; glow: number}> = ({
	u,
	px,
	compassSpin,
	compassRing,
	title,
	subtitle,
	frame,
	glow,
}) => {
	const W = PAPER_W;
	const H = PAPER_H;
	// gatefold: left + right flaps swing open (slightly staggered)
	const hOpen = 1;
	// the two covers open like heavy doors: a short crack, then the swing
	const door = (x: number) => {
		const c = clamp01(x);
		return c < 0.15 ? 0.05 * easeOut(c / 0.15) : 0.05 + 0.95 * easeInOut((c - 0.15) / 0.85);
	};
	const vOpenL = door(u / 0.9);
	const vOpenR = door((u - 0.06) / 0.94);
	const vOpen = Math.min(vOpenL, vOpenR);
	const hA = 179 * (1 - hOpen);
	const vAL = 179.4 * (1 - vOpenL);
	const vAR = 179.2 * (1 - vOpenR);

	const cols = [
		{x: 0, w: W / 4, hinge: W / 4, sign: 1},
		{x: W / 4, w: W / 2, hinge: 0, sign: 0},
		{x: (3 * W) / 4, w: W / 4, hinge: (3 * W) / 4, sign: -1},
	];
	const rows = [{y: 0, h: H, bottom: false}];

	const pieces: React.ReactNode[] = [];
	rows.forEach((row, ri) =>
		cols.forEach((col, ci) => {
			let tf = '';
			let tilt = 0;
			if (row.bottom) {
				tf += `translate3d(0px, ${H / 2}px, 0px) rotateX(${hA}deg) translate3d(0px, ${-H / 2}px, 0px) `;
				tilt = Math.max(tilt, Math.sin((hA * Math.PI) / 180));
			}
			if (col.sign !== 0) {
				const vA = col.sign > 0 ? vAL : vAR;
				tf += `translate3d(${col.hinge}px, 0px, 0px) rotateY(${col.sign * vA}deg) translate3d(${-col.hinge}px, 0px, 0px) `;
				tilt = Math.max(tilt, Math.sin((vA * Math.PI) / 180) * 0.8 + (vA > 90 ? 0.2 : 0));
			}
			const key = `${ri}-${ci}`;
			// tiny z separation to avoid z-fighting while folded
			const zLift = col.sign > 0 ? 8 : col.sign < 0 ? 5 : 0;
			pieces.push(
				<div
					key={key}
					style={{
						position: 'absolute',
						left: 0,
						top: 0,
						width: W,
						height: H,
						transformStyle: 'preserve-3d',
						transformOrigin: '0 0',
						transform: `translateZ(${zLift * (1 - vOpen)}px) ${tf}`,
					}}
				>
					{/* front */}
					<div
						style={{
							position: 'absolute',
							left: col.x,
							top: row.y,
							width: col.w,
							height: row.h,
							overflow: 'hidden',
							backfaceVisibility: 'hidden',
							visibility: col.sign !== 0 && (col.sign > 0 ? vAL : vAR) > 90 ? 'hidden' : 'visible',
						}}
					>
						<svg width={col.w} height={row.h} viewBox={`${col.x} ${row.y} ${col.w} ${row.h}`} style={{display: 'block'}}>
							<MapPaper px={px} compassSpin={compassSpin} compassRing={compassRing} idPrefix={`u${key}`} />
						</svg>
						{/* fold shading */}
						<div style={{position: 'absolute', inset: 0, background: '#1a0c03', opacity: 0.55 * tilt}} />
					</div>
					{/* back side of the sheet */}
					<div
						style={{
							position: 'absolute',
							left: col.x,
							top: row.y,
							width: col.w,
							height: row.h,
							backfaceVisibility: 'hidden',
							transform: 'rotateY(180deg)',
							backgroundImage: col.sign !== 0 ? `url(${staticFile('textures/leather.jpg')})` : `url(${staticFile('textures/parchment.jpg')})`,
							backgroundSize: col.sign !== 0 ? `${W / 2}px ${H}px` : `${W}px ${H}px`,
							backgroundPosition: col.sign > 0 ? '0px 0px' : col.sign < 0 ? `${-W / 4}px 0px` : `${-col.x}px 0px`,
							boxShadow: col.sign !== 0 ? 'inset 0 0 60px rgba(0,0,0,0.5)' : undefined,
						}}
					>
						{col.sign !== 0 ? (
							<svg width={col.w} height={row.h} viewBox={`${col.sign > 0 ? 0 : W / 4} 0 ${col.w} ${row.h}`} style={{display: 'block'}}>
								<Cover w={W / 2} h={H} title={title} subtitle={subtitle} frame={frame} glow={glow} idp={`cv${ci}`} />
							</svg>
						) : null}
					</div>
				</div>,
			);
		}),
	);

	const drop = 1;
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformStyle: 'preserve-3d', transform: `translate3d(0px, 0px, ${(1 - drop) * 320}px)`}}>
			{/* contact shadow on the table */}
			<div
				style={{
					position: 'absolute',
					left: W / 4 - 40 - (W / 4) * vOpen,
					top: -30,
					opacity: 0.8,
					width: W / 2 + 80 + (W / 2) * vOpen,
					height: H + 60,
					background: 'rgba(0,0,0,0.55)',
					filter: 'blur(40px)',
					transform: `translateZ(-2px) translate(30px, 40px)`,
				}}
			/>
			{pieces}
		</div>
	);
};
