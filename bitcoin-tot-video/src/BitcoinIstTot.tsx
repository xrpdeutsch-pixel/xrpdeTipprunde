import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Chart} from './components/Chart';
import {C, F} from './theme';
import {
	D, DURATION, ET, OUTRO_HIT1, OUTRO_HIT2, P, cameraAt, clamp01, easeIn, easeInOut, easeOut, easeOutBack, eraStart, fmt, fmtPct, gainPct, headAt, outroStart, priceAt, range,
} from './timeline';

const AUDIO = true;

/* --------------------------------- helpers --------------------------------- */
const eraOf = (frame: number) => {
	for (let i = D.eras.length - 1; i >= 0; i--) if (frame >= eraStart(i)) return i;
	return -1;
};

const shakeAt = (frame: number) => {
	let a = 0;
	D.eras.forEach((_, i) => {
		const f = frame - (eraStart(i) + ET(i).crashEnd);
		if (f >= 0 && f < 18) a = Math.max(a, (1 - f / 18) * 3);
	});
	return {x: Math.sin(frame * 2.7) * a, y: Math.cos(frame * 3.3) * a * 0.8};
};

/* --------------------------------- background --------------------------------- */
const Background: React.FC<{frame: number}> = ({frame}) => {
	const h = headAt(frame);
	const tint = h.phase === 'crash' || h.phase === 'final' ? C.red : h.phase === 'rally' || h.phase === 'hold' ? C.green : C.btc;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 62%, ${C.bg1} 0%, ${C.bg0} 70%)`}} />
			<AbsoluteFill style={{background: `radial-gradient(70% 40% at 50% 70%, ${tint}12 0%, transparent 70%)`}} />
			{/* big faint bitcoin symbol */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 830, textAlign: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 900, color: 'rgba(247,147,26,0.035)', transform: `rotate(${-12 + Math.sin(frame / 90) * 3}deg)`}}>
				₿
			</div>
		</AbsoluteFill>
	);
};

/* --------------------------------- header / ticker --------------------------------- */
const Header: React.FC<{frame: number}> = ({frame}) => {
	const h = headAt(frame);
	const price = Math.pow(10, priceAt(h.t));
	const col = h.phase === 'crash' ? C.red : h.phase === 'rally' ? C.green : h.phase === 'final' ? C.red : C.text;
	const k = easeOut(range(frame, P.intro - 30, P.intro));
	const out = 1 - range(frame, outroStart() + 10, outroStart() + 40);
	const year = Math.floor(h.t);
	const final = h.phase === 'final' && frame > eraStart(D.eras.length - 1) + ET(D.eras.length - 1).crashEnd;
	const txt = final ? D.eras[D.eras.length - 1].low.label : fmt(price);
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 110, opacity: k * out, transform: `translateY(${(1 - k) * -40}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 18}}>
				<div style={{width: 64, height: 64, borderRadius: 32, background: C.btc, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 44, color: '#fff', transform: 'rotate(-14deg)', boxShadow: `0 0 40px ${C.btc}88`}}>₿</div>
				<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, color: C.text, letterSpacing: 1}}>BTC / USD</div>
				<div style={{flex: 1}} />
				<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 34, color: C.dim}}>{year}</div>
			</div>
			<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: final ? 86 : 104, color: col, marginTop: 14, letterSpacing: -2, textShadow: `0 0 40px ${col}55`, whiteSpace: 'nowrap'}}>
				{txt}
			</div>
		</div>
	);
};

