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
				<div style={{fontFamily: F.display, fontSize: 200, lineHeight: 0.95, color: C.text}}>IST</div>
				<div style={{fontFamily: F.display, fontSize: 230, lineHeight: 0.95, color: C.btc, textShadow: `0 0 50px ${C.btc}55`}}>KRYPTO</div>
				<div style={{fontFamily: F.display, fontSize: 260, lineHeight: 0.95, color: C.red, textShadow: `0 0 40px ${C.red}55`}}>TOT?</div>
				<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: C.dim, marginTop: 34, opacity: clamp01((f - 18) / 12)}}>Quanten-Panik am Kryptomarkt</div>
			</div>
		</div>
	);
};

/* 1 ---------------------------------------------------------------- panic */
const FEARS = ['Knacken Quantencomputer Krypto?', 'Ist Krypto am Ende?', 'Alles verkaufen?', 'Sind meine Coins sicher?'];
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
	const IW = 968;
	const IH = (IW * 818) / 1206;
	const boxH = 640;
	const sc = lerp(1.0, 1.25, easeInOut(range(f, 20, dur)));
	const pan = easeInOut(range(f, 20, dur));
	const tx = (IW - IW * sc) * 0.15;
	const ty = (boxH - IH * sc) * pan;
	const stamp = clamp01((f - dur * 0.55) / 9);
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
					</div>
				</div>
			</Pop>
			<div style={{textAlign: 'center', marginTop: 34}}>
				<Stamp text="KRYPTO REAGIERT." k={stamp} color={C.green} size={76} rot={-4} />
			</div>
			<Small style={{textAlign: 'center', marginTop: 22, fontSize: 22}}>Quelle: GSR Research</Small>
		</Area>
	);
};

/* 3b ---------------------------------------------------------------- harvest now, decrypt later */
export const Harvest: React.FC<P> = ({f, dur}) => {
	const flow = (f % 40) / 40;
	const k2 = clamp01((f - dur * 0.35) / 14);
	const k3 = clamp01((f - dur * 0.6) / 12);
	const open = easeOut(clamp01((f - dur * 0.4) / 20));
	return (
		<Area>
			<Pop f={f} at={0}>
				<H2 style={{textAlign: 'center'}}>
					Heute speichern.<br />
					<span style={{color: C.red}}>Später entschlüsseln.</span>
				</H2>
				<Small style={{textAlign: 'center', marginTop: 12, fontFamily: F.mono, fontWeight: 700}}>„Harvest now, decrypt later“</Small>
			</Pop>
			<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 60}}>
				<Pop f={f} at={8} from="left">
					<Card style={{width: 330, textAlign: 'center', padding: '28px 20px'}} glow={XC.cyan}>
						<Chip bg={XC.cyan + '22'} color={XC.cyan}>HEUTE</Chip>
						<div style={{marginTop: 20}}><Lock size={110} color={XC.cyan} /></div>
						<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 32, color: C.text, marginTop: 14}}>verschlüsselte Daten werden abgefangen</div>
					</Card>
				</Pop>
				<svg width={160} height={80}>
					{[0, 1, 2].map((j) => {
						const u = (flow + j / 3) % 1;
						return <rect key={j} x={10 + u * 120} y={30} width={22} height={22} rx={4} fill={C.gold} opacity={Math.sin(Math.PI * u) * clamp01(f / 20)} />;
					})}
				</svg>
				<div style={{opacity: k2, transform: `translateX(${(1 - easeOut(k2)) * 120}px)`}}>
					<Card style={{width: 330, textAlign: 'center', padding: '28px 20px'}} glow={C.red}>
						<Chip bg={C.red + '22'} color={C.red}>SPÄTER</Chip>
						<div style={{marginTop: 20}}><Lock size={110} color={C.red} open={open} /></div>
						<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 32, color: C.text, marginTop: 14}}>Quantencomputer könnten sie lesbar machen</div>
					</Card>
				</div>
			</div>
			<div style={{display: 'flex', justifyContent: 'center', gap: 18, marginTop: 60, opacity: k3}}>
				{['Banken', 'Behörden', 'Unternehmen'].map((t, i) => (
					<Pop key={t} f={f} at={dur * 0.6 + i * 6}>
						<Chip bg="rgba(255,255,255,0.08)" style={{fontSize: 34, padding: '14px 26px'}}>{t}</Chip>
					</Pop>
				))}
			</div>
		</Area>
	);
};

