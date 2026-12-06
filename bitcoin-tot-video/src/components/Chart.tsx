import React from 'react';
import {ANCHORS, D, P, clamp01, easeOut, easeOutBack, eraStart, fmt, headAt, outroStart, priceAt, range, type View} from '../timeline';
import {C, F} from '../theme';

export const BOX = {x0: 70, x1: 1010, y0: 730, y1: 1560};
const inBox = (x: number, y: number) => x > BOX.x0 - 4 && x < BOX.x1 + 4 && y > BOX.y0 - 90 && y < BOX.y1 + 4;

export const mapper = (v: View) => ({
	x: (t: number) => BOX.x0 + ((t - v.t0) / (v.t1 - v.t0)) * (BOX.x1 - BOX.x0),
	y: (lp: number) => BOX.y1 - ((lp - v.l0) / (v.l1 - v.l0)) * (BOX.y1 - BOX.y0),
});

const TICKS = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000];

const Skull: React.FC<{x: number; y: number; s: number; color: string}> = ({x, y, s, color}) => (
	<g transform={`translate(${x},${y}) scale(${s})`}>
		<path d="M0,-22 C-15,-22 -20,-11 -20,-2 C-20,6 -15,10 -12,12 L-12,19 L12,19 L12,12 C15,10 20,6 20,-2 C20,-11 15,-22 0,-22 Z" fill={color} />
		<circle cx={-7.5} cy={-1} r={5.2} fill={C.bg0} />
		<circle cx={7.5} cy={-1} r={5.2} fill={C.bg0} />
		<path d="M0,6 L-3,11 L3,11 Z" fill={C.bg0} />
		<rect x={-6} y={14} width={2.4} height={5} fill={C.bg0} />
		<rect x={-1.2} y={14} width={2.4} height={5} fill={C.bg0} />
		<rect x={3.6} y={14} width={2.4} height={5} fill={C.bg0} />
	</g>
);

const Label: React.FC<{x: number; y: number; text: string; color: string; bg: string; k: number; size?: number; above?: boolean}> = ({x, y, text, color, bg, k, size = 30, above}) => {
	if (k <= 0) return null;
	const w = text.length * size * 0.62 + 28;
	const h = size + 20;
	const s = easeOutBack(clamp01(k));
	const cx = Math.max(BOX.x0 + w / 2, Math.min(BOX.x1 - w / 2, x));
	const cy = above ? y - 34 - h / 2 : y + 34 + h / 2;
	return (
		<g transform={`translate(${cx},${cy}) scale(${s})`} opacity={clamp01(k * 3)}>
			<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill={bg} />
			<text x={0} y={size * 0.36} textAnchor="middle" fontFamily={F.mono} fontWeight={800} fontSize={size} fill={color}>
				{text}
			</text>
		</g>
	);
};

