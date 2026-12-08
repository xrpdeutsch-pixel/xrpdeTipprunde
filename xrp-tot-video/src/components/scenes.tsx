import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, F, XC} from '../theme';
import {clamp01, easeInOut, easeOut, easeOutBack, lerp, range} from '../timeline';
import {Breaking, Card, Check, Chip, H2, Lock, Pop, Small, Stamp, Words} from './ui';

type P = {f: number; dur: number};
const Area: React.FC<{children: React.ReactNode; top?: number}> = ({children}) => (
	<div style={{position: 'absolute', left: 56, right: 56, top: 290, bottom: 170, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
		<div>{children}</div>
	</div>
);
const de = (n: number, d = 0) => n.toLocaleString('de-DE', {minimumFractionDigits: d, maximumFractionDigits: d});

const Point: React.FC<{f: number; n?: string; label: string; color?: string}> = ({f, n, label, color = XC.cyan}) => {
	const k = clamp01(f / 12);
	return (
		<div style={{display: 'flex', justifyContent: 'center', marginBottom: 30, opacity: k, transform: `translateY(${(1 - easeOut(k)) * -20}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 14, border: `2px solid ${color}88`, borderRadius: 40, padding: '8px 26px 8px 10px', background: color + '14'}}>
				<div style={{width: 20, height: 20, borderRadius: 10, background: color, marginLeft: 12, boxShadow: `0 0 16px ${color}`}} />
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 32, color, letterSpacing: 2}}>{label}</div>
			</div>
		</div>
	);
};

/* 0 ---------------------------------------------------------------- intro */
export const Intro: React.FC<P> = ({f}) => {
	const k1 = 0.94 + 0.06 * easeOut(clamp01(f / 20));
	const kt = clamp01((f - 26) / 8);
	return (
		<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
			<div style={{textAlign: 'center', transform: `scale(${k1})`, opacity: clamp01(f / 8)}}>
				<div style={{fontFamily: F.display, fontSize: 300, lineHeight: 0.95, color: XC.cyan, textShadow: `0 0 50px ${XC.cyan}55`}}>XRP</div>
				<div style={{fontFamily: F.display, fontSize: 250, lineHeight: 0.95, color: C.text}}>
					IST <span style={{color: C.red, opacity: kt, textShadow: `0 0 40px ${C.red}55`}}>TOT?</span>
				</div>
				<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 46, color: C.dim, marginTop: 34, opacity: clamp01((f - 44) / 10), padding: '0 60px', lineHeight: 1.25}}>Die älteste Bank der USA <span style={{color: C.gold}}>sieht das anders.</span></div>
			</div>
		</div>
	);
};

/* 1 ---------------------------------------------------------------- panic */
const FEARS = ['Knacken Quantencomputer Krypto?', 'Ist XRP am Ende?', 'Alles verkaufen?', 'Sind meine Coins sicher?'];
export const Panic: React.FC<P> = ({f, dur}) => {
	const meter = easeInOut(range(f, 40, 90));
	return (
		<Area>
			<Pop f={f} at={0}>
				<Breaking label="BREAKING" right="DEZ 2026" />
			</Pop>
			<Card style={{marginTop: 18}}>
				<Words f={f} at={6} text="Quantencomputer: Panik am Kryptomarkt." style={{fontFamily: F.sans, fontWeight: 900, fontSize: 56, lineHeight: 1.12, color: C.text}} hi={/Panik/} hiColor={C.red} />
			</Card>
			<div style={{position: 'relative', height: 560, marginTop: 30}}>
				{FEARS.map((t, i) => {
					const at = 12 + i * 10;
					const k = clamp01((f - at) / 10);
					const x = [30, 290, 60, 330][i];
					const y = [20, 170, 330, 470][i];
					const jit = Math.sin(f * 0.9 + i * 2) * 2 * k;
					return (
						<div key={i} style={{position: 'absolute', left: x, top: y + jit, opacity: k, transform: `scale(${0.7 + 0.3 * easeOutBack(k)}) rotate(${[-3, 2, -2, 3][i]}deg)`}}>
							<div style={{background: 'rgba(255,59,74,0.14)', border: `2px solid ${C.red}88`, color: C.text, fontFamily: F.sans, fontWeight: 800, fontSize: 38, padding: '18px 28px', borderRadius: '28px 28px 28px 6px', whiteSpace: 'nowrap'}}>
								{t}
							</div>
						</div>
					);
				})}
			</div>
			<div style={{marginTop: 10, opacity: clamp01((f - 36) / 10)}}>
				<div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontWeight: 800, fontSize: 28, color: C.dim}}>
					<span>STIMMUNG</span>
					<span style={{color: C.red}}>PANIK</span>
				</div>
				<div style={{height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.08)', marginTop: 10, overflow: 'hidden'}}>
					<div style={{height: '100%', width: `${meter * 100}%`, background: `linear-gradient(90deg, ${C.gold}, ${C.red})`, boxShadow: `0 0 30px ${C.red}`}} />
				</div>
			</div>
			<div style={{marginTop: 50, textAlign: 'center', opacity: clamp01((f - dur * 0.55) / 12)}}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 56, color: C.text}}>
					Doch im Hintergrund<br />
					<span style={{color: XC.cyan}}>passiert etwas Großes.</span>
				</div>
			</div>
		</Area>
	);
};

/* 4 ---------------------------------------------------------------- GSR chart */
export const Chart: React.FC<P> = ({f, dur}) => {
	const n = Math.round(18 * easeOut(range(f, 8, 40)));
	const zoom = easeInOut(range(f, dur * 0.42, dur * 0.62));
	const hl = clamp01((f - dur * 0.6) / 12);
	const stamp = clamp01((f - dur * 0.72) / 9);
	const IW = 968;
	const IH = (IW * 818) / 1206;
	const sc = lerp(1, 1.55, zoom);
	// focus point: XRP Ledger row (image coords 0..1)
	const fx = lerp(0.5, 0.33, zoom);
	const fy = lerp(0.5, 0.898, zoom);
	const boxH = 560;
	const tx = Math.max(IW - IW * sc, Math.min(0, IW / 2 - fx * IW * sc));
	const ty = Math.max(boxH - IH * sc, Math.min(0, boxH / 2 - fy * IH * sc));
	return (
		<Area>
			<Point f={f} label="QUANTEN-SICHERHEIT" />
			<div style={{display: 'flex', alignItems: 'baseline', gap: 22, justifyContent: 'center'}}>
				<div style={{fontFamily: F.display, fontSize: 150, color: XC.cyan, lineHeight: 1, textShadow: `0 0 40px ${XC.cyan}55`}}>{n}</div>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 52, color: C.text, lineHeight: 1.05}}>
					Netzwerke.<br />
					<span style={{color: C.gold}}>5 Tage.</span>
				</div>
			</div>
			<Small style={{textAlign: 'center', marginTop: 10, opacity: clamp01((f - 20) / 10)}}>setzen oder verschieben ihre Post-Quanten-Termine · 2.–7. Dez 2026</Small>
			<Pop f={f} at={10} from="scale">
				<div style={{position: 'relative', marginTop: 34, height: boxH, borderRadius: 22, overflow: 'hidden', border: '2px solid rgba(255,255,255,0.12)', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', background: '#fff'}}>
					<div style={{position: 'absolute', left: 0, top: 0, width: IW, height: IH, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transformOrigin: '0 0'}}>
						<Img src={staticFile('img/gsr-chart.jpg')} style={{width: IW, height: IH, display: 'block'}} />
						{hl > 0 ? (
							<div style={{position: 'absolute', left: IW * 0.012, top: IH * 0.877, width: IW * 0.79, height: IH * 0.044, border: `3px solid ${C.green}`, borderRadius: 6, boxShadow: `0 0 ${20 * hl}px ${C.green}, inset 0 0 12px ${C.green}66`, opacity: hl}} />
						) : null}
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: 'linear-gradient(transparent, rgba(5,7,11,0.0))'}} />
				</div>
			</Pop>
			<div style={{display: 'flex', justifyContent: 'center', marginTop: 34, alignItems: 'center', gap: 24, opacity: clamp01(stamp * 2)}}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text}}>XRP Ledger:</div>
				<Stamp text="2028 → 2027" k={stamp} color={C.green} size={76} rot={-4} />
			</div>
			<Small style={{textAlign: 'center', marginTop: 22, fontSize: 22}}>Quelle: GSR Research · Ziel laut Ripple-CEO, vorher 2028</Small>
		</Area>
	);
};

/* 5 ---------------------------------------------------------------- XRPL status */
const ROWS: [string, string, string][] = [
	['Schlüssel wechseln, Adresse bleibt', 'HEUTE', C.green],
	['Quantensichere Signaturen (ML-DSA)', 'TESTNETZ', XC.cyan],
	['Quantensicherer XRP Ledger', 'ZIEL 2027', C.gold],
];
export const Status: React.FC<P> = ({f, dur}) => (
	<Area top={380}>
		<Pop f={f} at={0}>
			<H2 style={{textAlign: 'center'}}>
				Wo steht der <span style={{color: XC.cyan}}>XRP Ledger</span>?
			</H2>
		</Pop>
		<div style={{marginTop: 60, display: 'flex', flexDirection: 'column', gap: 28}}>
			{ROWS.map(([t, tag, col], i) => {
				const at = 10 + i * dur * 0.22;
				return (
					<Pop key={i} f={f} at={at} from="left">
						<Card style={{display: 'flex', alignItems: 'center', gap: 24, padding: '28px 28px'}} glow={col}>
							<Check k={clamp01((f - at - 6) / 14)} color={col} size={72} />
							<div style={{flex: 1, fontFamily: F.sans, fontWeight: 800, fontSize: 36, color: C.text, lineHeight: 1.2}}>{t}</div>
							<Chip bg={col + '22'} color={col} style={{fontSize: 24}}>{tag}</Chip>
						</Card>
					</Pop>
				);
			})}
		</div>
		<Pop f={f} at={10 + 2 * dur * 0.22 + 20}>
			<Small style={{textAlign: 'center', marginTop: 40}}>Mainnet-Termin: noch nicht bestätigt</Small>
		</Pop>
	</Area>
);

/* 6 ---------------------------------------------------------------- Ripple empire */
const DEALS: {y: string; name: string; what: string; price: number | null}[] = [
	{y: '2023', name: 'Metaco', what: 'Verwahrung', price: 0.25},
	{y: '2025', name: 'Hidden Road', what: 'Prime Brokerage', price: 1.25},
	{y: '2025', name: 'Rail', what: 'Zahlungen', price: 0.2},
	{y: '2025', name: 'GTreasury', what: 'Treasury', price: 1.0},
];
export const Empire: React.FC<P> = ({f, dur}) => {
	const step = 34;
	let sum = 0;
	DEALS.forEach((d, i) => {
		const k = easeOut(clamp01((f - 14 - i * step - 6) / 14));
		sum += (d.price ?? 0) * k;
	});
	return (
		<Area top={320}>
			<Point f={f} label="RIPPLE BAUT" color={C.green} />
			<Pop f={f} at={0}>
				<H2 style={{textAlign: 'center'}}>
					Ripple baut die<br />
					<span style={{color: XC.cyan}}>Finanz-Infrastruktur</span>
				</H2>
			</Pop>
			<div style={{marginTop: 40, display: 'flex', flexDirection: 'column', gap: 12}}>
				{DEALS.map((d, i) => {
					const at = 14 + i * step;
					return (
						<Pop key={i} f={f} at={at} from={i % 2 ? 'right' : 'left'}>
							<div style={{display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.1)', borderLeft: `8px solid ${XC.cyan}`, borderRadius: 16, padding: '14px 24px'}}>
								<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, color: C.dim, width: 84}}>{d.y}</div>
								<div style={{flex: 1}}>
									<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text}}>{d.name}</div>
									<div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 26, color: C.dim}}>{d.what}</div>
								</div>
								<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 32, color: d.price ? C.green : C.dim}}>{d.price ? (d.price >= 1 ? de(d.price, 2) + ' Mrd $' : de(d.price * 1000) + ' Mio $') : 'k. A.'}</div>
							</div>
						</Pop>
					);
				})}
			</div>
			<Pop f={f} at={14 + DEALS.length * step}>
				<div style={{textAlign: 'center', marginTop: 24}}>
					<div style={{fontFamily: F.display, fontSize: 100, color: C.green, lineHeight: 1, textShadow: `0 0 40px ${C.green}44`}}>≈ {de(sum, 1)} Mrd $</div>
					<Small style={{marginTop: 8}}>Summe der öffentlich bekannten Kaufpreise</Small>
				</div>
			</Pop>
			<Pop f={f} at={dur - 110}>
				<Card style={{marginTop: 30, display: 'flex', alignItems: 'center', gap: 22}} glow={XC.cyan}>
					<Chip bg={XC.cyan + '22'} color={XC.cyan} style={{fontSize: 34}}>RLUSD</Chip>
					<div style={{flex: 1, fontFamily: F.sans, fontWeight: 800, fontSize: 32, color: C.text}}>Ripples eigener Stablecoin</div>
					<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 34, color: C.green}}>≈ 2,8 Mrd $</div>
				</Card>
				<Small style={{textAlign: 'center', marginTop: 8, fontSize: 22}}>Marktkapitalisierung, Stand 2.12.2026</Small>
			</Pop>
		</Area>
	);
};

/* 7 ---------------------------------------------------------------- BNY */
export const Bny: React.FC<P> = ({f, dur}) => {
	const link = easeInOut(range(f, 26, 56));
	return (
		<Area>
			<Point f={f} label="NEWS" color={C.gold} />
			<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 50}}>
				<Pop f={f} at={6} from="left">
					<div style={{width: 380, height: 260, borderRadius: 24, background: 'linear-gradient(160deg,#1d2a3e,#0f1622)', border: '2px solid rgba(255,255,255,0.14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
						<div style={{fontFamily: F.display, fontSize: 120, color: C.text, lineHeight: 1}}>BNY</div>
						<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 24, color: C.dim, marginTop: 10}}>gegr. 1784</div>
					</div>
				</Pop>
				<svg width={180} height={60}>
					<line x1={10} x2={10 + 160 * link} y1={30} y2={30} stroke={XC.cyan} strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-f * 2} />
					{link > 0.95 ? <circle cx={170} cy={30} r={10} fill={XC.cyan} /> : null}
				</svg>
				<Pop f={f} at={30} from="right">
					<div style={{width: 380, height: 260, borderRadius: 24, background: `linear-gradient(160deg, ${XC.cyanDeep}55, #0f1622)`, border: `2px solid ${XC.cyan}88`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 50px ${XC.cyan}33`}}>
						<div style={{fontFamily: F.display, fontSize: 96, color: XC.cyan, lineHeight: 1}}>XRPL</div>
						<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 24, color: C.dim, marginTop: 10}}>XRP Ledger</div>
					</div>
				</Pop>
			</div>
			<Pop f={f} at={20}>
				<div style={{textAlign: 'center', marginTop: 30}}>
					<Chip bg={C.gold + '22'} color={C.gold}>ÄLTESTE BANK DER USA</Chip>
				</div>
			</Pop>
			<Pop f={f} at={44} from="scale">
				<div style={{marginTop: 36, borderRadius: 22, overflow: 'hidden', border: `2px solid ${XC.cyan}66`, boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 40px ${XC.cyan}22`}}>
					<Img src={staticFile('img/tweet-bny.jpg')} style={{width: '100%', display: 'block'}} />
				</div>
			</Pop>
			<Small style={{marginTop: 18, textAlign: 'center', opacity: clamp01((f - 60) / 10)}}>Goldman Sachs Financial Services Conference · Status: in Arbeit</Small>
		</Area>
	);
};

/* 8 ---------------------------------------------------------------- 16 trillion */
export const Volume: React.FC<P> = ({f, dur}) => {
	const v = 16 * easeOut(range(f, 10, 50));
	const k2 = clamp01((f - dur * 0.42) / 12);
	return (
		<Area top={420}>
			<Small style={{textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 30}}>2025 VON RIPPLE ERMÖGLICHT</Small>
			<div style={{textAlign: 'center', fontFamily: F.display, fontSize: 250, lineHeight: 1, color: C.green, marginTop: 10, textShadow: `0 0 60px ${C.green}44`}}>{de(v)}</div>
			<div style={{textAlign: 'center', fontFamily: F.display, fontSize: 96, color: C.text, lineHeight: 1}}>BILLIONEN $</div>
			<Small style={{textAlign: 'center', marginTop: 16}}>Transaktionen über Ripples Netzwerk (nicht XRP-Volumen) · laut Ripple-CFO</Small>
			<div style={{opacity: k2, transform: `translateY(${(1 - easeOut(k2)) * 40}px)`, marginTop: 70}}>
				<Card style={{textAlign: 'center'}} glow={XC.cyan}>
					<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: C.dim}}>Die meisten davon:</div>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: C.red, marginTop: 6}}>noch ohne Blockchain</div>
				</Card>
				<div style={{textAlign: 'center', marginTop: 40, opacity: clamp01((f - (dur - 80)) / 10)}}>
					<Stamp text="ZIEL: ON-CHAIN" k={clamp01((f - (dur - 80)) / 9)} color={C.green} size={84} rot={-4} />
				</div>
			</div>
		</Area>
	);
};

/* budget ---------------------------------------------------------------- */
export const Budget: React.FC<P> = ({f, dur}) => {
	const g = easeInOut(range(f, dur * 0.35, dur * 0.7));
	const pct = Math.round(30 + 40 * g);
	return (
		<Area>
			<Point f={f} label="DAS PROBLEM DER BANKEN" color={C.red} />
			<Pop f={f} at={10}>
				<div style={{borderRadius: 22, overflow: 'hidden', border: '2px solid rgba(255,255,255,0.14)', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', height: 520}}>
					<Img src={staticFile('img/tweet-zerohash-crop.jpg')} style={{width: '100%', display: 'block'}} />
				</div>
			</Pop>
			<div style={{marginTop: 40, opacity: clamp01((f - dur * 0.3) / 10)}}>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
					<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 32, color: C.text}}>Tech-Budget für Reparatur & Wartung</div>
					<div style={{fontFamily: F.display, fontSize: 90, color: g > 0.5 ? C.red : C.gold, lineHeight: 1}}>{pct}%</div>
				</div>
				<div style={{height: 34, borderRadius: 17, background: 'rgba(255,255,255,0.08)', marginTop: 12, overflow: 'hidden', position: 'relative'}}>
					<div style={{height: '100%', width: `${pct}%`, background: `linear-gradient(90deg, ${C.gold}, ${C.red})`, boxShadow: `0 0 30px ${C.red}88`}} />
					<div style={{position: 'absolute', left: '30%', top: 0, bottom: 0, width: 3, background: '#fff', opacity: 0.6}} />
				</div>
				<div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontWeight: 700, fontSize: 24, color: C.dim, marginTop: 10}}>
					<span>heute ~30 %</span>
					<span>bald bis zu 70 %?</span>
				</div>
				<Small style={{marginTop: 14, fontSize: 22, textAlign: 'center'}}>Prognose des Zero-Hash-CEO · via Eleanor Terrett / X</Small>
			</div>
			<div style={{textAlign: 'center', marginTop: 34}}>
				<Stamp text="CHANCE FÜR INFRASTRUKTUR" k={clamp01((f - (dur - 75)) / 9)} color={C.green} size={60} rot={-3} />
			</div>
		</Area>
	);
};

/* clock 24/7 ---------------------------------------------------------------- */
const DAYS = ['MO', 'DI', 'MI', 'DO', 'FR', 'SA', 'SO'];
const Week: React.FC<{f: number; at: number; color: string; filled: (d: number) => number; label: string; sub: string}> = ({f, at, color, filled, label, sub}) => {
	const k = easeInOut(clamp01((f - at) / 40));
	return (
		<Pop f={f} at={at}>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12}}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, color}}>{label}</div>
				<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, color: C.dim}}>{sub}</div>
			</div>
			<div style={{display: 'flex', gap: 10, height: 170}}>
				{DAYS.map((d, i) => {
					const fill = filled(i);
					return (
						<div key={d} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
							<div style={{flex: 1, width: '100%', borderRadius: 10, background: fill ? 'rgba(255,255,255,0.06)' : C.red + '22', border: fill ? 'none' : `2px dashed ${C.red}88`, position: 'relative', overflow: 'hidden'}}>
								<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${fill * 100 * k}%`, background: color, boxShadow: `0 0 20px ${color}66`}} />
							</div>
							<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: fill ? C.dim : C.red}}>{d}</div>
						</div>
					);
				})}
			</div>
		</Pop>
	);
};
export const Clock: React.FC<P> = ({f, dur}) => (
	<Area>
		<Pop f={f} at={0}>
			<H2 style={{textAlign: 'center', marginBottom: 30}}>
				23/5 <span style={{color: C.dim}}>vs.</span> <span style={{color: XC.cyan}}>24/7</span>
			</H2>
		</Pop>
		<Pop f={f} at={6}>
			<Card style={{marginBottom: 40, padding: '22px 28px'}} glow={C.red}>
				<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 32, color: C.text, lineHeight: 1.25}}>
					Wochenende = Geld steht still → Banken müssen <span style={{color: C.red}}>zusätzliche Sicherheiten</span> hinterlegen
				</div>
				<Small style={{marginTop: 8, fontSize: 22}}>Carolyn Weinberg, BNY · via Eleanor Terrett / X</Small>
			</Card>
		</Pop>
		<Week f={f} at={dur * 0.3} color={C.gold} filled={(d) => (d < 5 ? 23 / 24 : 0)} label="Wall Street" sub="23/5 · seit 6. Dez 2026" />
		<div style={{height: 34}} />
		<Week f={f} at={dur * 0.6} color={XC.cyan} filled={() => 1} label="XRP Ledger" sub="24/7 · seit 2012" />
	</Area>
);

