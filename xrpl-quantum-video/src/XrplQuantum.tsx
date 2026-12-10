import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {SCENE_COMPONENTS} from './components/scenes';
import {Grain, Vignette} from './components/ui';
import {C, F, XC} from './theme';
import {DURATION, SCENE_T, clamp01, easeIn, easeInOut, easeOut, easeOutBack, lerp, range, sceneAt, type Mood} from './timeline';

const AUDIO = true;
const TINT: Record<Mood, string> = {tension: C.red, explain: XC.cyan, build: C.green, question: XC.violet, finale: XC.cyan};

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

/* ---------------------------------------------------------------- year rail (the running timeline) */
const YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
const TARGET: Record<string, number> = {y2018: 2018, y2019: 2019, y2022: 2022, y2023: 2023, y2025: 2025, y2026: 2026, wall: 2026};
const LIT: Record<string, number[]> = {y2018: [2018], y2019: [2019], y2022: [2022], y2023: [2023], y2025: [2025], y2026: [2026]};

const railPos = (frame: number) => {
	const i = sceneAt(frame);
	const s = SCENE_T[i];
	const f = frame - s.start;
	if (s.id === 'rewind') return lerp(2026, 2018, easeInOut(range(f, 4, s.dur - 10)));
	const prevId = SCENE_T[Math.max(0, i - 1)].id;
	const from = prevId === 'rewind' ? 2018 : TARGET[prevId] ?? 2026;
	const to = TARGET[s.id] ?? 2026;
	return lerp(from, to, easeInOut(range(f, 0, 24)));
};

const Header: React.FC<{frame: number}> = ({frame}) => {
	const i = sceneAt(frame);
	const s = SCENE_T[i];
	const first = SCENE_T[2].start;
	const last = SCENE_T[SCENE_T.length - 1].start;
	const k = easeOut(range(frame, first - 10, first + 10)) * (1 - range(frame, last - 6, last + 14));
	if (k <= 0) return null;
	const pos = railPos(frame);
	const x = (y: number) => ((y - 2018) / 8) * 100;
	const lit = LIT[s.id] ?? [];
	const all = s.id === 'wall';
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 100, opacity: k, transform: `translateY(${(1 - k) * -40}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 18}}>
				<div style={{width: 64, height: 64, borderRadius: 32, background: C.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 26, color: C.bg0}}>XRP</div>
				<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, color: C.text, letterSpacing: 1}}>XRPL · QUANTUM</div>
				<div style={{flex: 1}} />
				<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: XC.cyan}}>{Math.round(pos)}</div>
			</div>
			<div style={{position: 'relative', height: 70, marginTop: 26, marginLeft: 20, marginRight: 20}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 14, height: 4, background: 'rgba(255,255,255,0.12)', borderRadius: 2}} />
				<div style={{position: 'absolute', left: 0, width: `${x(pos)}%`, top: 14, height: 4, background: `linear-gradient(90deg, ${XC.cyanDeep}, ${XC.cyan})`, boxShadow: `0 0 16px ${XC.cyan}`, borderRadius: 2}} />
				{YEARS.map((y) => {
					const on = all || lit.includes(y);
					const past = y <= pos + 0.01;
					return (
						<div key={y} style={{position: 'absolute', left: `${x(y)}%`, top: 0, transform: 'translateX(-50%)', textAlign: 'center'}}>
							<div style={{width: on ? 22 : 14, height: on ? 22 : 14, margin: on ? '5px auto 0' : '9px auto 0', borderRadius: 11, background: past ? XC.cyan : '#2a3342', boxShadow: on ? `0 0 18px ${XC.cyan}` : 'none'}} />
							<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: on ? 24 : 19, color: on ? C.text : C.dim, marginTop: on ? 6 : 10, opacity: on ? 1 : 0.55}}>'{String(y).slice(2)}</div>
						</div>
					);
				})}
				<div style={{position: 'absolute', left: `${x(pos)}%`, top: 4, width: 26, height: 26, marginLeft: -13, borderRadius: 13, border: `3px solid ${C.text}`, boxShadow: `0 0 24px ${XC.cyan}`}} />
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
			const kin = isFirst || s.id === 'rewind' || s.id === 'others' ? 1 : easeOutBack(clamp01(f / 18), 1.1);
			const kout = isLast || s.id === 'hook' ? 0 : easeIn(range(f, s.dur - 12, s.dur));
			const fadeOut = s.id === 'hook' ? 1 - range(f, s.dur - 6, s.dur) : 1;
			return (
				<AbsoluteFill key={s.id} style={{transform: `translateY(${(1 - kin) * 1400 - kout * 1400}px)`, opacity: fadeOut}}>
					<C_ f={f} dur={s.dur} />
				</AbsoluteFill>
			);
		})}
	</>
);

export const XrplQuantum: React.FC = () => {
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