/* --------------------------------- headline card --------------------------------- */
const Headline: React.FC<{frame: number}> = ({frame}) => {
	const i = eraOf(frame);
	if (i < 0 || frame >= outroStart() + 30) return null;
	const e = D.eras[i];
	const isLast = i === D.eras.length - 1;
	const f = frame - eraStart(i);
	const len = isLast ? ET(i).len + 30 : ET(i).len;
	const kin = easeOutBack(clamp01(f / 20), 1.2);
	const kout = isLast ? range(frame, outroStart(), outroStart() + 26) : range(f, len - 16, len - 2);
	const words = e.headline.split(' ');
	const stampF = ET(i).stamp;
	const ks = clamp01((f - stampF) / 9);
	const strike = clamp01((f - stampF + 6) / 10);
	const longText = e.headline.length > 100;
	return (
		<div
			style={{
				position: 'absolute', left: 50, right: 50, top: 330,
				transform: `translateX(${(1 - kin) * 1100 - easeIn(kout) * 1100}px) rotate(${(1 - kin) * 4}deg)`,
			}}
		>
			<div style={{display: 'flex', gap: 14, alignItems: 'stretch'}}>
				<div style={{background: C.red, color: '#fff', fontFamily: F.sans, fontWeight: 900, fontSize: 30, padding: '10px 20px', letterSpacing: 3, borderRadius: 8, opacity: 0.9}}>
					● BREAKING
				</div>
				<div style={{background: 'rgba(255,255,255,0.1)', color: C.text, fontFamily: F.mono, fontWeight: 800, fontSize: 30, padding: '10px 20px', borderRadius: 8}}>{e.years}</div>
			</div>
			<div
				style={{
					position: 'relative', marginTop: 18, padding: '30px 34px', borderRadius: 22,
					background: 'linear-gradient(160deg, rgba(28,32,42,0.94), rgba(14,16,22,0.94))',
					border: '2px solid rgba(255,255,255,0.08)', boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
				}}
			>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: longText ? 46 : 54, lineHeight: 1.14, color: C.text, letterSpacing: -0.5, opacity: 1 - strike * 0.45}}>
					{words.map((w, k) => {
						const kw = clamp01((f - 8 - k * 1.6) / 6);
						const kill = /töten\.?$/.test(w);
						return (
							<span key={k} style={{display: 'inline-block', marginRight: '0.26em', opacity: kw, transform: `translateY(${(1 - kw) * 18}px)`, color: kill ? C.red : undefined}}>
								{w}
							</span>
						);
					})}
				</div>
				{/* strike-through */}
				{strike > 0 && !isLast ? (
					<div style={{position: 'absolute', left: 24, top: '50%', height: 9, width: `calc(${easeOut(strike) * 100}% - 48px)`, background: C.red, borderRadius: 5, transform: 'rotate(-3deg)', boxShadow: `0 0 20px ${C.red}`}} />
				) : null}
				{ks > 0 ? (
					<div
						style={{
							position: 'absolute', right: 26, bottom: -38,
							transform: `rotate(-9deg) scale(${0.85 + 0.15 * easeOut(ks)})`, opacity: ks,
							border: `8px solid ${isLast ? C.gold : C.green}`, color: isLast ? C.gold : C.green, borderRadius: 14,
							padding: '4px 26px', fontFamily: F.display, fontSize: 72, letterSpacing: 3, background: 'rgba(5,7,11,0.88)',
							boxShadow: `0 0 50px ${isLast ? C.gold : C.green}66`,
						}}
					>
						{isLast ? 'WIRKLICH?' : 'FALSCH.'}
					</div>
				) : null}
			</div>
		</div>
	);
};

/* --------------------------------- gain pop --------------------------------- */
const Gain: React.FC<{frame: number}> = ({frame}) => {
	const i = eraOf(frame);
	if (i < 0 || frame >= outroStart()) return null;
	const e = D.eras[i];
	const f = frame - eraStart(i);
	if (!e.high) {
		const k = clamp01((f - ET(i).crashEnd) / 12);
		if (k <= 0) return null;
		return (
			<div style={{position: 'absolute', left: 0, right: 0, top: 1650, textAlign: 'center', opacity: k}}>
				<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 52, color: C.text}}>
					{e.low.label} <span style={{color: C.gold}}>→ ???</span>
				</div>
			</div>
		);
	}
	const g = gainPct(e.low.price, e.high.price);
	const T = ET(i);
	const kc = easeInOut(range(f, T.rallyStart, T.rallyEnd));
	const vis = clamp01((f - T.rallyStart + 4) / 8) * (1 - range(f, T.len - 16, T.len - 4));
	if (vis <= 0) return null;
	const pop = f >= T.rallyEnd ? easeOut(clamp01((f - T.rallyEnd) / 10)) : 1;
	const big = f >= T.rallyEnd;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 1630, textAlign: 'center', opacity: vis}}>
			<div
				style={{
					fontFamily: F.display, fontSize: big ? 150 : 120, lineHeight: 1, color: C.green,
					transform: `scale(${big ? 0.9 + 0.1 * pop : 1})`, textShadow: `0 0 30px ${C.green}44`,
				}}
			>
				{fmtPct(g * kc)}
			</div>
			<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 38, color: C.text, marginTop: 10, opacity: big ? 1 : 0.6}}>
				{e.low.label} → {e.high.label} <span style={{color: C.dim}}>({e.high.year})</span>
			</div>
		</div>
	);
};

