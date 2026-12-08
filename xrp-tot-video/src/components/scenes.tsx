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

/* 0 ---------------------------------------------------------------- intro */
export const Intro: React.FC<P> = ({f, dur}) => {
	const k1 = 0.94 + 0.06 * easeOut(clamp01(f / 20));
	return (
		<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
			<div style={{textAlign: 'center', transform: `scale(${k1})`, opacity: clamp01(f / 8)}}>
				<div style={{fontFamily: F.display, fontSize: 230, lineHeight: 0.95, color: C.text}}>
					IST <span style={{color: XC.cyan, textShadow: `0 0 50px ${XC.cyan}55`}}>XRP</span>
				</div>
				<div style={{fontFamily: F.display, fontSize: 260, lineHeight: 0.95, color: C.red, textShadow: `0 0 40px ${C.red}55`}}>TOT?</div>
				<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: C.dim, marginTop: 34, opacity: clamp01((f - 18) / 12)}}>Quanten-Panik am Kryptomarkt</div>
			</div>
		</div>
	);
};

/* 1 ---------------------------------------------------------------- panic */
const FEARS = ['Knacken Quantencomputer Krypto?', 'Ist XRP am Ende?', 'Alles verkaufen?', 'Sind meine Coins sicher?'];
export const Panic: React.FC<P> = ({f, dur}) => {
	const meter = easeInOut(range(f, dur * 0.45, dur * 0.9));
	return (
		<Area>
			<Pop f={f} at={0}>
				<Breaking label="BREAKING" right="2. DEZ 2026" />
			</Pop>
			<Card style={{marginTop: 18}}>
				<Words f={f} at={6} text="NSA: Der Umstieg auf quantensichere Verschlüsselung soll schneller gehen." style={{fontFamily: F.sans, fontWeight: 900, fontSize: 56, lineHeight: 1.12, color: C.text}} hi={/quantensichere|schneller/} hiColor={XC.cyan} />
			</Card>
			<div style={{position: 'relative', height: 640, marginTop: 40}}>
				{FEARS.map((t, i) => {
					const at = dur * 0.32 + i * 14;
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
			<div style={{marginTop: 10, opacity: clamp01((f - dur * 0.45) / 10)}}>
				<div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontWeight: 800, fontSize: 28, color: C.dim}}>
					<span>STIMMUNG</span>
					<span style={{color: C.red}}>PANIK</span>
				</div>
				<div style={{height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.08)', marginTop: 10, overflow: 'hidden'}}>
					<div style={{height: '100%', width: `${meter * 100}%`, background: `linear-gradient(90deg, ${C.gold}, ${C.red})`, boxShadow: `0 0 30px ${C.red}`}} />
				</div>
			</div>
		</Area>
	);
};

/* 2 ---------------------------------------------------------------- not only crypto */
const TILES = ['Banken', 'Kreditkarten', 'Online-Banking', 'E-Mail & Chats', 'Staaten & Behörden', 'Krypto'];
export const NotOnly: React.FC<P> = ({f, dur}) => {
	const s1 = clamp01((f - 18) / 9);
	const t0 = dur * 0.3;
	return (
		<Area>
			<div style={{textAlign: 'center'}}>
				<Small style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, opacity: s1}}>LAUT NSA</Small>
				<div style={{marginTop: 14}}>
					<Stamp text="KEINE AKUTE BEDROHUNG" k={s1} color={C.green} size={70} rot={-3} />
				</div>
			</div>
			<Pop f={f} at={t0 - 10}>
				<H2 style={{marginTop: 70, textAlign: 'center'}}>
					Betroffen ist <span style={{color: XC.cyan}}>nicht nur Krypto</span>
				</H2>
			</Pop>
			<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, marginTop: 44}}>
				{TILES.map((t, i) => {
					const at = t0 + i * 7;
					const k = clamp01((f - at) / 12);
					const crypto = t === 'Krypto';
					const pulse = 0.6 + 0.4 * Math.sin(f / 6 + i);
					return (
						<div key={t} style={{opacity: k, transform: `scale(${0.8 + 0.2 * easeOutBack(k)})`, background: 'rgba(255,255,255,0.05)', border: `2px solid ${crypto ? XC.cyan + '88' : 'rgba(255,255,255,0.1)'}`, borderRadius: 20, padding: '24px 22px', display: 'flex', alignItems: 'center', gap: 18}}>
							<div style={{opacity: pulse}}>
								<Lock size={54} color={crypto ? XC.cyan : C.gold} />
							</div>
							<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 36, color: C.text}}>{t}</div>
						</div>
					);
				})}
			</div>
			<Pop f={f} at={t0 + 52}>
				<Card style={{marginTop: 34, textAlign: 'center', padding: '24px 28px'}}>
					<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, color: C.text, lineHeight: 1.25}}>
						Alle nutzen heutige <span style={{color: C.gold}}>Public-Key-Verschlüsselung</span>
					</div>
					<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 28, color: C.dim, marginTop: 8}}>RSA · elliptische Kurven</div>
				</Card>
			</Pop>
		</Area>
	);
};

