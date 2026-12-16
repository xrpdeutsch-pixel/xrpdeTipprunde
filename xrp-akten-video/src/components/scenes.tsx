import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, F, XC} from '../theme';
import {clamp01, easeInOut, easeOut, easeOutBack, lerp, range} from '../timeline';
import {Chip, Pop, Small, Stamp} from './ui';

type P = {f: number; dur: number};

const Area: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div style={{position: 'absolute', left: 56, right: 56, top: 290, bottom: 130, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
		<div>{children}</div>
	</div>
);

/* ---------------------------------------------------------------- documents */
type Doc = {img: string; w: number; h: number; fx: number; fy: number};
const DOCS: Record<string, Doc> = {
	wef: {img: 'doc-wef.jpg', w: 580, h: 462, fx: 0.3, fy: 0.83},
	wb: {img: 'doc-wb.jpg', w: 644, h: 473, fx: 0.68, fy: 0.5},
	bis: {img: 'doc-bis.jpg', w: 530, h: 513, fx: 0.6, fy: 0.68},
	bny: {img: 'doc-bny.jpg', w: 588, h: 455, fx: 0.35, fy: 0.8},
	dtcc: {img: 'doc-dtcc.jpg', w: 1006, h: 527, fx: 0.5, fy: 0.57},
};

/* paper on the desk: lands, then the camera pushes in on the XRP passage */
const Paper: React.FC<{f: number; d: Doc; zoomAt: number; boxH?: number}> = ({f, d, zoomAt, boxH = 600}) => {
	const BW = 968;
	const ar = d.w / d.h;
	const bw = Math.min(BW, boxH * ar);
	const bh = bw / ar;
	const z = easeInOut(range(f, zoomAt, zoomAt + 36));
	const sc = lerp(1, 1.9, z);
	const ox = (BW - bw) / 2;
	const oy = (boxH - bh) / 2;
	const fx = d.fx * bw * sc;
	const fy = d.fy * bh * sc;
	const tx = lerp(ox, Math.max(BW - bw * sc, Math.min(0, BW / 2 - fx)), z);
	const ty = lerp(oy, Math.max(boxH - bh * sc, Math.min(0, boxH / 2 - fy)), z);
	const land = clamp01(f / 14);
	return (
		<div style={{position: 'relative', width: BW, height: boxH, overflow: 'hidden', borderRadius: 18, opacity: clamp01(land * 2), transform: `translateY(${(1 - easeOutBack(land, 1.2)) * 120}px) rotate(${lerp(-6, -1.2, easeOut(land))}deg) scale(${lerp(1.15, 1, easeOut(land))})`, boxShadow: '0 40px 90px rgba(0,0,0,0.7)'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: bw, height: bh, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transformOrigin: '0 0'}}>
				<Img src={staticFile('img/' + d.img)} style={{width: bw, height: bh, display: 'block'}} />
			</div>
		</div>
	);
};

/* small animated flow diagram: A -> B -> C */
const Flow: React.FC<{f: number; at: number; items: {t: string; sub?: string; c?: string}[]}> = ({f, at, items}) => (
	<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0}}>
		{items.map((it, i) => {
			const k = clamp01((f - at - i * 10) / 10);
			const kl = clamp01((f - at - i * 10 - 6) / 8);
			const col = it.c ?? XC.cyan;
			return (
				<React.Fragment key={i}>
					{i > 0 ? (
						<svg width={70} height={30} style={{opacity: kl}}>
							<line x1={4} x2={4 + 52 * kl} y1={15} y2={15} stroke={col} strokeWidth={5} strokeDasharray="10 7" strokeDashoffset={-f * 2} />
							<path d="M52,5 L66,15 L52,25" fill={col} opacity={kl > 0.9 ? 1 : 0} />
						</svg>
					) : null}
					<div style={{opacity: k, transform: `scale(${0.7 + 0.3 * easeOutBack(k)})`, background: col + '18', border: `2px solid ${col}99`, borderRadius: 16, padding: '14px 18px', textAlign: 'center', minWidth: 200}}>
						<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 32, color: C.text, whiteSpace: 'nowrap'}}>{it.t}</div>
						{it.sub ? <div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 20, color: C.dim, marginTop: 4, whiteSpace: 'nowrap'}}>{it.sub}</div> : null}
					</div>
				</React.Fragment>
			);
		})}
	</div>
);

