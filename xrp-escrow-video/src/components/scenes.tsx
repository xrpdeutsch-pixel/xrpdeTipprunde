import React from 'react';
import {C, F, XC} from '../theme';
import {clamp01, easeInOut, easeOut, easeOutBack, lerp, range} from '../timeline';
import {Chip, Pop, Small, Stamp} from './ui';

type P = {f: number; dur: number};
const de = (n: number, d = 0) => n.toLocaleString('de-DE', {minimumFractionDigits: d, maximumFractionDigits: d});

/* shared data (balance after the 1 Dec 2026 release, 30.8 bn XRP) */
export const START = 2026 + 11 / 12;
export const SCEN = [
	{rate: '1 Mrd', sub: 'ohne Rücksperrung', months: 31, date: 'Juli 2029', color: C.red},
	{rate: '500 Mio', sub: 'beschleunigt', months: 62, date: 'Feb. 2032', color: C.gold},
	{rate: '300 Mio', sub: 'aktuelles Tempo', months: 103, date: 'Juli 2035', color: XC.cyan, now: true},
	{rate: '200 Mio', sub: 'historischer Schnitt', months: 154, date: 'Okt. 2039', color: C.green},
];

const Area: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{position: 'absolute', left: 56, right: 56, top: 130, bottom: 120, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
		<div>{children}</div>
	</div>
);

/* vault door */
export const Vault: React.FC<{f: number; size: number; open?: number; color?: string}> = ({f, size, open = 0, color = XC.cyan}) => (
	<svg width={size} height={size} viewBox="-110 -110 220 220">
		<circle r={104} fill="#0d131c" stroke="#3a4558" strokeWidth={6} />
		<circle r={92} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={3} strokeDasharray="6 8" transform={`rotate(${f * 0.5})`} />
		<g transform={`rotate(${f * 1.2 + open * 180})`}>
			{[0, 60, 120].map((r) => (
				<rect key={r} x={-4} y={-62} width={8} height={124} rx={4} fill={color} opacity={0.85} transform={`rotate(${r})`} />
			))}
			<circle r={24} fill="#0d131c" stroke={color} strokeWidth={6} />
		</g>
		{[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
			<circle key={r} cx={0} cy={-98} r={5} fill="#5a6578" transform={`rotate(${r})`} />
		))}
	</svg>
);

/* 0 ---------------------------------------------------------------- hook */
export const Hook: React.FC<P> = ({f, dur}) => {
	const k = clamp01(f / 10);
	const n = 30.8 + Math.sin(f * 0.9) * 0.02 * (1 - clamp01(f / 40));
	const tQ = dur * 0.55;
	const kQ = clamp01((f - tQ) / 10);
	const shake = f > tQ && f < tQ + 8 ? Math.sin(f * 7) * 8 * (1 - (f - tQ) / 8) : 0;
	return (
		<div style={{position: 'absolute', inset: 0, transform: `translateX(${shake}px)`}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', opacity: k, transform: `scale(${lerp(1.2, 1, easeOut(k))})`}}>
				<Vault f={f} size={560} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 780, textAlign: 'center'}}>
				<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 34, color: C.dim, opacity: k}}>RIPPLES XRP-TRESOR</div>
				<div style={{fontFamily: F.display, fontSize: 210, lineHeight: 1, color: XC.cyan, textShadow: `0 0 60px ${XC.cyan}55`, opacity: k}}>{de(n, 1)} MRD</div>
				<div style={{fontFamily: F.display, fontSize: 90, lineHeight: 1, color: C.text, opacity: k}}>XRP GESPERRT</div>
			</div>
			<div style={{position: 'absolute', left: 40, right: 40, top: 1230, textAlign: 'center', opacity: kQ, transform: `scale(${0.8 + 0.2 * easeOutBack(kQ)})`}}>
				<div style={{fontFamily: F.display, fontSize: 128, lineHeight: 1, color: C.gold, textShadow: `0 0 50px ${C.gold}44`}}>WANN IST ER LEER?</div>
				<Small style={{marginTop: 26, fontSize: 30}}>Wir haben es ausgerechnet.</Small>
			</div>
		</div>
	);
};