/* 3 ---------------------------------------------------------------- old vs new */
const Col: React.FC<{f: number; at: number; title: string; color: string; items: string[]; from: 'left' | 'right'}> = ({f, at, title, color, items, from}) => (
	<Pop f={f} at={at} from={from} style={{flex: 1}}>
		<div style={{background: color + '14', border: `2px solid ${color}66`, borderRadius: 22, padding: '26px 24px', height: 560}}>
			<div style={{fontFamily: F.display, fontSize: 52, color, lineHeight: 1.05}}>{title}</div>
			{items.map((t, i) => {
				const k = clamp01((f - at - 14 - i * 10) / 10);
				return (
					<div key={i} style={{marginTop: 28, opacity: k, transform: `translateY(${(1 - k) * 20}px)`, fontFamily: F.sans, fontWeight: 800, fontSize: 34, color: C.text, lineHeight: 1.2, display: 'flex', gap: 12}}>
						<span style={{color}}>{from === 'left' ? '✕' : '✓'}</span>
						<span>{t}</span>
					</div>
				);
			})}
		</div>
	</Pop>
);
export const OldNew: React.FC<P> = ({f, dur}) => {
	const qAt = dur * 0.55;
	const ring = easeInOut(range(f, qAt + 8, qAt + 50));
	const R = 70;
	const circ = 2 * Math.PI * R;
	return (
		<Area>
			<Pop f={f} at={0}>
				<H2 style={{textAlign: 'center'}}>Alt gegen Neu</H2>
			</Pop>
			<div style={{display: 'flex', gap: 22, marginTop: 40}}>
				<Col f={f} at={6} title="ALTES FINANZSYSTEM" color={C.red} from="left" items={['Tausende Einzelsysteme', 'Teils jahrzehntealte IT', 'Updates dauern Jahre']} />
				<Col f={f} at={30} title="BLOCKCHAIN" color={C.green} from="right" items={['Ein gemeinsames Netzwerk', 'Offener, prüfbarer Code', 'Ein Upgrade für alle']} />
			</div>
			<Pop f={f} at={qAt}>
				<Card style={{marginTop: 34, display: 'flex', alignItems: 'center', gap: 28}} glow={C.gold}>
					<svg width={180} height={180} viewBox="0 0 180 180" style={{flexShrink: 0}}>
						<circle cx={90} cy={90} r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={18} />
						<circle cx={90} cy={90} r={R} fill="none" stroke={C.gold} strokeWidth={18} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - 0.7 * ring)} transform="rotate(-90 90 90)" />
						<text x={90} y={104} textAnchor="middle" fontFamily={F.display} fontSize={50} fill={C.text}>{Math.round(70 * ring)}%</text>
					</svg>
					<div>
						<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 32, color: C.text, lineHeight: 1.25}}>
							des Tech-Budgets könnten Banken künftig für <span style={{color: C.gold}}>Wartung & Absicherung alter Systeme</span> aufwenden
						</div>
						<Small style={{marginTop: 10, fontSize: 24}}>Erwartung des CEO von Zero Hash · „bis zu“</Small>
					</div>
				</Card>
			</Pop>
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
	const boxH = 640;
	const tx = Math.max(IW - IW * sc, Math.min(0, IW / 2 - fx * IW * sc));
	const ty = Math.max(boxH - IH * sc, Math.min(0, boxH / 2 - fy * IH * sc));
	return (
		<Area>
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
	{y: '2024', name: 'Standard Custody', what: 'Verwahrung & Lizenz', price: null},
	{y: '2025', name: 'Hidden Road', what: 'Prime Brokerage', price: 1.25},
	{y: '2025', name: 'Rail', what: 'Zahlungen', price: 0.2},
	{y: '2025', name: 'GTreasury', what: 'Treasury', price: 1.0},
];
export const Empire: React.FC<P> = ({f, dur}) => {
	const step = (dur * 0.62) / DEALS.length;
	let sum = 0;
	DEALS.forEach((d, i) => {
		const k = easeOut(clamp01((f - 14 - i * step - 6) / 14));
		sum += (d.price ?? 0) * k;
	});
	return (
		<Area top={320}>
			<Pop f={f} at={0}>
				<H2 style={{textAlign: 'center'}}>
					Ripple kauft die<br />
					<span style={{color: XC.cyan}}>Finanz-Infrastruktur</span>
				</H2>
			</Pop>
			<div style={{marginTop: 40, display: 'flex', flexDirection: 'column', gap: 16}}>
				{DEALS.map((d, i) => {
					const at = 14 + i * step;
					return (
						<Pop key={i} f={f} at={at} from={i % 2 ? 'right' : 'left'}>
							<div style={{display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.1)', borderLeft: `8px solid ${XC.cyan}`, borderRadius: 16, padding: '20px 24px'}}>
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
				<div style={{textAlign: 'center', marginTop: 34}}>
					<div style={{fontFamily: F.display, fontSize: 120, color: C.green, lineHeight: 1, textShadow: `0 0 40px ${C.green}44`}}>≈ {de(sum, 1)} Mrd $</div>
					<Small style={{marginTop: 8}}>Summe der öffentlich bekannten Kaufpreise</Small>
				</div>
			</Pop>
		</Area>
	);
};

/* 7 ---------------------------------------------------------------- BNY */
export const Bny: React.FC<P> = ({f, dur}) => {
	const link = easeInOut(range(f, 26, 56));
	return (
		<Area>
			<Pop f={f} at={0}>
				<Breaking label="NEWS" right="GOLDMAN SACHS FIN. SERVICES CONF." />
			</Pop>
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
			<Card style={{marginTop: 36}}>
				<Words f={f} at={40} speed={1.3} text="BNY arbeitet daran, den XRP Ledger für digitale Transferstellen-Dienste zu nutzen – unter anderem für Geldmarktfonds." style={{fontFamily: F.sans, fontWeight: 900, fontSize: 50, lineHeight: 1.14, color: C.text}} hi={/XRP|Ledger|Geldmarktfonds\.?/} hiColor={XC.cyan} />
			</Card>
			<Small style={{marginTop: 22, textAlign: 'center', opacity: clamp01((f - dur * 0.6) / 10)}}>Status: in Arbeit · laut Eleanor Terrett / X</Small>
		</Area>
	);
};

/* 8 ---------------------------------------------------------------- 16 trillion */
export const Volume: React.FC<P> = ({f, dur}) => {
	const v = 16 * easeOut(range(f, 10, 50));
	const k2 = clamp01((f - dur * 0.5) / 12);
	return (
		<Area top={420}>
			<Small style={{textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 30}}>2025 ÜBER RIPPLE ERMÖGLICHT</Small>
			<div style={{textAlign: 'center', fontFamily: F.display, fontSize: 250, lineHeight: 1, color: C.green, marginTop: 10, textShadow: `0 0 60px ${C.green}44`}}>{de(v)}</div>
			<div style={{textAlign: 'center', fontFamily: F.display, fontSize: 96, color: C.text, lineHeight: 1}}>BILLIONEN $</div>
			<Small style={{textAlign: 'center', marginTop: 16}}>Transaktionsvolumen · laut Ripple-CFO</Small>
			<div style={{opacity: k2, transform: `translateY(${(1 - easeOut(k2)) * 40}px)`, marginTop: 70}}>
				<Card style={{textAlign: 'center'}} glow={XC.cyan}>
					<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: C.dim}}>Der Großteil davon:</div>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: XC.cyan, marginTop: 6}}>noch nicht on-chain</div>
				</Card>
			</div>
		</Area>
	);
};

/* 9 ---------------------------------------------------------------- narrative */
export const Narrative: React.FC<P> = ({f, dur}) => {
	const st = clamp01((f - dur * 0.55) / 9);
	return (
		<Area top={380}>
			<div style={{textAlign: 'center', fontFamily: F.display, fontSize: 420, lineHeight: 1, color: C.gold, opacity: 0.9 * clamp01(f / 10), transform: `rotate(${Math.sin(f / 20) * 4}deg) scale(${0.9 + 0.1 * easeOutBack(clamp01(f / 16))})`, textShadow: `0 0 80px ${C.gold}55`}}>?</div>
			<Words f={f} at={8} text="Quantensicherheit – das Narrativ des nächsten Bullruns?" style={{textAlign: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 62, lineHeight: 1.12, color: C.text, marginTop: 20}} hi={/Bullruns\?/} hiColor={C.green} />
			<div style={{textAlign: 'center', marginTop: 60}}>
				<Stamp text="NIEMAND WEISS ES." k={st} color={C.gold} size={80} rot={-5} />
			</div>
		</Area>
	);
};

/* 10 ---------------------------------------------------------------- builders */
export const Builders: React.FC<P> = ({f, dur}) => {
	const k2 = clamp01((f - dur * 0.45) / 10);
	return (
		<Area top={480}>
			<Words f={f} at={4} text="Viele reden vom Tod von Krypto." style={{textAlign: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 60, color: C.dim, lineHeight: 1.15, textDecoration: k2 > 0 ? 'line-through' : undefined, textDecorationColor: C.red}} />
			<div style={{opacity: k2, transform: `scale(${0.9 + 0.1 * easeOutBack(k2)})`, textAlign: 'center', marginTop: 60}}>
				<div style={{fontFamily: F.display, fontSize: 130, color: C.green, lineHeight: 1, textShadow: `0 0 40px ${C.green}44`}}>ANDERE BAUEN.</div>
				<div style={{display: 'flex', justifyContent: 'center', gap: 18, marginTop: 50, flexWrap: 'wrap'}}>
					{['BNY', 'Ripple', 'Zero Hash'].map((n, i) => (
						<Pop key={n} f={f} at={dur * 0.5 + i * 6}>
							<Chip style={{fontSize: 36, padding: '14px 30px'}}>{n}</Chip>
						</Pop>
					))}
				</div>
			</div>
		</Area>
	);
};

/* 11 ---------------------------------------------------------------- outro */
export const Outro: React.FC<P> = ({f, dur}) => {
	const strike = clamp01((f - 34) / 10);
	const k2 = clamp01((f - 48) / 14);
	const k3 = clamp01((f - 90) / 16);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center'}}>
				<div style={{fontFamily: F.display, fontSize: 170, lineHeight: 1, color: C.text, opacity: clamp01(f / 10)}}>
					IST <span style={{color: XC.cyan}}>XRP</span>{' '}
					<span style={{position: 'relative', color: C.red, opacity: 1 - strike * 0.5}}>
						TOT?
						<span style={{position: 'absolute', left: -10, top: '52%', height: 14, width: `${strike * 110}%`, background: C.red, borderRadius: 7, transform: 'rotate(-6deg)'}} />
					</span>
				</div>
				<div style={{fontFamily: F.display, fontSize: 132, lineHeight: 1.05, color: C.gold, marginTop: 80, opacity: k2, transform: `scale(${0.9 + 0.1 * easeOutBack(k2)})`, textShadow: `0 0 60px ${C.gold}55`, padding: '0 40px'}}>
					ODER FÄNGT ES GERADE ERST AN?
				</div>
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, bottom: 110, textAlign: 'center', opacity: k3}}>
				<Small style={{fontSize: 26}}>Keine Anlageberatung. Keine Kursprognose.</Small>
				<Small style={{fontSize: 20, marginTop: 8}}>Quellen: GSR Research · NSA-Hinweis 2.12.2026 · The Block · Eleanor Terrett/X · Unternehmensangaben</Small>
			</div>
		</div>
	);
};

export const SCENE_COMPONENTS: Record<string, React.FC<P>> = {
	intro: Intro, panic: Panic, notOnly: NotOnly, oldNew: OldNew, chart: Chart, status: Status,
	empire: Empire, bny: Bny, volume: Volume, narrative: Narrative, builders: Builders, outro: Outro,
};