/* bridge ---------------------------------------------------------------- */
export const Bridge: React.FC<P> = ({f, dur}) => {
	const j = easeInOut(range(f, 20, dur * 0.6));
	const k2 = clamp01((f - dur * 0.55) / 10);
	return (
		<Area>
			<Pop f={f} at={0}>
				<div style={{textAlign: 'center', fontFamily: F.display, fontSize: 110, lineHeight: 1, color: C.dim}}>
					NICHT <span style={{textDecoration: 'line-through', textDecorationColor: C.red}}>ERSETZEN.</span>
				</div>
			</Pop>
			<div style={{position: 'relative', height: 300, marginTop: 70}}>
				<div style={{position: 'absolute', top: 40, left: lerp(0, 104, j), width: 380, height: 220, borderRadius: 24, background: 'linear-gradient(160deg,#1d2a3e,#0f1622)', border: '2px solid rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 80, color: C.text}}>BANKEN</div>
				<div style={{position: 'absolute', top: 40, right: lerp(0, 104, j), width: 380, height: 220, borderRadius: 24, background: `linear-gradient(160deg, ${XC.cyanDeep}55, #0f1622)`, border: `2px solid ${XC.cyan}88`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 80, color: XC.cyan}}>XRPL</div>
				{j > 0.98 ? <div style={{position: 'absolute', left: '50%', top: 150, width: 56, height: 56, marginLeft: -28, marginTop: -28, borderRadius: 28, background: C.green, boxShadow: `0 0 60px ${C.green}`, opacity: k2 * 0.9}} /> : null}
			</div>
			<div style={{textAlign: 'center', marginTop: 60, opacity: k2, transform: `scale(${0.85 + 0.15 * easeOutBack(k2)})`}}>
				<div style={{fontFamily: F.display, fontSize: 150, color: C.green, lineHeight: 1, textShadow: `0 0 50px ${C.green}55`}}>VERBINDEN.</div>
			</div>
		</Area>
	);
};

/* xrp use ---------------------------------------------------------------- */
const Flame: React.FC<{size: number; t: number}> = ({size, t}) => (
	<svg width={size} height={size} viewBox="0 0 60 60">
		<path d={`M30,4 C${34 + Math.sin(t / 3) * 2},18 46,22 46,38 C46,50 38,56 30,56 C22,56 14,50 14,38 C14,28 22,24 24,14 C28,20 30,24 32,26 C${32 + Math.sin(t / 4)},18 30,10 30,4 Z`} fill={C.btc} />
		<path d="M30,30 C34,36 38,40 38,46 C38,52 34,54 30,54 C26,54 22,52 22,46 C22,40 27,38 30,30 Z" fill={C.gold} />
	</svg>
);
export const XrpUse: React.FC<P> = ({f, dur}) => {
	const k3 = clamp01((f - dur * 0.62) / 10);
	return (
		<Area>
			<Pop f={f} at={0}>
				<H2 style={{textAlign: 'center', fontSize: 80}}>
					Und was hat <span style={{color: XC.cyan}}>XRP</span> davon?
				</H2>
			</Pop>
			<div style={{marginTop: 60, display: 'flex', flexDirection: 'column', gap: 26}}>
				<Pop f={f} at={dur * 0.2} from="left">
					<Card style={{display: 'flex', alignItems: 'center', gap: 26}} glow={C.btc}>
						<Flame size={90} t={f} />
						<div>
							<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text}}>Jede Transaktion</div>
							<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 32, color: C.dim}}>verbrennt XRP als Gebühr</div>
						</div>
					</Card>
				</Pop>
				<Pop f={f} at={dur * 0.4} from="right">
					<Card style={{display: 'flex', alignItems: 'center', gap: 26}} glow={XC.cyan}>
						<div style={{width: 90, display: 'flex', justifyContent: 'center'}}>
							<Lock size={80} color={XC.cyan} />
						</div>
						<div>
							<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text}}>Jedes Konto</div>
							<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 32, color: C.dim}}>braucht eine XRP-Reserve</div>
						</div>
					</Card>
				</Pop>
			</div>
			<div style={{textAlign: 'center', marginTop: 60, opacity: k3, transform: `scale(${0.85 + 0.15 * easeOutBack(k3)})`}}>
				<div style={{fontFamily: F.display, fontSize: 110, color: C.green, lineHeight: 1.05, textShadow: `0 0 50px ${C.green}55`}}>
					MEHR NUTZUNG<br />= MEHR BEDARF
				</div>
			</div>
		</Area>
	);
};