/* 5 ---------------------------------------------------------------- narrative flip */
export const Flip: React.FC<P> = ({f, dur}) => {
	const draw = easeInOut(range(f, 10, dur * 0.75));
	const W_ = 968;
	const H_ = 560;
	const N = 120;
	const pts: [number, number][] = [];
	for (let i = 0; i <= N; i++) {
		const u = i / N;
		const base = u < 0.35 ? 0.25 + 0.6 * Math.pow(u / 0.35, 1.3) : 0.85 - 0.75 * Math.pow((u - 0.35) / 0.65, 1.5);
		const y = base + Math.sin(u * 41) * 0.025 + Math.sin(u * 97) * 0.012;
		pts.push([20 + u * (W_ - 40), 30 + y * (H_ - 60)]);
	}
	const upto = Math.floor(draw * N);
	const split = Math.floor(0.35 * N);
	const path = (a: number, b: number) => pts.slice(a, b + 1).map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
	const head = pts[Math.max(0, upto)];
	const kA = clamp01((f - 12) / 12);
	const kB = clamp01((f - dur * 0.7) / 12);
	return (
		<Area>
			<Pop f={f} at={0}>
				<H2 style={{textAlign: 'center'}}>
					Dreht sich <span style={{color: C.gold}}>das Narrativ?</span>
				</H2>
			</Pop>
			<div style={{position: 'relative', marginTop: 40, height: H_}}>
				<svg width={W_} height={H_} style={{position: 'absolute', left: 0, top: 0}}>
					<defs>
						<filter id="fg"><feGaussianBlur stdDeviation="8" /></filter>
					</defs>
					{[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={W_} y1={H_ * g} y2={H_ * g} stroke={C.grid} strokeWidth={2} />)}
					{upto > 0 ? (
						<>
							<path d={path(0, Math.min(upto, split))} fill="none" stroke={C.red} strokeWidth={16} opacity={0.3} filter="url(#fg)" />
							<path d={path(0, Math.min(upto, split))} fill="none" stroke={C.red} strokeWidth={7} strokeLinecap="round" />
						</>
					) : null}
					{upto > split ? (
						<>
							<path d={path(split, upto)} fill="none" stroke={C.green} strokeWidth={16} opacity={0.3} filter="url(#fg)" />
							<path d={path(split, upto)} fill="none" stroke={C.green} strokeWidth={7} strokeLinecap="round" />
						</>
					) : null}
					<circle cx={head[0]} cy={head[1]} r={12} fill="#fff" stroke={upto > split ? C.green : C.red} strokeWidth={5} />
				</svg>
				<div style={{position: 'absolute', left: 10, top: 40, opacity: kA, transform: `scale(${0.8 + 0.2 * easeOutBack(kA)})`, transformOrigin: 'left'}}>
					<Chip bg={C.red + '22'} color={C.red} style={{fontSize: 30}}>HEUTE: „Quanten töten Krypto“</Chip>
				</div>
				<div style={{position: 'absolute', right: 0, top: 470, opacity: kB, transform: `scale(${0.8 + 0.2 * easeOutBack(kB)})`, transformOrigin: 'right'}}>
					<Chip bg={C.green + '22'} color={C.green} style={{fontSize: 30}}>MORGEN: Post-Quanten-Vorreiter?</Chip>
				</div>
			</div>
			<Small style={{textAlign: 'center', marginTop: 24, fontSize: 22}}>Symbolische Darstellung · keine Kursdaten</Small>
		</Area>
	);
};

/* 9 ---------------------------------------------------------------- narrative */
export const Narrative: React.FC<P> = ({f, dur}) => {
	const st = clamp01((f - dur * 0.55) / 9);
	return (
		<Area top={380}>
			<div style={{textAlign: 'center', fontFamily: F.display, fontSize: 420, lineHeight: 1, color: C.gold, opacity: 0.9 * clamp01(f / 10), transform: `rotate(${Math.sin(f / 20) * 4}deg) scale(${0.9 + 0.1 * easeOutBack(clamp01(f / 16))})`, textShadow: `0 0 80px ${C.gold}55`}}>?</div>
			<Words f={f} at={8} text="Quantensicherheit – das große Thema des nächsten Bullruns?" style={{textAlign: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 62, lineHeight: 1.12, color: C.text, marginTop: 20}} hi={/Bullruns\?/} hiColor={C.green} />
			<div style={{textAlign: 'center', marginTop: 60}}>
				<Stamp text="NIEMAND WEISS ES." k={st} color={C.gold} size={80} rot={-5} />
			</div>
		</Area>
	);
};

