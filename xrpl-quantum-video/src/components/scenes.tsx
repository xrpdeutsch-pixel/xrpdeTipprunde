import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, F, XC} from '../theme';
import {clamp01, easeInOut, easeOut, easeOutBack, lerp, range} from '../timeline';
import {Check, Chip, Pop, Small, Stamp, Words} from './ui';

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
	const t2 = 94;
	const kNew = clamp01((f - t2) / 8);
	const shake = f > t2 && f < t2 + 8 ? Math.sin(f * 7) * 8 * (1 - (f - t2) / 8) : 0;
	return (
		<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateX(${shake}px)`}}>
			<div style={{position: 'absolute', top: 200}}>
				<Orb f={f} size={lerp(600, 480, easeOut(clamp01(f / 30)))} k={clamp01(f / 8)} />
			</div>
			<div style={{marginTop: 420, textAlign: 'center'}}>
				<Words f={f} at={1} speed={4} text="ALLE REDEN ÜBER QUANTEN­COMPUTER." style={{fontFamily: F.display, fontSize: 140, lineHeight: 1.0, color: C.text, padding: '0 50px'}} hi={/QUANTEN/} hiColor={XC.cyan} />
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 70, color: C.red, marginTop: 36, opacity: kNew, transform: `scale(${0.8 + 0.2 * easeOutBack(kNew)})`}}>Als wäre das neu.</div>
			</div>
		</div>
	);
};

/* 1 ---------------------------------------------------------------- others react now · XRPL since 20?? */
export const Others: React.FC<P> = ({f, dur}) => {
	const n = Math.round(18 * easeOut(range(f, 8, 40)));
	const d5 = Math.round(5 * easeOut(range(f, 20, 44)));
	const t3 = 182;
	const k3 = clamp01((f - t3) / 8);
	const dig = (j: number) => String(Math.floor(Math.abs(Math.sin(f * 1.7 + j * 3.1)) * 10) % 10);
	return (
		<div style={{position: 'absolute', left: 56, right: 56, top: 150, bottom: 120, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
			<Pop f={f} at={0}>
				<div style={{display: 'flex', justifyContent: 'center', gap: 40, alignItems: 'flex-end'}}>
					<div style={{textAlign: 'center'}}>
						<div style={{fontFamily: F.display, fontSize: 210, color: C.red, lineHeight: 0.95, textShadow: `0 0 40px ${C.red}55`}}>{n}</div>
						<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text}}>NETZWERKE</div>
					</div>
					<div style={{fontFamily: F.display, fontSize: 90, color: C.dim, paddingBottom: 60}}>IN</div>
					<div style={{textAlign: 'center'}}>
						<div style={{fontFamily: F.display, fontSize: 210, color: C.gold, lineHeight: 0.95}}>{d5}</div>
						<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text}}>TAGEN</div>
					</div>
				</div>
			</Pop>
			<div style={{textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 38, color: C.dim, marginTop: 20, opacity: clamp01((f - 20) / 10)}}>kündigen Quanten-Pläne an oder verschieben sie</div>
			<Pop f={f} at={12} from="scale">
				<div style={{marginTop: 34, height: 430, borderRadius: 22, overflow: 'hidden', border: '2px solid rgba(255,255,255,0.12)', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', opacity: 1 - k3 * 0.6, transform: `rotate(-1.5deg)`}}>
					<Img src={staticFile('img/gsr-chart.jpg')} style={{width: '100%', display: 'block', transform: `translateY(${-lerp(0, 140, easeInOut(range(f, 20, t3)))}px)`}} />
				</div>
			</Pop>
			<Small style={{textAlign: 'center', marginTop: 12, fontSize: 22}}>Quelle: GSR Research · 2.–7. Dez 2026</Small>
			<div style={{marginTop: 30, textAlign: 'center', opacity: k3, transform: `translateY(${(1 - easeOut(k3)) * 30}px)`}}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 48, color: C.text}}>Der <span style={{color: XC.cyan}}>XRP Ledger</span> arbeitet daran seit</div>
				<div style={{fontFamily: F.display, fontSize: 190, color: XC.cyan, lineHeight: 1.05, letterSpacing: 6, textShadow: `0 0 40px ${XC.cyan}66`}}>
					20{dig(1)}{dig(2)}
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

/* ---------------------------------------------------------------- era shell: year, one-line headline, own visual, one big receipt card */
const EraShell: React.FC<{f: number; year: string; title: React.ReactNode; card: number; cardAt: number; note?: string; children: React.ReactNode}> = ({f, year, title, card: c, cardAt, note, children}) => {
	const kc = clamp01((f - cardAt) / 14);
	const ec = easeOutBack(kc, 1.3);
	return (
		<Area>
			<div style={{fontFamily: F.display, fontSize: 200, lineHeight: 0.9, color: XC.cyan, textShadow: `0 0 50px ${XC.cyan}55`, opacity: clamp01(f / 6), transform: `translateY(${(1 - easeOutBack(clamp01(f / 14))) * 60}px)`}}>{year}</div>
			<Pop f={f} at={5}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 56, lineHeight: 1.08, color: C.text, marginTop: 16, letterSpacing: -1}}>{title}</div>
			</Pop>
			<div style={{height: 540, marginTop: 40, position: 'relative'}}>{children}</div>
			<div style={{display: 'flex', alignItems: 'center', gap: 26, marginTop: 34}}>
				<div style={{width: 520, height: 520 / CARD_AR, flexShrink: 0, borderRadius: 16, overflow: 'hidden', border: `2px solid ${XC.cyan}55`, boxShadow: `0 24px 60px rgba(0,0,0,0.65)`, opacity: clamp01(kc * 2), transform: `translateX(${(1 - ec) * -200}px) rotate(${-2 * ec}deg)`}}>
					<Img src={card(c)} style={{width: '100%', height: '100%', display: 'block'}} />
				</div>
				{note ? <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 30, lineHeight: 1.3, color: C.dim, opacity: clamp01((kc - 0.5) * 2)}}>{note}</div> : null}
			</div>
		</Area>
	);
};

const Box: React.FC<{children: React.ReactNode; style?: React.CSSProperties; color?: string}> = ({children, style, color = 'rgba(255,255,255,0.14)'}) => (
	<div style={{background: 'linear-gradient(160deg, rgba(28,34,46,0.95), rgba(12,15,22,0.95))', border: `2px solid ${color}`, borderRadius: 22, boxShadow: '0 24px 60px rgba(0,0,0,0.5)', ...style}}>{children}</div>
);

/* key icon */
const Key: React.FC<{color: string; size?: number}> = ({color, size = 90}) => (
	<svg width={size} height={size * 0.5} viewBox="0 0 100 50">
		<circle cx={22} cy={25} r={17} fill="none" stroke={color} strokeWidth={8} />
		<path d="M39,25 H94 M78,25 V40 M90,25 V36" stroke={color} strokeWidth={8} strokeLinecap="round" fill="none" />
	</svg>
);

/* 2018: the docs get a quantum section */
const SECTIONS = ['Konten', 'Transaktionen', 'Konsens', 'Kryptografische Schlüssel'];
export const Y2018: React.FC<P> = ({f, dur}) => {
	const kNew = clamp01((f - 140) / 14);
	return (
		<EraShell f={f} year="2018" title={<>Quanten-Kapitel in der <span style={{color: XC.cyan, whiteSpace: 'nowrap'}}>XRPL-Doku</span></>} card={1} cardAt={218} note="Swell 2018: David Schwartz über quantenresistente Kryptografie">
			<Pop f={f} at={10} from="scale">
				<Box style={{overflow: 'hidden'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '16px 22px', background: 'rgba(255,255,255,0.05)', borderBottom: '2px solid rgba(255,255,255,0.08)'}}>
						{[C.red, C.gold, C.green].map((c) => <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c, opacity: 0.8}} />)}
						<div style={{marginLeft: 16, flex: 1, background: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: '6px 18px', fontFamily: F.mono, fontWeight: 700, fontSize: 24, color: C.dim}}>xrpl.org/docs</div>
					</div>
					<div style={{padding: '22px 30px'}}>
						{SECTIONS.map((t, i) => (
							<div key={t} style={{fontFamily: F.sans, fontWeight: 700, fontSize: 32, color: C.dim, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.06)', opacity: clamp01((f - 14 - i * 3) / 8)}}>{t}</div>
						))}
						<div style={{marginTop: 10, overflow: 'hidden', height: 150 * easeOut(kNew)}}>
							<div style={{display: 'flex', alignItems: 'center', gap: 18, background: XC.cyan + '1f', border: `2px solid ${XC.cyan}`, borderRadius: 14, padding: '16px 20px', boxShadow: `0 0 ${30 * kNew}px ${XC.cyan}55`}}>
								<Chip bg={XC.cyan} color={C.bg0} style={{fontSize: 22}}>NEU</Chip>
								<div>
									<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 36, color: C.text}}>Future Algorithms</div>
									<div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 24, color: C.dim}}>Quantencomputer & neue Signaturverfahren</div>
								</div>
							</div>
						</div>
					</div>
				</Box>
			</Pop>
		</EraShell>
	);
};

/* 2019: new key, same address */
export const Y2019: React.FC<P> = ({f, dur}) => {
	const swap = easeInOut(range(f, 110, 150));
	const ok = clamp01((f - 155) / 10);
	return (
		<EraShell f={f} year="2019" title={<>Neuer Schlüssel.<br /><span style={{color: XC.cyan}}>Gleiches Konto.</span></>} card={3} cardAt={175} note="Nik Bougalis: bestehende Konten lassen sich einfach umschlüsseln">
			<Pop f={f} at={8} from="scale">
				<Box color={XC.cyan + '66'} style={{padding: '34px 34px', height: 470, position: 'relative'}}>
					<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, color: C.dim}}>KONTO</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 8}}>
						<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 52, color: C.text}}>rN7n…4Kq9</div>
						<div style={{opacity: ok}}><Check k={ok} color={C.green} size={64} /></div>
					</div>
					<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 30, color: C.green, opacity: ok, marginTop: 6}}>Adresse bleibt gleich</div>
					<div style={{position: 'relative', height: 200, marginTop: 40}}>
						<div style={{position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', gap: 22, opacity: 1 - swap, transform: `translateX(${-swap * 200}px) rotate(${-swap * 20}deg)`}}>
							<Key color={C.red} size={150} />
							<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 38, color: C.red}}>alter Schlüssel</div>
						</div>
						<div style={{position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', gap: 22, opacity: swap, transform: `translateX(${(1 - swap) * 200}px)`}}>
							<Key color={XC.cyan} size={150} />
							<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 38, color: XC.cyan}}>neuer, quantensicherer Schlüssel</div>
						</div>
					</div>
				</Box>
			</Pop>
		</EraShell>
	);
};

/* 2022: others must move, XRPL address stays */
export const Y2022: React.FC<P> = ({f, dur}) => {
	const kL = clamp01((f - 170) / 12);
	const kR = clamp01((f - 335) / 12);
	const move = easeInOut(range(f, 200, 300));
	const ks = clamp01((f - 378) / 9);
	const coin = (x: number, y: number, col: string, key: string) => <div key={key} style={{position: 'absolute', left: x, top: y, width: 44, height: 44, borderRadius: 22, background: col, boxShadow: `0 0 16px ${col}`}} />;
	return (
		<EraShell f={f} year="2022" title={<>Der große <span style={{color: C.green}}>Unterschied</span></>} card={6} cardAt={60} note="Erster Post-Quanten-Vorschlag: XRPL-Standards #79">
			<div style={{display: 'flex', gap: 22, height: '100%'}}>
				<Box color={C.red + '77'} style={{flex: 1, padding: 26, opacity: kL, transform: `translateY(${(1 - easeOut(kL)) * 40}px)`, position: 'relative'}}>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 36, color: C.red}}>Viele Chains</div>
					<div style={{position: 'relative', height: 300, marginTop: 20}}>
						<div style={{position: 'absolute', left: 0, top: 30, width: 150, height: 110, borderRadius: 14, border: '2px dashed rgba(255,255,255,0.3)', fontFamily: F.mono, fontSize: 20, color: C.dim, padding: 8}}>alte Adresse</div>
						<div style={{position: 'absolute', right: 0, top: 170, width: 150, height: 110, borderRadius: 14, border: `2px solid ${C.gold}`, fontFamily: F.mono, fontSize: 20, color: C.gold, padding: 8}}>neue Adresse</div>
						{[0, 1, 2].map((j) => coin(lerp(20 + j * 34, 230 + j * 30 - 60, clamp01(move * 1.3 - j * 0.15)), lerp(80, 220, clamp01(move * 1.3 - j * 0.15)), C.gold, 'c' + j))}
					</div>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 34, color: C.text, marginTop: 8}}>Coins müssen<br />umziehen</div>
				</Box>
				<Box color={C.green + '88'} style={{flex: 1, padding: 26, opacity: kR, transform: `translateY(${(1 - easeOut(kR)) * 40}px)`}}>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 36, color: XC.cyan}}>XRP Ledger</div>
					<div style={{position: 'relative', height: 300, marginTop: 20}}>
						<div style={{position: 'absolute', left: 30, top: 70, width: 300, height: 150, borderRadius: 14, border: `3px solid ${C.green}`, boxShadow: `0 0 30px ${C.green}44`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
							<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, color: C.text}}>gleiche Adresse</div>
							<div style={{marginTop: 10}}><Key color={XC.cyan} size={100} /></div>
						</div>
						{[0, 1, 2].map((j) => coin(110 + j * 50, 20 + Math.sin(f / 8 + j) * 4, C.gold, 'r' + j))}
					</div>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 34, color: C.text, marginTop: 8}}>nur der Schlüssel<br />wird getauscht</div>
				</Box>
			</div>
			<div style={{position: 'absolute', left: 495, right: 0, top: 80, textAlign: 'center'}}>
				<Stamp text="ADRESSE BLEIBT" k={ks} color={C.green} size={52} rot={-6} />
			</div>
		</EraShell>
	);
};

/* 2023: plan, not panic + universities */
const UNIS = ['Stanford', 'IIIT Hyderabad', 'Univ. Trient', 'Univ. São Paulo', 'Trinity College Dublin'];
export const Y2023: React.FC<P> = ({f, dur}) => {
	const strike = easeInOut(range(f, 100, 112));
	return (
		<EraShell f={f} year="2023" title={<>Planen. <span style={{position: 'relative', color: C.red}}>Nicht Panik.<span style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 8, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left', borderRadius: 4}} /></span></>} card={8} cardAt={205} note="Nik Bougalis: „Wir sollten für eine Post-Quanten-Welt planen. Und das tun wir!“">
			<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 28, color: C.dim, marginBottom: 18, opacity: clamp01((f - 145) / 8)}}>FORSCHUNG MIT UNIVERSITÄTEN</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
				{UNIS.map((u, i) => (
					<Pop key={u} f={f} at={150 + i * 8} from={i % 2 ? 'right' : 'left'}>
						<div style={{display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.1)', borderLeft: `8px solid ${XC.violet}`, borderRadius: 14, padding: '14px 24px'}}>
							<div style={{width: 18, height: 18, borderRadius: 9, background: XC.violet, boxShadow: `0 0 14px ${XC.violet}`}} />
							<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 38, color: C.text}}>{u}</div>
						</div>
					</Pop>
				))}
			</div>
		</EraShell>
	);
};

/* 2025: AlphaNet lights up quantum-safe */
const NODES: [number, number][] = [[120, 90], [330, 60], [560, 110], [790, 70], [200, 250], [440, 230], [680, 260], [880, 220], [90, 400], [320, 400], [560, 380], [800, 410]];
const EDGES: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 6], [3, 7], [4, 5], [5, 6], [6, 7], [4, 8], [5, 9], [6, 10], [7, 11], [8, 9], [9, 10], [10, 11], [1, 4], [2, 5], [6, 3]];
export const Y2025: React.FC<P> = ({f, dur}) => {
	const lit = (i: number) => clamp01((f - 170 - i * 3.5) / 6);
	const all = clamp01((f - 170 - NODES.length * 3.5) / 10);
	return (
		<EraShell f={f} year="2025" title={<>Quantensichere Signaturen: <span style={{color: C.green}}>offiziell</span></>} card={18} cardAt={80} note="Vorschlag XLS #295 (ML-DSA-44) · Dezember: AlphaNet läuft quantensicher">
			<Pop f={f} at={8} from="scale">
				<Box color={(all > 0.5 ? C.green : XC.cyan) + '66'} style={{height: 520, position: 'relative', overflow: 'hidden'}}>
					<div style={{position: 'absolute', left: 26, top: 20, display: 'flex', gap: 14, zIndex: 2}}>
						<Chip bg={C.green + '22'} color={C.green} style={{fontSize: 24}}>ALPHANET</Chip>
						<Chip style={{fontSize: 24, opacity: all}}>DILITHIUM ✓</Chip>
					</div>
					<svg width={968} height={520} viewBox="0 0 968 520" style={{position: 'absolute', left: 0, top: 30}}>
						{EDGES.map(([a, b], j) => {
							const k = Math.min(lit(a), lit(b));
							return <line key={j} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} stroke={k > 0.5 ? C.green : '#2a3342'} strokeWidth={4} strokeOpacity={0.8} />;
						})}
						{NODES.map(([x, y], i) => {
							const k = lit(i);
							return (
								<g key={i}>
									<circle cx={x} cy={y} r={26 + 10 * k * (1 - k) * 4} fill={k > 0.5 ? C.green + '33' : '#141a24'} stroke={k > 0.5 ? C.green : '#3a4558'} strokeWidth={4} style={{filter: k > 0.5 ? `drop-shadow(0 0 10px ${C.green})` : 'none'}} />
									{k > 0.5 ? <path d={`M${x - 10},${y} l7,7 l13,-14`} stroke={C.green} strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
								</g>
							);
						})}
					</svg>
				</Box>
			</Pop>
		</EraShell>
	);
};

/* 2026: first quantum-signed payment */
export const Y2026: React.FC<P> = ({f, dur}) => {
	const kp = clamp01((f - 196) / 10);
	const run = easeInOut(range(f, 206, 245));
	const done = clamp01((f - 247) / 8);
	return (
		<EraShell f={f} year="2026" title={<>Roadmap, Partner, <span style={{color: C.green}}>erste Zahlung</span></>} card={27} cardAt={318} note="Auf AlphaNet. Noch kein Mainnet.">
			<div style={{display: 'flex', gap: 16}}>
				{['Project Eleven', 'Roadmap in Phasen', 'Validatoren-Tests'].map((t, i) => (
					<Pop key={t} f={f} at={[62, 130, 160][i]} style={{flex: 1}}>
						<div style={{textAlign: 'center', background: XC.cyan + '14', border: `2px solid ${XC.cyan}66`, borderRadius: 14, padding: '18px 8px', fontFamily: F.sans, fontWeight: 900, fontSize: 30, color: C.text}}>{t}</div>
					</Pop>
				))}
			</div>
			<div style={{position: 'relative', height: 360, marginTop: 40, opacity: kp}}>
				<Box style={{position: 'absolute', left: 0, top: 20, width: 260, height: 320, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 36}}>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.text}}>Xaman</div>
					<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 22, color: C.dim, marginTop: 10}}>Senden</div>
					<div style={{marginTop: 18, background: XC.cyan, color: C.bg0, fontFamily: F.sans, fontWeight: 900, fontSize: 26, borderRadius: 12, padding: '10px 24px'}}>Dilithium</div>
				</Box>
				<svg width={968} height={360} style={{position: 'absolute', left: 0, top: 0}}>
					<line x1={270} x2={690} y1={180} y2={180} stroke={XC.cyan} strokeOpacity={0.5} strokeWidth={6} strokeDasharray="16 12" strokeDashoffset={-f * 3} />
					<circle cx={lerp(270, 690, run)} cy={180} r={20} fill={C.gold} style={{filter: `drop-shadow(0 0 14px ${C.gold})`}} opacity={run > 0 && run < 1 ? 1 : 0} />
				</svg>
				<Box color={(done > 0 ? C.green : 'rgba(255,255,255,0.14)')} style={{position: 'absolute', right: 0, top: 50, width: 270, height: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: done ? `0 0 50px ${C.green}55` : undefined}}>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 34, color: XC.cyan}}>XRPL</div>
					<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 22, color: C.dim}}>AlphaNet</div>
					<div style={{marginTop: 14, opacity: done}}><Check k={done} color={C.green} size={80} /></div>
				</Box>
			</div>
		</EraShell>
	);
};

/* ---------------------------------------------------------------- the wall: all 28 stations */
export const Wall: React.FC<P> = ({f, dur}) => {
	const cw = 236;
	const ch = cw / CARD_AR;
	const gap = 10;
	const tText = 42;
	const kText = clamp01((f - tText) / 10);
	const yrs = Math.round(8 * easeOut(range(f, tText, tText + 30)));
	const cnt = Math.round(28 * easeOut(range(f, 72, 100)));
	const tGoal = 128;
	const kg = clamp01((f - tGoal) / 9);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', left: 54, top: 300, width: 4 * cw + 3 * gap, transform: `scale(${1 - kText * 0.04})`, transformOrigin: '50% 20%'}}>
				{Array.from({length: 28}, (_, i) => {
					const k = clamp01((f - i * 1.6) / 8);
					return (
						<div key={i} style={{position: 'absolute', left: (i % 4) * (cw + gap), top: Math.floor(i / 4) * (ch + gap), width: cw, height: ch, opacity: k * (1 - kText * 0.75), transform: `scale(${0.6 + 0.4 * easeOutBack(k)})`, borderRadius: 10, overflow: 'hidden', border: `1.5px solid ${XC.cyan}66`}}>
							<Img src={card(i)} style={{width: '100%', height: '100%', display: 'block'}} />
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, top: 640, opacity: kText, transform: `scale(${0.85 + 0.15 * easeOutBack(kText)})`}}>
				<div style={{background: 'rgba(5,7,11,0.92)', border: `2px solid ${XC.cyan}88`, borderRadius: 26, padding: '34px 30px', boxShadow: `0 0 80px ${XC.cyan}33`, display: 'flex', justifyContent: 'space-around', textAlign: 'center'}}>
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
				<div style={{textAlign: 'center', marginTop: 40, opacity: kg}}>
					<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 36, color: C.dim, marginBottom: 14}}>Ziel laut Ripple</div>
					<Stamp text="QUANTENSICHER BIS 2027" k={kg} color={C.green} size={70} rot={-3} />
					<Small style={{marginTop: 16, fontSize: 22}}>vorher 2028 · Mainnet-Termin noch nicht bestätigt</Small>
				</div>
			</div>
		</div>
	);
};

/* ---------------------------------------------------------------- outro */
export const Outro: React.FC<P> = ({f}) => {
	const k1 = clamp01(f / 10);
	const k2 = clamp01((f - 72) / 12);
	const k3 = clamp01((f - 148) / 12);
	const k4 = clamp01((f - 190) / 16);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', top: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: 0.35 * k3}}>
				<Orb f={f} size={540} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center'}}>
				<div style={{fontFamily: F.display, fontSize: 96, lineHeight: 1.05, color: C.dim, opacity: k1}}>ANDERE REAGIEREN<br />AUF DEN HYPE.</div>
				<div style={{fontFamily: F.display, fontSize: 112, lineHeight: 1.05, color: C.text, marginTop: 40, opacity: k2, transform: `scale(${0.85 + 0.15 * easeOutBack(k2)})`}}>
					<span style={{color: XC.cyan}}>XRPL</span> WAR VORBEREITET.
				</div>
				<div style={{fontFamily: F.display, fontSize: 230, lineHeight: 1, whiteSpace: 'nowrap', color: XC.cyan, marginTop: 40, opacity: k3, transform: `scale(${0.8 + 0.2 * easeOutBack(k3, 2)})`, textShadow: `0 0 70px ${XC.cyan}77`}}>SEIT 2018.</div>
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, bottom: 100, textAlign: 'center', opacity: k4}}>
				<Small style={{fontSize: 24}}>Status: quantensichere Signaturen laufen bisher im Entwickler-/Testnetz (AlphaNet). Kein bestätigter Mainnet-Termin. Keine Anlageberatung.</Small>
				<Small style={{fontSize: 20, marginTop: 8}}>Quellen: Timeline von Vet (XRPL Foundation) via X · GSR Research · The Block · xrpl.org · XRPL-Standards</Small>
			</div>
		</div>
	);
};

export const SCENE_COMPONENTS: Record<string, React.FC<P>> = {
	hook: Hook,
	others: Others,
	rewind: Rewind,
	y2018: Y2018,
	y2019: Y2019,
	y2022: Y2022,
	y2023: Y2023,
	y2025: Y2025,
	y2026: Y2026,
	wall: Wall,
	outro: Outro,
};