type FileDef = {
	n: number;
	who: React.ReactNode;
	what: string;
	year: string;
	word: string;
	line: React.ReactNode;
	flow: {t: string; sub?: string; c?: string}[];
	src: string;
	color?: string;
};
const FILES: Record<string, FileDef> = {
	wef: {
		n: 1, who: 'Weltwirtschaftsforum', what: 'Bericht „Crypto, What Is It Good For?“', year: '2020', word: 'ERWÄHNT',
		line: <>XRP liefert Banken <span style={{color: C.gold}}>Liquidität auf Abruf</span>, ohne vorfinanzierte Konten im Ausland.</>,
		flow: [{t: 'Bank A'}, {t: 'XRP', sub: 'Liquidität', c: C.gold}, {t: 'Bank B'}],
		src: 'WEF, „Crypto, What Is It Good For?“, 2020, S. 7',
	},
	wb: {
		n: 2, who: 'Weltbank', what: 'Bericht zu digitalen Zentralbankwährungen', year: '2021', word: 'ERKLÄRT',
		line: <>XRP als <span style={{color: C.gold}}>Brücke zwischen zwei Währungen</span>. Abwicklung in rund 4 Sekunden.</>,
		flow: [{t: 'EUR'}, {t: 'XRP', sub: '≈ 4 Sek.', c: C.gold}, {t: 'USD'}],
		src: 'World Bank, „CBDCs for Cross-Border Payments“, S. 31',
	},
	bis: {
		n: 3, who: 'BIZ', what: 'Bank der Zentralbanken · Arbeitspapier Nr. 1374', year: '2026', word: 'GETESTET',
		line: <>Offizielle Statistiken <span style={{color: C.green}}>fälschungssicher</span> auf dem XRP Ledger verankert.</>,
		flow: [{t: 'Statistik'}, {t: 'Fingerabdruck', sub: 'Hash', c: XC.violet}, {t: 'XRP Ledger', c: C.green}],
		src: 'BIS Working Paper 1374, Sept. 2026 · Machbarkeitsstudie (Proof of Concept)',
		color: C.green,
	},
	bny: {
		n: 4, who: 'BNY', what: 'Älteste Bank der USA · Ausbau der Ripple-Partnerschaft', year: 'Okt. 2026', word: 'VERWAHRT',
		line: <>Verwahrung von <span style={{color: C.green}}>XRP und RLUSD</span> für Institutionen. Dazu Handelsfinanzierung auf dem XRPL.</>,
		flow: [{t: 'XRP', c: C.green}, {t: 'RLUSD', c: C.green}, {t: 'Trade Finance', sub: 'Pilot', c: XC.cyan}],
		src: 'Ripple / BNY Pressemitteilung, 27.10.2026',
		color: C.green,
	},
	dtcc: {
		n: 5, who: 'DTCC', what: 'Das Herz der US-Wertpapierabwicklung', year: '2026', word: 'ANGESCHLOSSEN',
		line: <>Ripples Broker <span style={{color: C.green}}>Hidden Road</span> ist dort mit eigenen Konten aktiv.</>,
		flow: [{t: 'Wall Street'}, {t: 'DTCC', c: C.gold}, {t: 'Ripple Prime', sub: 'Hidden Road', c: C.green}],
		src: 'DTCC Important Notices 2026 (u. a. B# 24484-26, 24769-26)',
		color: C.green,
	},
};