/* 11 ---------------------------------------------------------------- outro */
export const Outro: React.FC<P> = ({f}) => {
	const kn = clamp01((f - 16) / 8);
	const k2 = clamp01((f - 52) / 14);
	const k3 = clamp01((f - 120) / 16);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center'}}>
				<div style={{fontFamily: F.display, fontSize: 200, lineHeight: 0.95, color: C.text, opacity: clamp01(f / 10)}}>
					<span style={{color: XC.cyan}}>XRP</span>
					<br />
					IST <span style={{color: C.green, opacity: kn, display: 'inline-block', transform: `scale(${0.8 + 0.2 * easeOutBack(kn, 2)})`}}>NICHT</span> TOT.
				</div>
				<div style={{fontFamily: F.display, fontSize: 104, lineHeight: 1.05, color: C.gold, marginTop: 80, opacity: k2, transform: `scale(${0.9 + 0.1 * easeOutBack(k2)})`, textShadow: `0 0 60px ${C.gold}55`, padding: '0 40px'}}>
					HIER WIRD DIE INFRASTRUKTUR VON MORGEN GEBAUT.
				</div>
				<div style={{marginTop: 60, opacity: clamp01((f - 100) / 10)}}>
					<Chip bg="rgba(255,255,255,0.1)" style={{fontSize: 40, padding: '16px 34px', fontFamily: F.sans, fontWeight: 900}}>Was meint ihr? ↓</Chip>
				</div>
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, bottom: 110, textAlign: 'center', opacity: k3}}>
				<Small style={{fontSize: 26}}>Meinung, keine Anlageberatung. Keine Kursprognose.</Small>
				<Small style={{fontSize: 20, marginTop: 8}}>Quellen: GSR Research · The Block · Eleanor Terrett/X (Goldman Sachs Fin. Services Conf.) · Nasdaq · RLUSD-Daten laut Branchenberichten · Unternehmensangaben</Small>
			</div>
		</div>
	);
};

export const SCENE_COMPONENTS: Record<string, React.FC<P>> = {
	intro: Intro, chart: Chart, xrpUse: XrpUse, status: Status, budget: Budget, bny: Bny,
	clock: Clock, empire: Empire, volume: Volume, bridge: Bridge, outro: Outro,
};
