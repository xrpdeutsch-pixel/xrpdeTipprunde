import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../theme';
import {clamp01, easeOut, easeOutBack} from '../timeline';

export const Words: React.FC<{text: string; f: number; at?: number; speed?: number; style?: React.CSSProperties; hi?: RegExp; hiColor?: string}> = ({text, f, at = 0, speed = 1.6, style, hi, hiColor = C.red}) => (
	<div style={style}>
		{text.split(' ').map((w, k) => {
			const kw = clamp01((f - at - k * speed) / 6);
			return (
				<span key={k} style={{display: 'inline-block', marginRight: '0.26em', opacity: kw, transform: `translateY(${(1 - kw) * 18}px)`, color: hi && hi.test(w) ? hiColor : undefined}}>
					{w}
				</span>
			);
		})}
	</div>
);

export const Chip: React.FC<{children: React.ReactNode; bg?: string; color?: string; style?: React.CSSProperties}> = ({children, bg = 'rgba(255,255,255,0.1)', color = C.text, style}) => (
	<div style={{background: bg, color, fontFamily: F.mono, fontWeight: 800, fontSize: 28, padding: '10px 20px', borderRadius: 8, letterSpacing: 1, display: 'inline-block', ...style}}>{children}</div>
);

export const Breaking: React.FC<{label: string; right?: string}> = ({label, right}) => (
	<div style={{display: 'flex', gap: 14, alignItems: 'stretch', flexWrap: 'wrap'}}>
		<div style={{background: C.red, color: '#fff', fontFamily: F.sans, fontWeight: 900, fontSize: 30, padding: '10px 20px', letterSpacing: 3, borderRadius: 8, opacity: 0.92}}>● {label}</div>
		{right ? <Chip>{right}</Chip> : null}
	</div>
);

export const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties; glow?: string}> = ({children, style, glow}) => (
	<div
		style={{
			position: 'relative', padding: '30px 34px', borderRadius: 22,
			background: 'linear-gradient(160deg, rgba(28,32,42,0.94), rgba(14,16,22,0.94))',
			border: `2px solid ${glow ? glow + '55' : 'rgba(255,255,255,0.08)'}`,
			boxShadow: `0 30px 80px rgba(0,0,0,0.6)${glow ? `, 0 0 50px ${glow}22` : ''}`,
			...style,
		}}
	>
		{children}
	</div>
);

export const Stamp: React.FC<{text: string; k: number; color: string; size?: number; rot?: number; style?: React.CSSProperties}> = ({text, k, color, size = 72, rot = -8, style}) =>
	k <= 0 ? null : (
		<div
			style={{
				display: 'inline-block', transform: `rotate(${rot}deg) scale(${0.85 + 0.15 * easeOut(k)})`, opacity: clamp01(k),
				border: `8px solid ${color}`, color, borderRadius: 14, padding: '4px 26px', fontFamily: F.display, fontSize: size, letterSpacing: 3,
				background: 'rgba(5,7,11,0.88)', boxShadow: `0 0 40px ${color}55`, whiteSpace: 'nowrap', ...style,
			}}
		>
			{text}
		</div>
	);

export const Pop: React.FC<{f: number; at: number; children: React.ReactNode; style?: React.CSSProperties; from?: 'up' | 'left' | 'right' | 'scale'}> = ({f, at, children, style, from = 'up'}) => {
	const k = clamp01((f - at) / 14);
	const e = easeOutBack(k, 1.3);
	const t = from === 'up' ? `translateY(${(1 - e) * 50}px)` : from === 'left' ? `translateX(${(1 - e) * -120}px)` : from === 'right' ? `translateX(${(1 - e) * 120}px)` : `scale(${0.6 + 0.4 * e})`;
	return <div style={{opacity: clamp01(k * 2), transform: t, ...style}}>{children}</div>;
};

export const Lock: React.FC<{size?: number; color?: string; open?: number}> = ({size = 60, color = C.text, open = 0}) => (
	<svg width={size} height={size} viewBox="0 0 60 60">
		<path d={`M18,28 V${20 - open * 6} a12,12 0 0 1 24,0 V24`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" transform={`translate(${open * 10},${-open * 4})`} />
		<rect x={10} y={26} width={40} height={30} rx={7} fill={color} />
		<circle cx={30} cy={39} r={4.5} fill={C.bg0} />
		<rect x={28} y={40} width={4} height={9} rx={2} fill={C.bg0} />
	</svg>
);

export const Check: React.FC<{k: number; color?: string; size?: number}> = ({k, color = C.green, size = 64}) => (
	<svg width={size} height={size} viewBox="0 0 64 64">
		<circle cx={32} cy={32} r={29} fill={color + '22'} stroke={color} strokeWidth={4} opacity={clamp01(k * 3)} />
		<path d="M18,33 L28,43 L47,22" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - easeOut(clamp01(k)))} />
	</svg>
);

export const Vignette: React.FC = () => <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.65) 100%)'}} />;

export const Grain: React.FC<{frame: number}> = ({frame}) => (
	<AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay'}}>
		<svg width="100%" height="100%">
			<filter id="n">
				<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 7} />
			</filter>
			<rect width="100%" height="100%" filter="url(#n)" />
		</svg>
	</AbsoluteFill>
);

export const H2: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, lineHeight: 1.08, color: C.text, letterSpacing: -1, ...style}}>{children}</div>
);
export const Small: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 26, color: C.dim, lineHeight: 1.35, ...style}}>{children}</div>
);
