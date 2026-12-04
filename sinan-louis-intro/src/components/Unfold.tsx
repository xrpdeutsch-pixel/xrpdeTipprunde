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
export const Unfold: React.FC<{u: number; px: number; compassSpin: number; compassRing: number; title: string}> = ({u, px, compassSpin, compassRing, title}) => {
	const W = PAPER_W;
	const H = PAPER_H;
	// gatefold: left + right flaps swing open (slightly staggered)
	const hOpen = 1;
	const vOpenL = easeInOut(clamp01((u - 0.08) / 0.7));
	const vOpenR = easeInOut(clamp01((u - 0.22) / 0.78));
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
			const zLift = col.sign > 0 ? 2 : col.sign < 0 ? 1 : 0;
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
						transform: `${tf} translateZ(${zLift * (1 - Math.min(hOpen, vOpen))}px)`,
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
							backgroundImage: `linear-gradient(rgba(60,30,8,${0.25 + 0.25 * (1 - tilt)}), rgba(30,14,2,0.45)), url(${staticFile('textures/parchment.jpg')})`,
							backgroundSize: `100% 100%, ${W}px ${H}px`,
							backgroundPosition: `0 0, ${-col.x}px ${-row.y}px`,
						}}
					>
						{col.sign !== 0 ? (
							<svg width={col.w} height={row.h} viewBox={`${col.sign > 0 ? 0 : W / 4} 0 ${col.w} ${row.h}`} style={{display: 'block'}}>
								<Cover w={W / 2} h={H} title={title} />
							</svg>
						) : null}
					</div>
				</div>,
			);
		}),
	);

	const drop = easeOut(clamp01(u / 0.12));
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
