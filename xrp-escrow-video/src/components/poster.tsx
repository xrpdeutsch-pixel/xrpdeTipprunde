import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, XC} from '../theme';
import {SCEN, START, Vault} from './scenes';

/* German infographic for the X post (1080 x 1350) */
export const Poster: React.FC = () => {
	const Y0 = 2026;
	const Y1 = 2040;
	const W = 820;
	const x = (y: number) => ((y - Y0) / (Y1 - Y0)) * W;
	return (
		<AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 30%, ${C.bg1} 0%, ${C.bg0} 75%)`, padding: '64px 70px', fontFamily: F.sans}}>
			<AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(160,180,210,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(160,180,210,0.05) 2px, transparent 2px)', backgroundSize: '90px 90px'}} />
			<div style={{position: 'relative'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 34}}>
					<Vault f={20} size={170} />
					<div>
						<div style={{fontFamily: F.display, fontSize: 84, lineHeight: 0.98, color: C.text}}>WANN IST RIPPLES<br /><span style={{color: XC.cyan}}>XRP-ESCROW</span> LEER?</div>
					</div>
				</div>

				<div style={{display: 'flex', gap: 20, marginTop: 40}}>
					{[
						['2017 GESPERRT', '55 Mrd', C.dim],
						['STAND DEZ. 2026', '30,8 Mrd', XC.cyan],
						['NETTO / MONAT', '~300 Mio', C.gold],
					].map(([l, v, c]) => (
						<div key={l} style={{flex: 1, borderRadius: 18, border: '2px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', padding: '18px 20px'}}>
							<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 20, color: C.dim}}>{l}</div>
							<div style={{fontFamily: F.display, fontSize: 64, color: c, lineHeight: 1.1}}>{v}</div>
						</div>
					))}
				</div>
				<div style={{fontSize: 24, color: C.dim, marginTop: 14, fontWeight: 600}}>Jeden Monat 1 Mrd XRP frei, zuletzt rund 700 Mio XRP wieder gesperrt.</div>

				<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 24, color: C.text, marginTop: 44, letterSpacing: 1}}>HOCHRECHNUNG JE NACH NETTO-FREIGABE</div>
				<div style={{position: 'relative', height: 50, marginTop: 14}}>
					{[2026, 2029, 2032, 2035, 2038, 2040].map((y) => (
						<div key={y} style={{position: 'absolute', left: 110 + x(y), top: 0, transform: 'translateX(-50%)', fontFamily: F.mono, fontWeight: 800, fontSize: 20, color: C.dim}}>{y}</div>
					))}
				</div>
				<div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
					{[3, 2, 1, 0].map((i) => {
						const s = SCEN[i];
						const end = START + s.months / 12;
						return (
							<div key={i} style={{display: 'flex', alignItems: 'center', height: 74, borderRadius: 16, background: s.now ? XC.cyan + '14' : 'rgba(255,255,255,0.03)', border: s.now ? `2px solid ${XC.cyan}` : '2px solid transparent'}}>
								<div style={{width: 110, flexShrink: 0}} />
								<div style={{position: 'relative', width: W, height: '100%'}}>
									<div style={{position: 'absolute', left: x(START), top: 24, height: 26, width: x(end) - x(START), borderRadius: 13, background: `linear-gradient(90deg, ${s.color}66, ${s.color})`}} />
									<div style={{position: 'absolute', left: 0, top: -2, fontFamily: F.display, fontSize: 30, color: s.color, transform: 'translateX(-96px)', width: 96}}>{s.rate.replace(' ', '\u00a0')}</div>
									{x(end) + 200 > W ? <div style={{position: 'absolute', right: W - x(end) + 14, top: 26, fontWeight: 900, fontSize: 22, color: C.bg0, whiteSpace: 'nowrap'}}>{s.date}</div> : <div style={{position: 'absolute', left: x(end) + 12, top: 12, fontWeight: 900, fontSize: 34, color: C.text, whiteSpace: 'nowrap'}}>{s.date}</div>}
								</div>
							</div>
						);
					})}
				</div>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 16, fontSize: 24, fontWeight: 700, color: C.dim}}>
					<span style={{display: 'inline-block', width: 22, height: 22, borderRadius: 6, border: `2px solid ${XC.cyan}`, background: XC.cyan + '22'}} /> aktuelles Tempo: ~300 Mio XRP pro Monat
				</div>

				<div style={{display: 'flex', gap: 20, marginTop: 40}}>
					<div style={{flex: 1, borderRadius: 18, border: `2px solid ${C.gold}66`, padding: '20px 22px'}}>
						<div style={{fontWeight: 900, fontSize: 30, color: C.gold}}>Freigabe ≠ Verkauf</div>
						<div style={{fontSize: 23, color: C.dim, marginTop: 6, lineHeight: 1.35, fontWeight: 600}}>Freigegebene XRP gehen zuerst in Ripples Treasury, nicht automatisch auf den Markt.</div>
					</div>
					<div style={{flex: 1, borderRadius: 18, border: `2px solid ${C.green}66`, padding: '20px 22px'}}>
						<div style={{fontWeight: 900, fontSize: 30, color: C.green}}>Feste Menge</div>
						<div style={{fontSize: 23, color: C.dim, marginTop: 6, lineHeight: 1.35, fontWeight: 600}}>Neue XRP entstehen nie. Maximal 100 Mrd, jede Freigabe on-chain sichtbar.</div>
					</div>
				</div>
				<div style={{fontSize: 18, color: C.dim, marginTop: 26, textAlign: 'center', opacity: 0.8}}>Hochrechnung bei gleichbleibendem Tempo, keine Prognose · Quelle: XRP Escrow Tracker / XRPScan</div>
			</div>
		</AbsoluteFill>
	);
};