const FileScene: React.FC<P & {id: string}> = ({f, dur, id}) => {
	const fd = FILES[id];
	const col = fd.color ?? C.gold;
	const tLine = dur * 0.5;
	const tFlow = dur * 0.66;
	const tStamp = dur * 0.82;
	const ks = clamp01((f - tStamp) / 9);
	return (
		<Area>
			<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
				<Pop f={f} at={0} from="left">
					<Chip bg={C.gold} color={C.bg0} style={{fontSize: 30}}>AKTE {fd.n}</Chip>
				</Pop>
				<Pop f={f} at={4} from="left">
					<Chip style={{fontSize: 30}}>{fd.year}</Chip>
				</Pop>
			</div>
			<Pop f={f} at={6}>
				<div style={{fontFamily: F.display, fontSize: 120, lineHeight: 1, color: C.text, marginTop: 18}}>{fd.who}</div>
				<div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 32, color: C.dim, marginTop: 8}}>{fd.what}</div>
			</Pop>
			<div style={{marginTop: 30, position: 'relative'}}>
				<Paper f={f - 8} d={DOCS[id]} zoomAt={dur * 0.22} boxH={540} />
				<div style={{position: 'absolute', right: 20, bottom: 30}}>
					<Stamp text={fd.word} k={ks} color={col} size={84} rot={-7} />
				</div>
			</div>
			<div style={{marginTop: 30, minHeight: 130}}>
				<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 44, lineHeight: 1.2, color: C.text, opacity: clamp01((f - tLine) / 10), transform: `translateY(${(1 - easeOut(clamp01((f - tLine) / 12))) * 24}px)`}}>{fd.line}</div>
			</div>
			<div style={{marginTop: 24}}>
				<Flow f={f} at={tFlow} items={fd.flow} />
			</div>
			<Small style={{marginTop: 22, textAlign: 'center', fontSize: 22, opacity: clamp01((f - tFlow) / 10)}}>Quelle: {fd.src}</Small>
		</Area>
	);
};
const file = (id: string): React.FC<P> => (p) => <FileScene {...p} id={id} />;

/* 0 ---------------------------------------------------------------- hook: "nobody uses XRP?" + five files slam down */
// collage: every file stays readable (centre x, centre y, width, rotation)
const PILE: [string, number, number, number, number][] = [
	['doc-wef.jpg', 285, 780, 470, -4],
	['doc-wb.jpg', 795, 770, 470, 3],
	['doc-bis.jpg', 290, 1150, 420, 2],
	['doc-bny.jpg', 790, 1140, 470, -3],
	['doc-dtcc.jpg', 540, 1500, 640, -1],
];
export const Hook: React.FC<P> = ({f, dur}) => {
	const kQ = clamp01(f / 8);
	const t0 = 30;
	const step = 20;
	const kTxt = clamp01((f - (t0 + 5 * step + 10)) / 10);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', opacity: kQ, transform: `scale(${1.25 - 0.25 * easeOutBack(kQ)})`}}>
				<div style={{fontFamily: F.display, fontSize: 112, lineHeight: 1, color: C.text}}>
					„XRP WIRD<br /><span style={{color: C.red}}>NIEMAND BENUTZEN.“</span>
				</div>
			</div>
			{PILE.map(([img, x, y, w, r], i) => {
				const k = clamp01((f - t0 - i * step) / 16);
				const e = easeOutBack(k, 1.2);
				return (
					<div key={i} style={{position: 'absolute', left: x - w / 2, top: y - 150, width: w, opacity: clamp01(k * 2), transform: `translateY(${(1 - e) * 140}px) scale(${lerp(1.25, 1, easeOut(k))}) rotate(${r + (1 - easeOut(k)) * 8}deg)`, boxShadow: '0 24px 60px rgba(0,0,0,0.75)', borderRadius: 8, overflow: 'hidden', zIndex: i}}>
						<Img src={staticFile('img/' + img)} style={{width: '100%', display: 'block'}} />
					</div>
				);
			})}
			<div style={{position: 'absolute', left: 50, right: 50, bottom: 110, textAlign: 'center', opacity: kTxt, transform: `translateY(${(1 - easeOut(kTxt)) * 30}px)`, zIndex: 10}}>
				<div style={{display: 'inline-block', background: 'rgba(5,7,11,0.92)', border: `2px solid ${C.gold}`, borderRadius: 20, padding: '20px 34px', boxShadow: `0 0 50px ${C.gold}33`}}>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 54, color: C.text}}>Dann erklär mal <span style={{color: C.gold}}>diese 5 Akten.</span></div>
				</div>
			</div>
		</div>
	);
};
const easeIn = (t: number) => t * t;