/* 1 ---------------------------------------------------------------- 2017: 55 bn locked -> 30.8 bn today */
export const Origin: React.FC<P> = ({f, dur}) => {
	const drain = easeInOut(range(f, dur * 0.4, dur * 0.75));
	const n = lerp(55, 30.8, drain);
	const k2 = clamp01((f - dur * 0.75) / 10);
	return (
		<Area>
			<Pop f={f} at={0} from="left">
				<Chip bg={XC.cyan + '22'} color={XC.cyan} style={{fontSize: 32}}>DEZEMBER 2017</Chip>
			</Pop>
			<Pop f={f} at={6}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, lineHeight: 1.08, color: C.text, marginTop: 24}}>
					Ripple sperrt <span style={{color: XC.cyan}}>freiwillig</span><br />55 Milliarden XRP weg.
				</div>
			</Pop>
			<div style={{marginTop: 60, display: 'flex', alignItems: 'flex-end', gap: 40, height: 760}}>
				<div style={{flex: 1, height: '100%', position: 'relative', borderRadius: 26, border: '3px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.03)', overflow: 'hidden'}}>
					<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${(n / 55) * 100 * easeOut(clamp01((f - 14) / 20))}%`, background: `linear-gradient(180deg, ${XC.cyan}, ${XC.cyanDeep})`, boxShadow: `0 0 50px ${XC.cyan}55`}} />
					<div style={{position: 'absolute', left: 0, right: 0, top: `${(1 - 30.8 / 55) * 100}%`, borderTop: `3px dashed ${C.gold}`, opacity: k2}} />
				</div>
				<div style={{width: 460, paddingBottom: 30}}>
					<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: C.dim}}>IM ESCROW</div>
					<div style={{fontFamily: F.display, fontSize: 190, lineHeight: 1, color: drain > 0.99 ? C.gold : XC.cyan}}>{de(n, 1)}</div>
					<div style={{fontFamily: F.display, fontSize: 70, color: C.text, lineHeight: 1}}>MRD XRP</div>
					<div style={{marginTop: 40, opacity: k2}}>
						<Chip bg={C.gold + '22'} color={C.gold} style={{fontSize: 28}}>DEZEMBER 2026</Chip>
						<Small style={{marginTop: 14, fontSize: 26}}>verteilt auf 97 Escrow-Verträge</Small>
					</div>
				</div>
			</div>
		</Area>
	);
};

/* 2 ---------------------------------------------------------------- monthly: 1 bn out, ~700 m back, ~300 m net */
export const Monthly: React.FC<P> = ({f, dur}) => {
	const cyc = dur * 0.36;
	const t = ((f - 20) % cyc) / cyc;
	const out = easeOut(clamp01(t / 0.3));
	const split = easeInOut(clamp01((t - 0.35) / 0.35));
	const show = f > 20;
	const kTxt = (at: number) => clamp01((f - at) / 10);
	return (
		<Area>
			<Pop f={f} at={0}>
				<div style={{fontFamily: F.display, fontSize: 110, lineHeight: 1, color: C.text, textAlign: 'center'}}>JEDEN MONAT</div>
			</Pop>
			<div style={{position: 'relative', height: 900, marginTop: 30}}>
				<div style={{position: 'absolute', left: 0, top: 290}}>
					<Vault f={f} size={320} open={out} />
				</div>
				{show ? (
					<>
						{/* 300 m go on to Ripple */}
						<div style={{position: 'absolute', left: lerp(150, 640, out), top: lerp(380, lerp(380, 560, split), 1), width: lerp(150, 170, split), height: 120, borderRadius: 18, background: C.gold, color: C.bg0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: lerp(44, 40, split), opacity: out, boxShadow: `0 0 40px ${C.gold}66`}}>
							{split > 0.5 ? '300 M' : '1 MRD'}
						</div>
						{/* 700 m return */}
						<div style={{position: 'absolute', left: lerp(640, 200, split), top: lerp(380, 150, split), width: 190, height: 120, borderRadius: 18, background: XC.cyan, color: C.bg0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 44, opacity: split > 0.02 ? clamp01(split * 4) * (1 - clamp01((split - 0.92) / 0.08)) : 0, boxShadow: `0 0 40px ${XC.cyan}66`}}>
							700 M
						</div>
					</>
				) : null}
				<div style={{position: 'absolute', right: 0, top: 520, width: 280, height: 200, borderRadius: 22, border: `3px solid ${C.gold}88`, background: C.gold + '10', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 16}}>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 32, color: C.gold}}>Ripple</div>
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'space-between'}}>
					<div style={{opacity: kTxt(20)}}>
						<div style={{fontFamily: F.display, fontSize: 84, color: C.text, lineHeight: 1}}>1 MRD</div>
						<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 30, color: C.dim}}>werden frei</div>
					</div>
					<div style={{opacity: kTxt(dur * 0.35), textAlign: 'right'}}>
						<div style={{fontFamily: F.display, fontSize: 84, color: XC.cyan, lineHeight: 1}}>~700 M</div>
						<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 30, color: C.dim}}>gehen zurück</div>
					</div>
				</div>
			</div>
			<div style={{textAlign: 'center', opacity: kTxt(dur * 0.62), transform: `scale(${0.85 + 0.15 * easeOutBack(kTxt(dur * 0.62))})`}}>
				<div style={{display: 'inline-block', border: `3px solid ${C.gold}`, borderRadius: 22, padding: '18px 36px', background: 'rgba(5,7,11,0.9)', boxShadow: `0 0 50px ${C.gold}33`}}>
					<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, color: C.dim}}>NETTO</div>
					<div style={{fontFamily: F.display, fontSize: 110, color: C.gold, lineHeight: 1}}>~300 MIO / MONAT</div>
				</div>
			</div>
		</Area>
	);
};

/* 3 ---------------------------------------------------------------- scenario race on a 2026-2040 timeline */
export const Scenarios: React.FC<P> = ({f, dur}) => {
	const Y0 = 2026;
	const Y1 = 2040;
	const W = 968;
	const x = (y: number) => ((y - Y0) / (Y1 - Y0)) * W;
	// lanes shown in the order of the script: 200 m, 300 m, 500 m, 1 bn
	const order = [3, 2, 1, 0];
	const seg = (dur * 0.8) / 4;
	return (
		<Area>
			<Pop f={f} at={0}>
				<div style={{fontFamily: F.display, fontSize: 96, lineHeight: 1, color: C.text}}>JE NACH TEMPO</div>
				<Small style={{fontSize: 30, marginTop: 10}}>Netto-Freigabe pro Monat · Start: 30,8 Mrd XRP</Small>
			</Pop>
			<div style={{position: 'relative', marginTop: 50, height: 170}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 60, height: 4, background: 'rgba(255,255,255,0.18)'}} />
				{[2026, 2029, 2032, 2035, 2038, 2040].map((y) => (
					<div key={y} style={{position: 'absolute', left: x(y), top: 40, transform: 'translateX(-50%)', textAlign: 'center'}}>
						<div style={{width: 4, height: 44, background: 'rgba(255,255,255,0.3)', margin: '0 auto'}} />
						<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: C.dim, marginTop: 6}}>{y}</div>
					</div>
				))}
			</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 26}}>
				{order.map((si, li) => {
					const s = SCEN[si];
					const at = 20 + li * seg;
					const k = easeInOut(clamp01((f - at) / (seg * 0.7)));
					const end = START + s.months / 12;
					const kIn = clamp01((f - at + 6) / 10);
					const done = k > 0.99;
					return (
						<div key={si} style={{opacity: kIn, transform: `translateX(${(1 - easeOut(kIn)) * -60}px)`}}>
							<div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
								<div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
									<div style={{fontFamily: F.display, fontSize: 60, color: s.color, lineHeight: 1}}>{s.rate}</div>
									<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 28, color: C.dim}}>{s.sub}</div>
								</div>
								{s.now ? <Chip bg={XC.cyan} color={C.bg0} style={{fontSize: 22, opacity: done ? 1 : 0.3}}>★ AKTUELL</Chip> : null}
							</div>
							<div style={{position: 'relative', height: 74, marginTop: 10}}>
								<div style={{position: 'absolute', left: 0, right: 0, top: 22, height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.06)'}} />
								<div style={{position: 'absolute', left: x(START), top: s.now ? 16 : 22, height: s.now ? 42 : 30, width: (x(end) - x(START)) * k, borderRadius: 21, background: `linear-gradient(90deg, ${s.color}88, ${s.color})`, boxShadow: `0 0 ${s.now ? 40 : 20}px ${s.color}66`}} />
								{x(end) + 240 > W ? <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'right', fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text, opacity: done ? 1 : 0}}>{s.date}</div> : <div style={{position: 'absolute', left: x(START) + (x(end) - x(START)) * k + 14, top: 6, fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text, opacity: done ? 1 : 0, whiteSpace: 'nowrap'}}>{s.date}</div>}
							</div>
						</div>
					);
				})}
			</div>
			<Small style={{marginTop: 34, textAlign: 'center', fontSize: 22}}>Hochrechnung bei gleichbleibendem Tempo · keine Prognose</Small>
		</Area>
	);
};

/* 4 ---------------------------------------------------------------- release is not a sale */
export const NoSale: React.FC<P> = ({f, dur}) => {
	const kS = clamp01((f - dur * 0.65) / 9);
	const strike = easeInOut(range(f, dur * 0.45, dur * 0.55));
	return (
		<Area>
			<Pop f={f} at={0} from="scale">
				<div style={{textAlign: 'center', fontFamily: F.display, fontSize: 150, lineHeight: 1, color: C.text}}>
					FREIGABE <span style={{color: C.gold}}>≠</span><br />VERKAUF
				</div>
			</Pop>
			<div style={{marginTop: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0}}>
				{[
					{t: 'Escrow', c: XC.cyan},
					{t: 'Ripple-Treasury', c: C.gold},
				].map((b, i) => (
					<React.Fragment key={b.t}>
						{i > 0 ? <div style={{width: 6, height: 70 * clamp01((f - 20 - i * 14) / 10), background: C.gold, opacity: 0.6}} /> : null}
						<Pop f={f} at={14 + i * 14} from="scale">
							<div style={{width: 560, textAlign: 'center', padding: '24px 0', borderRadius: 20, border: `3px solid ${b.c}`, background: b.c + '14', fontFamily: F.sans, fontWeight: 900, fontSize: 46, color: C.text}}>{b.t}</div>
						</Pop>
					</React.Fragment>
				))}
				<div style={{display: 'flex', gap: 30, marginTop: 70}}>
					{['Institutionen', 'OTC-Geschäfte'].map((t, i) => (
						<Pop key={t} f={f} at={42 + i * 8}>
							<div style={{width: 380, textAlign: 'center', padding: '22px 0', borderRadius: 18, border: `3px solid ${C.green}`, background: C.green + '14', fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text}}>{t}</div>
						</Pop>
					))}
				</div>
				<div style={{position: 'relative', marginTop: 50, opacity: clamp01((f - dur * 0.4) / 10)}}>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 46, color: C.dim}}>Automatisch auf den Markt</div>
					<div style={{position: 'absolute', left: -10, right: -10, top: '52%', height: 8, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left', borderRadius: 4}} />
				</div>
				<div style={{marginTop: 40}}>
					<Stamp text="NICHT AUTOMATISCH" k={kS} color={C.red} size={64} rot={-4} />
				</div>
			</div>
		</Area>
	);
};

/* 5 ---------------------------------------------------------------- fixed supply, all on-chain */
export const Fixed: React.FC<P> = ({f, dur}) => {
	const n = Math.round(100 * easeOut(range(f, 6, 40)));
	const k2 = clamp01((f - dur * 0.5) / 10);
	return (
		<Area>
			<Pop f={f} at={0}>
				<div style={{textAlign: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 56, color: C.dim}}>Neue XRP entstehen</div>
				<div style={{textAlign: 'center', fontFamily: F.display, fontSize: 200, color: C.green, lineHeight: 1, textShadow: `0 0 60px ${C.green}55`}}>NIE.</div>
			</Pop>
			<div style={{marginTop: 50, textAlign: 'center', opacity: clamp01((f - 10) / 10)}}>
				<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: C.dim}}>MAXIMALE MENGE · FÜR IMMER</div>
				<div style={{fontFamily: F.display, fontSize: 240, lineHeight: 1, color: C.text}}>{n} MRD</div>
				<Small style={{fontSize: 28}}>und durch verbrannte Gebühren sinkt sie sogar leicht</Small>
			</div>
			<div style={{marginTop: 70, opacity: k2, transform: `translateY(${(1 - easeOut(k2)) * 30}px)`}}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 46, color: C.text, textAlign: 'center', marginBottom: 24}}>Jede Freigabe <span style={{color: XC.cyan}}>öffentlich on-chain</span></div>
				{['01.10.2026 · 1.000.000.000 XRP freigegeben', '01.11.2026 · 1.000.000.000 XRP freigegeben', '01.12.2026 · 1.000.000.000 XRP freigegeben'].map((t, i) => (
					<div key={t} style={{fontFamily: F.mono, fontWeight: 700, fontSize: 28, color: C.dim, padding: '14px 22px', marginTop: 10, borderRadius: 12, background: 'rgba(255,255,255,0.05)', borderLeft: `6px solid ${XC.cyan}`, opacity: clamp01((f - dur * 0.55 - i * 8) / 8)}}>
						{t} <span style={{color: C.green}}>✓</span>
					</div>
				))}
			</div>
		</Area>
	);
};

/* 6 ---------------------------------------------------------------- outro */
export const Outro: React.FC<P> = ({f}) => {
	const k1 = clamp01(f / 10);
	const k2 = clamp01((f - 60) / 12);
	const k3 = clamp01((f - 110) / 16);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', opacity: 0.35 * k1}}>
				<Vault f={f} size={460} open={easeInOut(range(f, 0, 60))} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center'}}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 52, color: C.dim, opacity: k1}}>Beim aktuellen Tempo: leer im</div>
				<div style={{fontFamily: F.display, fontSize: 270, lineHeight: 1, color: XC.cyan, opacity: k1, textShadow: `0 0 70px ${XC.cyan}66`}}>JULI 2035</div>
				<div style={{fontFamily: F.display, fontSize: 130, lineHeight: 1, color: C.gold, marginTop: 70, opacity: k2, transform: `scale(${0.85 + 0.15 * easeOutBack(k2, 2)})`}}>WO STEHT XRP DANN?</div>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 44, color: C.text, marginTop: 30, opacity: k2}}>Schreib es in die Kommentare ↓</div>
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, bottom: 100, textAlign: 'center', opacity: k3}}>
				<Small style={{fontSize: 24}}>Hochrechnung auf Basis von 30,8 Mrd XRP (Dez. 2026) und gleichbleibender Netto-Freigabe. Keine Prognose, keine Anlageberatung.</Small>
				<Small style={{fontSize: 20, marginTop: 8}}>Quellen: XRP Escrow Tracker / XRPScan · Ripple (Escrow 2017)</Small>
			</div>
		</div>
	);
};

export const SCENE_COMPONENTS: Record<string, React.FC<P>> = {
	hook: Hook,
	origin: Origin,
	monthly: Monthly,
	scenarios: Scenarios,
	nosale: NoSale,
	fixed: Fixed,
	outro: Outro,
};