/* --------------------------------- intro --------------------------------- */
const Intro: React.FC<{frame: number}> = ({frame}) => {
	if (frame > P.intro + 10) return null;
	const k1 = 0.94 + 0.06 * easeOut(clamp01(frame / 20));
	const out = easeIn(range(frame, P.intro - 26, P.intro + 4));
	const flick = 1;
	const [a, b] = D.title.split(' IST ');
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: 1 - out, transform: `scale(${1 + out * 0.6})`}}>
			<AbsoluteFill style={{background: 'rgba(5,7,11,0.78)'}} />
			<div style={{position: 'relative', textAlign: 'center', transform: `scale(${k1})`}}>
				<div style={{fontFamily: F.display, fontSize: 210, lineHeight: 0.95, color: C.btc, textShadow: `0 0 70px ${C.btc}77`}}>{a}</div>
				<div style={{fontFamily: F.display, fontSize: 210, lineHeight: 0.95, color: C.text}}>
					IST <span style={{color: C.red, opacity: flick, textShadow: `0 0 30px ${C.red}55`}}>{b}</span>
				</div>
				<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: C.dim, marginTop: 34, opacity: clamp01((frame - 20) / 12)}}>{D.subtitle}</div>
			</div>
		</AbsoluteFill>
	);
};

/* --------------------------------- outro --------------------------------- */
const Outro: React.FC<{frame: number}> = ({frame}) => {
	const os = outroStart();
	const f = frame - os;
	if (f < 0) return null;
	const k1 = easeOutBack(clamp01((f - OUTRO_HIT1) / 16), 1.6);
	const k2 = easeOutBack(clamp01((f - OUTRO_HIT2) / 16), 2.2);
	const k3 = clamp01((f - OUTRO_HIT2 - 30) / 16);
	const dead = D.eras.filter((e) => e.high).length;
	return (
		<>
			<div style={{position: 'absolute', left: 50, right: 50, top: 150, textAlign: 'center'}}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: C.text, opacity: clamp01(k1 * 2), transform: `scale(${k1})`, lineHeight: 1.15}}>
					Schon <span style={{color: C.red}}>{dead}×</span> für tot erklärt.
				</div>
				<div style={{fontFamily: F.display, fontSize: 200, color: C.gold, marginTop: 40, opacity: clamp01(k2 * 2), transform: `scale(${k2})`, textShadow: `0 0 80px ${C.gold}88`, lineHeight: 1}}>
					{D.ending}
				</div>
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, bottom: 90, textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: 26, color: C.dim, opacity: k3}}>
				{D.disclaimer}
			</div>
		</>
	);
};

/* --------------------------------- flashes / grain --------------------------------- */
const Flash: React.FC<{frame: number}> = ({frame}) => {
	let red = 0;
	let green = 0;
	D.eras.forEach((e, i) => {
		const s = eraStart(i);
		const fr = frame - (s + ET(i).crashEnd);
		if (fr >= 0 && fr < 20) red = Math.max(red, 1 - fr / 20);
		const fg = frame - (s + ET(i).rallyEnd);
		if (e.high && fg >= 0 && fg < 18) green = Math.max(green, 1 - fg / 18);
	});
	return (
		<>
			<AbsoluteFill style={{boxShadow: `inset 0 0 260px ${C.red}`, opacity: red * 0.25}} />
			<AbsoluteFill style={{boxShadow: `inset 0 0 220px ${C.green}`, opacity: green * 0.2}} />
		</>
	);
};

const Vignette: React.FC = () => <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.65) 100%)'}} />;

const Grain: React.FC<{frame: number}> = ({frame}) => (
	<AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay'}}>
		<svg width="100%" height="100%">
			<filter id="n">
				<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 7} />
			</filter>
			<rect width="100%" height="100%" filter="url(#n)" />
		</svg>
	</AbsoluteFill>
);

/* --------------------------------- main --------------------------------- */
export const BitcoinIstTot: React.FC = () => {
	const frame = useCurrentFrame();
	const view = cameraAt(frame);
	const sh = shakeAt(frame);
	const fadeIn = clamp01(frame / 8);
	const fadeOut = 1 - range(frame, DURATION - 14, DURATION - 1);
	return (
		<AbsoluteFill style={{background: C.bg0, opacity: Math.min(fadeIn, fadeOut)}}>
			<Background frame={frame} />
			<AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`}}>
				<Chart frame={frame} view={view} />
				<Header frame={frame} />
				<Headline frame={frame} />
				<Gain frame={frame} />
			</AbsoluteFill>
			<Outro frame={frame} />
			<Flash frame={frame} />
			<Vignette />
			<Grain frame={frame} />
			<Intro frame={frame} />
			{AUDIO ? <Audio src={staticFile('audio/soundtrack.wav')} /> : null}
		</AbsoluteFill>
	);
};
