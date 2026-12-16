import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {SCENE_COMPONENTS} from './components/scenes';
import {Grain, Vignette} from './components/ui';
import {C, F, XC} from './theme';
import {DURATION, SCENE_T, clamp01, easeIn, easeInOut, easeOut, easeOutBack, lerp, range, sceneAt, type Mood} from './timeline';

const AUDIO = true;
const TINT: Record<Mood, string> = {tension: C.red, explain: XC.cyan, build: C.green, question: XC.violet, finale: C.gold};

const Background: React.FC<{frame: number}> = ({frame}) => {
	const i = sceneAt(frame);
	const s = SCENE_T[i];
	const prev = SCENE_T[Math.max(0, i - 1)];
	const k = range(frame, s.start - 6, s.start + 20);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 62%, ${C.bg1} 0%, ${C.bg0} 70%)`}} />
			<AbsoluteFill style={{background: `radial-gradient(70% 40% at 50% 65%, ${TINT[prev.mood]}12 0%, transparent 70%)`, opacity: 1 - k}} />
			<AbsoluteFill style={{background: `radial-gradient(70% 40% at 50% 65%, ${TINT[s.mood]}16 0%, transparent 70%)`, opacity: k}} />
			<AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(160,180,210,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(160,180,210,0.05) 2px, transparent 2px)', backgroundSize: '120px 120px', backgroundPosition: `0 ${(frame * 0.6) % 120}px`}} />
		</AbsoluteFill>
	);
};

/* ---------------------------------------------------------------- escalation ladder (runs through the files) */
export const STEPS = [
	{id: 'wef', word: 'ERWÄHNT', who: 'WEF', year: '2020'},
	{id: 'wb', word: 'ERKLÄRT', who: 'Weltbank', year: '2021'},
	{id: 'bis', word: 'GETESTET', who: 'BIZ', year: '2026'},
	{id: 'bny', word: 'VERWAHRT', who: 'BNY', year: '2026'},
	{id: 'dtcc', word: 'ANGESCHLOSSEN', who: 'DTCC', year: '2026'},
];

const Header: React.FC<{frame: number}> = ({frame}) => {
	const i = sceneAt(frame);
	const s = SCENE_T[i];
	const first = SCENE_T[1].start;
	const last = SCENE_T[SCENE_T.length - 2].start;
	const k = easeOut(range(frame, first - 10, first + 10)) * (1 - range(frame, last - 6, last + 10));
	if (k <= 0) return null;
	const cur = STEPS.findIndex((x) => x.id === s.id);
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: 96, opacity: k, transform: `translateY(${(1 - k) * -40}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 18}}>
				<div style={{width: 64, height: 64, borderRadius: 32, background: C.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 26, color: C.bg0}}>XRP</div>
				<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, color: C.text, letterSpacing: 1}}>DIE XRP-AKTE</div>
				<div style={{flex: 1}} />
				<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: C.gold}}>AKTE {Math.max(1, cur + 1)} / 5</div>
			</div>
			<div style={{display: 'flex', gap: 8, marginTop: 24}}>
				{STEPS.map((st, j) => {
					const sc = SCENE_T.find((x) => x.id === st.id)!;
					const p = range(frame, sc.start, sc.start + 24);
					const on = j === cur;
					const col = j <= cur || cur < 0 ? C.gold : '#2a3342';
					return (
						<div key={st.id} style={{flex: 1, textAlign: 'center'}}>
							<div style={{height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.1)', overflow: 'hidden'}}>
								<div style={{width: `${p * 100}%`, height: '100%', background: C.gold, boxShadow: `0 0 14px ${C.gold}`}} />
							</div>
							<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: on ? 19 : 16, color: on ? C.text : p > 0 ? C.gold : C.dim, marginTop: 10, opacity: p > 0 || on ? 1 : 0.5, letterSpacing: 0.5}}>{st.word}</div>
							<div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 18, color: C.dim, marginTop: 2, opacity: p > 0 ? 1 : 0.4}}>{st.who}</div>
							{on ? <div style={{width: 10, height: 10, borderRadius: 5, margin: '6px auto 0', background: col, boxShadow: `0 0 12px ${C.gold}`}} /> : null}
						</div>
					);
				})}
			</div>
		</div>
	);
};

const Scenes: React.FC<{frame: number}> = ({frame}) => (
	<>
		{SCENE_T.map((s, i) => {
			const f = frame - s.start;
			if (f < 0 || f > s.dur + 2) return null;
			const C_ = SCENE_COMPONENTS[s.id];
			const isFirst = i === 0;
			const isLast = i === SCENE_T.length - 1;
			const kin = isFirst ? 1 : easeOutBack(clamp01(f / 18), 1.1);
			const kout = isLast ? 0 : easeIn(range(f, s.dur - 12, s.dur));
			const fadeOut = 1;
			return (
				<AbsoluteFill key={s.id} style={{transform: `translateX(${(1 - kin) * 1100 - kout * 1100}px) rotate(${(1 - kin) * 3}deg)`, opacity: fadeOut}}>
					<C_ f={f} dur={s.dur} />
				</AbsoluteFill>
			);
		})}
	</>
);

export const XrpAkten: React.FC = () => {
	const frame = useCurrentFrame();
	const fade = Math.min(clamp01(frame / 6), 1 - range(frame, DURATION - 14, DURATION - 1));
	return (
		<AbsoluteFill style={{background: C.bg0, opacity: fade}}>
			<Background frame={frame} />
			<Header frame={frame} />
			<Scenes frame={frame} />
			<Vignette />
			<Grain frame={frame} />
			{AUDIO ? <Audio src={staticFile('audio/soundtrack.wav')} /> : null}
		</AbsoluteFill>
	);
};