/* 6 ---------------------------------------------------------------- the ladder */
const LADDER = [
	{w: 'ERWÄHNT', who: 'Weltwirtschaftsforum', y: '2020'},
	{w: 'ERKLÄRT', who: 'Weltbank', y: '2021'},
	{w: 'GETESTET', who: 'BIZ', y: '2026'},
	{w: 'VERWAHRT', who: 'BNY', y: '2026'},
	{w: 'ANGESCHLOSSEN', who: 'DTCC', y: '2026'},
];
export const Ladder: React.FC<P> = ({f, dur}) => {
	const step = Math.min(22, (dur * 0.55) / LADDER.length);
	const kT = clamp01((f - 12 - LADDER.length * step) / 10);
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 200, bottom: 160}}>
			<Pop f={f} at={0}>
				<div style={{fontFamily: F.display, fontSize: 96, color: C.text, textAlign: 'center', lineHeight: 1}}>SCHRITT FÜR <span style={{color: C.gold}}>SCHRITT</span></div>
			</Pop>
			<div style={{position: 'relative', height: 1060, marginTop: 50}}>
				{LADDER.map((l, i) => {
					const k = clamp01((f - 12 - i * step) / 10);
					const left = i * 110;
					const bottom = i * 200;
					const last = i === LADDER.length - 1;
					const col = last ? C.green : C.gold;
					return (
						<div key={i} style={{position: 'absolute', left, bottom, width: 520, opacity: k, transform: `translateY(${(1 - easeOutBack(k)) * 60}px)`}}>
							<div style={{borderTop: `8px solid ${col}`, boxShadow: `0 -10px 40px ${col}33`, padding: '14px 6px', background: `linear-gradient(180deg, ${col}22, transparent)`, borderRadius: 6}}>
								<div style={{fontFamily: F.display, fontSize: last ? 76 : 66, lineHeight: 1, color: col}}>{l.w}</div>
								<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 30, color: C.text, marginTop: 6}}>{l.who} <span style={{color: C.dim, fontFamily: F.mono, fontSize: 24}}>· {l.y}</span></div>
							</div>
						</div>
					);
				})}
				<div style={{position: 'absolute', right: 0, bottom: 20, width: 360, textAlign: 'right', opacity: kT}}>
					<div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 44, color: C.text, lineHeight: 1.15}}>Von der Fußnote<br /><span style={{color: C.green}}>zur Infrastruktur.</span></div>
				</div>
			</div>
		</div>
	);
};

/* 7 ---------------------------------------------------------------- outro */
export const Outro: React.FC<P> = ({f}) => {
	const k1 = clamp01(f / 10);
	const k2 = clamp01((f - 50) / 12);
	const k3 = clamp01((f - 110) / 16);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center'}}>
				<div style={{fontFamily: F.display, fontSize: 104, lineHeight: 1, color: C.dim, opacity: k1}}>
					NIEMAND WIRD XRP BENUTZEN?
				</div>
				<div style={{fontFamily: F.display, fontSize: 132, lineHeight: 1.02, color: C.gold, marginTop: 70, opacity: k2, transform: `scale(${0.85 + 0.15 * easeOutBack(k2, 2)})`, textShadow: `0 0 60px ${C.gold}55`, padding: '0 40px'}}>
					DIE INSTITUTIONEN SEHEN DAS ANDERS.
				</div>
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, bottom: 100, textAlign: 'center', opacity: k3}}>
				<Small style={{fontSize: 24}}>WEF und Weltbank beschreiben XRP in Berichten, sie empfehlen es nicht. BIZ: Machbarkeitsstudie. Meinung, keine Anlageberatung.</Small>
				<Small style={{fontSize: 20, marginTop: 8}}>Quellen: WEF (2020) · World Bank · BIS Working Paper 1374 · Ripple/BNY (27.10.2026) · DTCC Important Notices</Small>
			</div>
		</div>
	);
};

export const SCENE_COMPONENTS: Record<string, React.FC<P>> = {
	hook: Hook,
	wef: file('wef'),
	wb: file('wb'),
	bis: file('bis'),
	bny: file('bny'),
	dtcc: file('dtcc'),
	ladder: Ladder,
	outro: Outro,
};