export const Chart: React.FC<{frame: number; view: View}> = ({frame, view}) => {
	const m = mapper(view);
	const head = headAt(frame);
	const os = outroStart();

	// ---------- grid ----------
	const lspan = view.l1 - view.l0;
	const grid = TICKS.filter((p) => {
		const lp = Math.log10(p);
		return lp > view.l0 + lspan * 0.02 && lp < view.l1 - lspan * 0.02;
	});
	const dense = grid.length > 7;
	const years: number[] = [];
	for (let y = Math.ceil(view.t0); y <= view.t1; y++) years.push(y);
	const yearStep = years.length > 9 ? 2 : 1;

	// ---------- line segments ----------
	const segs: {d: string; up: boolean}[] = [];
	let area = '';
	let firstX = 0;
	let lastX = 0;
	for (let i = 0; i < ANCHORS.length - 1; i++) {
		const A = ANCHORS[i];
		const B = ANCHORS[i + 1];
		if (head.t <= A.t) break;
		const tEnd = Math.min(B.t, head.t);
		const n = Math.max(2, Math.ceil((tEnd - A.t) * 160));
		let d = '';
		for (let k = 0; k <= n; k++) {
			const t = A.t + ((tEnd - A.t) * k) / n;
			const x = m.x(t);
			const y = m.y(priceAt(t));
			d += (k ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
			if (!area) firstX = x;
			area += (area ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
			lastX = x;
		}
		segs.push({d, up: B.lp > A.lp});
	}
	if (area) area += `L${lastX.toFixed(1)},${BOX.y1}L${firstX.toFixed(1)},${BOX.y1}Z`;

	const hx = m.x(head.t);
	const hlp = priceAt(head.t);
	const hy = m.y(hlp);
	const headColor = head.phase === 'crash' || head.phase === 'final' ? C.red : head.phase === 'rally' ? C.green : C.btc;

	// ---------- future branch (last era) ----------
	const last = D.eras.length - 1;
	const fStart = eraStart(last) + 100;
	const fk = clamp01((frame - fStart) / 70);
	const lastLow = D.eras[last].low;
	const fut = D.future;
	const futPath = (() => {
		if (fk <= 0) return '';
		let d = '';
		const n = 60;
		for (let k = 0; k <= n * fk; k++) {
			const u = k / n;
			const t = lastLow.t + (fut.t - lastLow.t) * u;
			const lp = Math.log10(lastLow.price) + (Math.log10(fut.price) - Math.log10(lastLow.price)) * Math.pow(u, 1.5) + Math.sin(u * 19) * 0.04 * Math.sin(Math.PI * u);
			d += (k ? 'L' : 'M') + m.x(t).toFixed(1) + ',' + m.y(lp).toFixed(1);
		}
		return d;
	})();
	const qPulse = 0.75 + 0.25 * Math.sin(frame / 5);

	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<defs>
				<clipPath id="box">
					<rect x={BOX.x0 - 10} y={BOX.y0 - 80} width={BOX.x1 - BOX.x0 + 20} height={BOX.y1 - BOX.y0 + 80} />
				</clipPath>
				<linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={C.btc} stopOpacity={0.32} />
					<stop offset="1" stopColor={C.btc} stopOpacity={0} />
				</linearGradient>
				<filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation="9" />
				</filter>
				<filter id="glowS" x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="4" />
				</filter>
				<radialGradient id="dot">
					<stop offset="0" stopColor="#fff" />
					<stop offset="0.35" stopColor={headColor} />
					<stop offset="1" stopColor={headColor} stopOpacity={0} />
				</radialGradient>
			</defs>

			{/* grid */}
			{grid.map((p) => {
				const y = m.y(Math.log10(p));
				const major = String(p)[0] === '1';
				if (dense && !major) return null;
				return (
					<g key={p}>
						<line x1={BOX.x0} x2={BOX.x1} y1={y} y2={y} stroke={C.grid} strokeWidth={major ? 2 : 1.2} strokeDasharray={major ? undefined : '4 10'} />
						<text x={BOX.x1} y={y - 10} textAnchor="end" fontFamily={F.mono} fontWeight={700} fontSize={22} fill={C.gridText}>
							{fmt(p)}
						</text>
					</g>
				);
			})}
			{years.map((y, i) => {
				const x = m.x(y);
				if (x < BOX.x0 || x > BOX.x1 || i % yearStep) return null;
				return (
					<g key={y}>
						<line x1={x} x2={x} y1={BOX.y0 - 40} y2={BOX.y1} stroke={C.grid} strokeWidth={1.2} />
						<text x={x} y={BOX.y1 + 44} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={26} fill={C.gridText}>
							{y}
						</text>
					</g>
				);
			})}
			<line x1={BOX.x0} x2={BOX.x1} y1={BOX.y1} y2={BOX.y1} stroke="rgba(200,215,235,0.28)" strokeWidth={2} />

			<g clipPath="url(#box)">
				{area ? <path d={area} fill="url(#area)" /> : null}
				{segs.map((s, i) => (
					<path key={'g' + i} d={s.d} fill="none" stroke={s.up ? C.green : C.red} strokeWidth={18} opacity={0.45} filter="url(#glow)" strokeLinejoin="round" />
				))}
				{segs.map((s, i) => (
					<path key={'l' + i} d={s.d} fill="none" stroke={s.up ? C.green : C.red} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
				))}
				{futPath ? (
					<>
						<path d={futPath} fill="none" stroke={C.gold} strokeWidth={16} opacity={0.35} filter="url(#glow)" />
						<path d={futPath} fill="none" stroke={C.gold} strokeWidth={6} strokeDasharray="18 14" strokeDashoffset={-frame * 2} strokeLinecap="round" />
					</>
				) : null}
			</g>

			{/* markers */}
			{D.eras.map((e, i) => {
				const s = eraStart(i);
				const kLow = range(frame, s + P.crashEnd, s + P.crashEnd + 14);
				const kHigh = e.high ? range(frame, s + P.rallyEnd, s + P.rallyEnd + 14) : 0;
				const lx = m.x(e.low.t);
				const ly = m.y(Math.log10(e.low.price));
				const out = frame >= os;
				return (
					<g key={i}>
						{kLow > 0 && inBox(lx, ly) ? (
							<>
								<circle cx={lx} cy={ly} r={16 + 40 * (1 - easeOut(clamp01(kLow * 1.5)))} fill="none" stroke={C.red} strokeWidth={4} opacity={1 - clamp01(kLow * 1.5) + 0.0001} />
								<circle cx={lx} cy={ly} r={11} fill={C.red} stroke="#fff" strokeWidth={3} />
								<Skull x={lx} y={ly + (out ? 48 : 60)} s={easeOutBack(kLow) * (out ? 0.9 : 1.25)} color={C.red} />
								{!out ? <Label x={lx} y={ly + 92} text={e.low.label} color="#fff" bg={C.redDeep} k={kLow} size={32} /> : null}
							</>
						) : null}
						{kHigh > 0 && e.high && inBox(m.x(e.high.t), m.y(Math.log10(e.high.price))) ? (
							<>
								<circle cx={m.x(e.high.t)} cy={m.y(Math.log10(e.high.price))} r={11} fill={C.green} stroke="#fff" strokeWidth={3} />
								<Label x={m.x(e.high.t)} y={m.y(Math.log10(e.high.price))} text={out ? e.high.label.replace(' $', '') : e.high.label} color={C.bg0} bg={C.green} k={kHigh} size={out ? 22 : 32} above />
							</>
						) : null}
					</g>
				);
			})}

			{fk > 0 ? (
				<text
					x={Math.min(BOX.x1 - 110, m.x(fut.t))}
					y={m.y(Math.log10(fut.price)) + (frame >= os ? 110 : -26)}
					textAnchor="middle"
					fontFamily={F.display}
					fontSize={(frame >= os ? 80 : 96) * easeOutBack(clamp01((frame - fStart - 40) / 20))}
					fill={C.gold}
					opacity={qPulse}
				>
					???
				</text>
			) : null}

			{/* head */}
			{frame < os && segs.length ? (
				<g>
					<line x1={hx} x2={BOX.x1} y1={hy} y2={hy} stroke={headColor} strokeWidth={2} strokeDasharray="6 8" opacity={0.7} />
					<circle cx={hx} cy={hy} r={44 + 10 * Math.sin(frame / 4)} fill="url(#dot)" opacity={0.55} />
					<circle cx={hx} cy={hy} r={12} fill="#fff" />
					<circle cx={hx} cy={hy} r={12} fill="none" stroke={headColor} strokeWidth={5} />
				</g>
			) : null}
		</svg>
	);
};