/* 10 ---------------------------------------------------------------- history */
const DEATHS: [string, string][] = [
	['2013–15', 'China & Mt. Gox'],
	['2017–18', 'ICO-Blase'],
	['2020', 'Corona'],
	['2022', 'FTX'],
];
export const History: React.FC<P> = ({f, dur}) => {
	const step = (dur * 0.55) / DEATHS.length;
	const kq = clamp01((f - 14 - DEATHS.length * step) / 12);
	return (
		<Area>
			<Pop f={f} at={0}>
				<H2 style={{textAlign: 'center'}}>
					Schon oft<br />
					<span style={{color: C.red}}>für tot erklärt</span>
				</H2>
			</Pop>
			<div style={{marginTop: 50, display: 'flex', flexDirection: 'column', gap: 16}}>
				{DEATHS.map(([y, t], i) => {
					const at = 14 + i * step;
					const st = clamp01((f - at - 10) / 8);
					return (
						<Pop key={i} f={f} at={at} from={i % 2 ? 'right' : 'left'}>
							<div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: '22px 26px'}}>
								<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: C.dim, width: 150}}>{y}</div>
								<div style={{flex: 1, fontFamily: F.sans, fontWeight: 900, fontSize: 42, color: C.text, opacity: 1 - st * 0.45}}>{t}</div>
								<Chip bg={C.green + '22'} color={C.green} style={{opacity: st, fontSize: 24}}>ÜBERLEBT</Chip>
								<div style={{position: 'absolute', left: 190, top: '50%', height: 7, width: `${st * 50}%`, background: C.red, borderRadius: 4, transform: 'rotate(-2deg)'}} />
							</div>
						</Pop>
					);
				})}
				<div style={{opacity: kq, transform: `scale(${0.85 + 0.15 * easeOutBack(kq)})`}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 20, background: C.gold + '14', border: `2px solid ${C.gold}88`, borderRadius: 16, padding: '22px 26px', boxShadow: `0 0 40px ${C.gold}33`}}>
						<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: C.gold, width: 150}}>2026</div>
						<div style={{flex: 1, fontFamily: F.sans, fontWeight: 900, fontSize: 42, color: C.text}}>Quantencomputer</div>
						<div style={{fontFamily: F.display, fontSize: 60, color: C.gold}}>?</div>
					</div>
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
					IST <span style={{color: C.btc}}>KRYPTO</span>
					<br />
					<span style={{position: 'relative', color: C.red, opacity: 1 - strike * 0.5}}>
						TOT?
						<span style={{position: 'absolute', left: -10, top: '52%', height: 14, width: `${strike * 110}%`, background: C.red, borderRadius: 7, transform: 'rotate(-6deg)'}} />
					</span>
				</div>
				<div style={{fontFamily: F.display, fontSize: 132, lineHeight: 1.05, color: C.gold, marginTop: 80, opacity: k2, transform: `scale(${0.9 + 0.1 * easeOutBack(k2)})`, textShadow: `0 0 60px ${C.gold}55`, padding: '0 40px'}}>
					ODER BEGINNT DAS NÄCHSTE KAPITEL?
				</div>
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, bottom: 110, textAlign: 'center', opacity: k3}}>
				<Small style={{fontSize: 26}}>Keine Anlageberatung. Keine Kursprognose.</Small>
				<Small style={{fontSize: 20, marginTop: 8}}>Quellen: GSR Research · NSA-Hinweis 2.12.2026 (laut The Block)</Small>
			</div>
		</div>
	);
};

export const SCENE_COMPONENTS: Record<string, React.FC<P>> = {
	intro: Intro, panic: Panic, notOnly: NotOnly, harvest: Harvest, oldNew: OldNew, chart: Chart,
	flip: Flip, narrative: Narrative, history: History, outro: Outro,
};
