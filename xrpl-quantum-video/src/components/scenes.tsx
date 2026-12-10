import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, F, XC} from '../theme';
import {clamp01, easeIn, easeInOut, easeOut, easeOutBack, lerp, range} from '../timeline';
import {Chip, Pop, Small, Stamp, Words} from './ui';

type P = {f: number; dur: number};
const card = (i: number) => staticFile(`img/cards/c${String(i).padStart(2, '0')}.png`);
const CARD_AR = 273 / 167;

const Area: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{position: 'absolute', left: 56, right: 56, top: 300, bottom: 140, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
		<div>{children}</div>
	</div>
);

/* quantum orb: orbits + particles, used in the hook */
const Orb: React.FC<{f: number; size: number; color?: string; k?: number}> = ({f, size, color = XC.cyan, k = 1}) => (
	<svg width={size} height={size} viewBox="-100 -100 200 200" style={{opacity: k}}>
		<defs>
			<radialGradient id="core">
				<stop offset="0%" stopColor="#fff" />
				<stop offset="40%" stopColor={color} />
				<stop offset="100%" stopColor={color} stopOpacity={0} />
			</radialGradient>
		</defs>
		<circle r={22 + Math.sin(f / 5) * 2} fill="url(#core)" />
		{[0, 60, 120].map((rot, j) => {
			const a = f / (9 + j * 2) + j * 2;
			return (
				<g key={j} transform={`rotate(${rot + f * 0.4})`}>
					<ellipse rx={88} ry={30} fill="none" stroke={color} strokeOpacity={0.55} strokeWidth={2} />
					<circle cx={88 * Math.cos(a)} cy={30 * Math.sin(a)} r={6} fill="#fff" style={{filter: `drop-shadow(0 0 6px ${color})`}} />
				</g>
			);
		})}
	</svg>
);

/* 0 ---------------------------------------------------------------- hook */
export const Hook: React.FC<P> = ({f, dur}) => {
	const t2 = dur * 0.42;
	const t3 = dur * 0.66;
	const kNew = clamp01((f - t2) / 8);
	const k3 = clamp01((f - t3) / 8);
	const shake = f > t2 && f < t2 + 8 ? Math.sin(f * 7) * 8 * (1 - (f - t2) / 8) : 0;
	// scrambled year digits: curiosity gap, resolved in the rewind
	const dig = (j: number) => String(Math.floor(Math.abs(Math.sin(f * 1.7 + j * 3.1)) * 10) % 10);
	return (
		<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateX(${shake}px)`}}>
			<div style={{position: 'absolute', top: 170, opacity: 0.9 * (1 - k3 * 0.6)}}>
				<Orb f={f} size={lerp(560, 430, easeOut(clamp01(f / 30)))} k={clamp01(f / 10)} />
			</div>
			<div style={{marginTop: 380, textAlign: 'center'}}>
				<Words f={f} at={2} speed={4} text="ALLE REDEN ÜBER QUANTEN­COMPUTER." style={{fontFamily: F.display, fontSize: 132, lineHeight: 1.0, color: C.text, padding: '0 50px'}} hi={/QUANTEN/} hiColor={XC.cyan} />
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: C.red, marginTop: 30, opacity: kNew, transform: `scale(${0.8 + 0.2 * easeOutBack(kNew)})`}}>Als wäre das neu.</div>
				<div style={{marginTop: 54, opacity: k3, transform: `translateY(${(1 - easeOut(k3)) * 30}px)`}}>
					<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: C.dim}}>Der XRP Ledger arbeitet daran seit</div>
					<div style={{fontFamily: F.display, fontSize: 150, color: XC.cyan, lineHeight: 1.05, letterSpacing: 6, textShadow: `0 0 40px ${XC.cyan}66`}}>
						20{dig(1)}{dig(2)}
					</div>
				</div>
			</div>
		</div>
	);
};

/* 1 ---------------------------------------------------------------- rewind 2026 -> 2018 */
export const Rewind: React.FC<P> = ({f, dur}) => {
	const p = easeInOut(range(f, 4, dur - 10));
	const year = Math.round(lerp(2026, 2018, p));
	const land = clamp01((f - (dur - 10)) / 6);
	const jit = land > 0 ? 0 : Math.sin(f * 5.3) * 10;
	const speed = Math.sin(p * Math.PI);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			{/* cards streaming backwards in time */}
			{[0, 1, 2, 3].map((col) => (
				<div key={col} style={{position: 'absolute', left: 30 + col * 262, top: 0, width: 240, opacity: 0.35 * (1 - land), filter: `blur(${2 + speed * 4}px)`}}>
					{Array.from({length: 14}, (_, r) => {
						const i = (r * 4 + col) % 28;
						const y = ((r * 160 + f * (40 + col * 6) * (0.3 + speed)) % 2240) - 160;
						return <Img key={r} src={card(27 - i)} style={{position: 'absolute', top: y, width: 240, height: 240 / CARD_AR, borderRadius: 10}} />;
					})}
				</div>
			))}
			{/* scanlines */}
			<div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 6px)', opacity: 1 - land}} />
			<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
				<div style={{opacity: (Math.floor(f / 6) % 2 ? 1 : 0.4) * (1 - land)}}>
					<Chip bg={XC.violet + '33'} color={C.text} style={{fontSize: 36}}>◀◀ ZURÜCKSPULEN</Chip>
				</div>
				<div style={{position: 'relative', marginTop: 20, transform: `translateX(${jit}px) scale(${1 + land * 0.08})`}}>
					<div style={{position: 'absolute', left: -6, top: 0, fontFamily: F.display, fontSize: 330, color: C.red, opacity: 0.5 * (1 - land), lineHeight: 1}}>{year}</div>
					<div style={{position: 'absolute', left: 6, top: 0, fontFamily: F.display, fontSize: 330, color: XC.cyan, opacity: 0.5 * (1 - land), lineHeight: 1}}>{year}</div>
					<div style={{position: 'relative', fontFamily: F.display, fontSize: 330, color: C.text, lineHeight: 1, textShadow: land ? `0 0 60px ${XC.cyan}` : 'none'}}>{year}</div>
				</div>
			</div>
		</div>
	);
};

/* ---------------------------------------------------------------- era scenes */
type Era = {
	year: string;
	title: React.ReactNode;
	quote?: string;
	who?: string;
	cards: number[];
	stamp?: string;
	stampColor?: string;
	note?: string;
};
const ERAS: Record<string, Era> = {
	y2018: {
		year: '2018',
		title: <>Quanten-Abschnitt in der <span style={{color: XC.cyan, whiteSpace: 'nowrap'}}>XRPL-Doku</span></>,
		quote: '„Zukünftige Algorithmen“: Der XRP Ledger wird neue Signaturverfahren brauchen, um mit der Kryptografie Schritt zu halten.',
		who: 'xrpl.org · Februar 2018',
		cards: [0, 1],
		note: 'Oktober 2018: David Schwartz (JoelKatz) spricht auf der Swell über quantenresistente Kryptografie',
	},
	y2019: {
		year: '2019',
		title: <>Konten können <span style={{color: XC.cyan}}>neue Schlüssel</span> bekommen</>,
		quote: '„Für den XRP Ledger können neue Signaturverfahren eingeführt werden, und bestehende Konten lassen sich einfach umschlüsseln.“',
		who: 'Nik Bougalis · September 2019',
		cards: [2, 3, 4],
	},
	y2122: {
		year: '2021–22',
		title: <>Keine <span style={{color: XC.cyan}}>neue Adresse</span> nötig</>,
		quote: '„Anders als bei manchen Blockchains brauchen XRPL-Nutzer keine neue Empfangsadresse, um quantenresistente Verfahren zu nutzen.“',
		who: 'David Schwartz · Juli 2022',
		cards: [5, 6, 7],
		stamp: 'ERSTER PQ-VORSCHLAG',
	},
	y2324: {
		year: '2023–24',
		title: <>Planen, <span style={{color: C.red, textDecoration: 'line-through'}}>nicht Panik</span></>,
		quote: '„Wir sollten für eine Post-Quanten-Welt planen. Und das tun wir!“',
		who: 'Nik Bougalis · Januar 2023',
		cards: [8, 9, 10, 11, 12],
		note: 'Forschung mit Universitäten: Stanford · IIIT Hyderabad · Trient · São Paulo',
	},
	y2025: {
		year: '2025',
		title: <>Quantensichere Signaturen <span style={{color: C.green}}>offiziell vorgeschlagen</span></>,
		cards: [14, 15, 16, 17, 18, 13],
		stamp: 'ALPHANET: QUANTENSICHER',
		stampColor: C.green,
		note: 'ML-DSA-44 (Dilithium) · XRPL-Standards #295 · Dezember: Entwicklernetz AlphaNet',
	},
	y2026: {
		year: '2026',
		title: <>Roadmap, Partner, <span style={{color: C.green}}>erste Zahlung</span></>,
		cards: [19, 20, 22, 23, 26, 27],
		stamp: 'ERSTE PQ-ZAHLUNG',
		stampColor: C.green,
		note: 'Project Eleven · mehrstufige Roadmap · Dilithium-Zahlung aus Xaman im AlphaNet (noch kein Mainnet)',
	},
};

const EraScene: React.FC<P & {e: Era}> = ({f, dur, e}) => {
	const n = e.cards.length;
	const cols = n <= 2 ? 2 : 3;
	const gap = 16;
	const cw = (968 - gap * (cols - 1)) / cols;
	const tQuote = 18;
	const tCards = e.quote ? dur * 0.48 : dur * 0.22;
	const step = Math.min(12, (dur * 0.3) / n);
	const tStamp = dur * 0.72;
	const ks = clamp01((f - tStamp) / 9);
	return (
		<Area>
			<div style={{display: 'flex', alignItems: 'flex-end', gap: 26}}>
				<div style={{fontFamily: F.display, fontSize: e.year.length > 4 ? 170 : 210, lineHeight: 0.9, color: XC.cyan, textShadow: `0 0 50px ${XC.cyan}55`, opacity: clamp01(f / 6), transform: `translateY(${(1 - easeOutBack(clamp01(f / 14))) * 60}px)`}}>{e.year}</div>
			</div>
			<Pop f={f} at={6}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 58, lineHeight: 1.08, color: C.text, marginTop: 18, letterSpacing: -1}}>{e.title}</div>
			</Pop>
			{e.quote ? (
				<div style={{marginTop: 30, display: 'flex', gap: 22, opacity: clamp01((f - tQuote) / 8)}}>
					<div style={{width: 8, borderRadius: 4, background: XC.cyan, boxShadow: `0 0 18px ${XC.cyan}`, transform: `scaleY(${easeOut(clamp01((f - tQuote) / 14))})`, transformOrigin: 'top'}} />
					<div style={{flex: 1}}>
						<Words f={f} at={tQuote} speed={0.9} text={e.quote} style={{fontFamily: F.sans, fontWeight: 700, fontSize: 40, lineHeight: 1.3, color: C.text}} />
						<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, color: XC.cyan, marginTop: 12, opacity: clamp01((f - tQuote - 30) / 10)}}>— {e.who}</div>
					</div>
				</div>
			) : null}
			<div style={{display: 'flex', flexWrap: 'wrap', gap, marginTop: 38, position: 'relative'}}>
				{e.cards.map((c, i) => {
					const at = tCards + i * step;
					const k = clamp01((f - at) / 12);
					const ek = easeOutBack(k, 1.4);
					return (
						<div key={c} style={{width: cw, height: cw / CARD_AR, opacity: clamp01(k * 2), transform: `translateY(${(1 - ek) * 80}px) rotate(${(1 - ek) * (i % 2 ? 4 : -4)}deg) scale(${0.85 + 0.15 * ek})`, borderRadius: 14, overflow: 'hidden', border: `2px solid ${XC.cyan}44`, boxShadow: `0 20px 50px rgba(0,0,0,0.6), 0 0 ${24 * k}px ${XC.cyan}22`}}>
							<Img src={card(c)} style={{width: '100%', height: '100%', display: 'block'}} />
						</div>
					);
				})}
				{e.stamp ? (
					<div style={{position: 'absolute', left: 0, right: 0, top: '50%', textAlign: 'center', transform: 'translateY(-50%)'}}>
						<Stamp text={e.stamp} k={ks} color={e.stampColor ?? XC.cyan} size={64} rot={-5} />
					</div>
				) : null}
			</div>
			{e.note ? <Small style={{marginTop: 24, textAlign: 'center', fontSize: 27, opacity: clamp01((f - tCards - n * step) / 10)}}>{e.note}</Small> : null}
		</Area>
	);
};
const era = (id: string): React.FC<P> => (p) => <EraScene {...p} e={ERAS[id]} />;

/* 8 ---------------------------------------------------------------- the wall: all 28 stations */
export const Wall: React.FC<P> = ({f, dur}) => {
	const cw = 236;
	const ch = cw / CARD_AR;
	const gap = 10;
	const shown = Math.min(28, Math.floor(f / 1.6));
	const kText = clamp01((f - 50) / 10);
	const zoom = easeInOut(range(f, 0, dur));
	const yrs = Math.round(8 * easeOut(range(f, 50, 80)));
	const cnt = Math.round(28 * easeOut(range(f, 56, 90)));
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', left: 54, top: 300, width: 4 * cw + 3 * gap, transform: `scale(${1 - zoom * 0.04})`, transformOrigin: '50% 30%'}}>
				{Array.from({length: 28}, (_, i) => {
					const k = clamp01((f - i * 1.6) / 8);
					const r = Math.floor(i / 4);
					const c = i % 4;
					return (
						<div key={i} style={{position: 'absolute', left: c * (cw + gap), top: r * (ch + gap), width: cw, height: ch, opacity: k * (1 - kText * 0.45), transform: `scale(${0.6 + 0.4 * easeOutBack(k)})`, borderRadius: 10, overflow: 'hidden', border: `1.5px solid ${XC.cyan}${i < shown ? '66' : '22'}`}}>
							<Img src={card(i)} style={{width: '100%', height: '100%', display: 'block'}} />
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, top: 1020, opacity: kText, transform: `scale(${0.85 + 0.15 * easeOutBack(kText)})`}}>
				<div style={{background: 'rgba(5,7,11,0.9)', border: `2px solid ${XC.cyan}88`, borderRadius: 26, padding: '34px 30px', boxShadow: `0 0 80px ${XC.cyan}33`, display: 'flex', justifyContent: 'space-around', textAlign: 'center'}}>
					<div>
						<div style={{fontFamily: F.display, fontSize: 190, lineHeight: 1, color: XC.cyan}}>{yrs}</div>
						<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text}}>JAHRE</div>
					</div>
					<div style={{width: 3, background: 'rgba(255,255,255,0.15)'}} />
					<div>
						<div style={{fontFamily: F.display, fontSize: 190, lineHeight: 1, color: C.green}}>{cnt}</div>
						<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text}}>STATIONEN</div>
					</div>
				</div>
				<div style={{textAlign: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 50, color: C.text, marginTop: 34, opacity: clamp01((f - 95) / 10)}}>
					Lange bevor es ein <span style={{color: C.red}}>Hype</span> war.
				</div>
			</div>
		</div>
	);
};

/* 9 ---------------------------------------------------------------- outro */
export const Outro: React.FC<P> = ({f}) => {
	const k1 = clamp01(f / 10);
	const strike = easeInOut(range(f, 22, 34));
	const k2 = clamp01((f - 44) / 12);
	const k3 = clamp01((f - 110) / 16);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: 0.35 * k2}}>
				<Orb f={f} size={520} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center'}}>
				<div style={{position: 'relative', display: 'inline-block', fontFamily: F.display, fontSize: 92, lineHeight: 1, color: C.dim, opacity: k1, whiteSpace: 'nowrap'}}>
					NICHT SEIT DEM HYPE.
					<div style={{position: 'absolute', left: -10, top: '52%', height: 12, width: `${strike * 104}%`, background: C.red, borderRadius: 6, boxShadow: `0 0 20px ${C.red}`}} />
				</div>
				<div style={{fontFamily: F.display, fontSize: 230, lineHeight: 1, whiteSpace: 'nowrap', color: XC.cyan, marginTop: 40, opacity: k2, transform: `scale(${0.8 + 0.2 * easeOutBack(k2, 2)})`, textShadow: `0 0 70px ${XC.cyan}77`}}>
					SEIT 2018.
				</div>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 52, color: C.text, marginTop: 40, opacity: clamp01((f - 70) / 12)}}>
					Vorbereitet. <span style={{color: C.green}}>Nicht überrascht.</span>
				</div>
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, bottom: 100, textAlign: 'center', opacity: k3}}>
				<Small style={{fontSize: 24}}>Status: quantensichere Signaturen laufen bisher im Entwickler-/Testnetz (AlphaNet). Kein bestätigter Mainnet-Termin. Keine Anlageberatung.</Small>
				<Small style={{fontSize: 20, marginTop: 8}}>Quelle: Timeline von Vet (XRPL Foundation) via X · xrpl.org · XRPL-Standards · rippled</Small>
			</div>
		</div>
	);
};

export const SCENE_COMPONENTS: Record<string, React.FC<P>> = {
	hook: Hook,
	rewind: Rewind,
	y2018: era('y2018'),
	y2019: era('y2019'),
	y2122: era('y2122'),
	y2324: era('y2324'),
	y2025: era('y2025'),
	y2026: era('y2026'),
	wall: Wall,
	outro: Outro,
};
// keep tree-shaking quiet about helpers used only conditionally
void easeIn;
