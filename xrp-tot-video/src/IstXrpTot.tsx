import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {SCENE_COMPONENTS} from './components/scenes';
// scene animations were timed for the voice at 1.12x; voice now plays at natural speed
const ANIM_STRETCH = 1.12;
import {Grain, Vignette} from './components/ui';
import {C, F, XC} from './theme';
import {DURATION, SCENE_T, clamp01, easeIn, easeOut, easeOutBack, range, sceneAt, type Mood} from './timeline';

const AUDIO = true;
const TINT: Record<Mood, string> = {tension: C.red, explain: XC.cyan, build: C.green, question: C.gold, finale: C.gold};

const Background: React.FC<{frame: number}> = ({frame}) => {
	const i = sceneAt(frame);
	const s = SCENE_T[i];
	const prev = SCENE_T[Math.max(0, i - 1)];
	const k = range(frame, s.start - 6, s.start + 20);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 62%, ${C.bg1} 0%, ${C.bg0} 70%)`}} />
			<AbsoluteFill style={{background: `radial-gradient(70% 40% at 50% 65%, ${TINT[prev.mood]}12 0%, transparent 70%)`, opacity: 1 - k}} />
			<AbsoluteFill style={{background: `radial-gradient(70% 40% at 50% 65%, ${TINT[s.mood]}14 0%, transparent 70%)`, opacity: k}} />
			{/* faint grid */}
			<AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(160,180,210,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(160,180,210,0.05) 2px, transparent 2px)', backgroundSize: '120px 120px', backgroundPosition: `0 ${(frame * 0.6) % 120}px`}} />
			<div style={{position: 'absolute', left: -200, right: -200, top: 820, textAlign: 'center', fontFamily: F.display, fontSize: 560, color: 'rgba(47,211,255,0.03)', transform: `rotate(${-12 + Math.sin(frame / 90) * 3}deg)`}}>XRP</div>
		</AbsoluteFill>
	);
};

const Header: React.FC<{frame: number}> = ({frame}) => {
	const i = sceneAt(frame);
	const first = SCENE_T[1].start;
	const last = SCENE_T[SCENE_T.length - 1].start;
	const k = easeOut(range(frame, first - 20, first + 6)) * (1 - range(frame, last - 6, last + 14));
	if (k <= 0) return null;
	const n = SCENE_T.length - 2;
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 110, opacity: k, transform: `translateY(${(1 - k) * -40}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 18}}>
				<div style={{width: 64, height: 64, borderRadius: 32, background: C.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 26, color: C.bg0}}>XRP</div>
				<div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, color: C.text, letterSpacing: 1}}>XRP-CHECK</div>
				<div style={{flex: 1}} />
				<div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: C.dim}}>
					{String(Math.min(n, Math.max(1, i))).padStart(2, '0')} / {String(n).padStart(2, '0')}
				</div>
			</div>
			<div style={{display: 'flex', gap: 8, marginTop: 22}}>
				{Array.from({length: n}, (_, j) => {
					const s = SCENE_T[j + 1];
					const p = range(frame, s.start, s.start + s.dur);
					return (
						<div key={j} style={{flex: 1, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.12)', overflow: 'hidden'}}>
							<div style={{width: `${p * 100}%`, height: '100%', background: TINT[s.mood]}} />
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
			if (f < -20 || f > s.dur + 2) return null;
			const C_ = SCENE_COMPONENTS[s.id];
			const isFirst = i === 0;
			const isLast = i === SCENE_T.length - 1;
			const kin = isFirst ? 1 : easeOutBack(clamp01(f / 20), 1.1);
			const kout = isLast ? 0 : easeIn(range(f, s.dur - 14, s.dur));
			if (f < 0) return null;
			return (
				<AbsoluteFill key={s.id} style={{transform: `translateX(${(1 - kin) * 1100 - kout * 1100}px) rotate(${(1 - kin) * 3}deg)`, opacity: isFirst ? 1 - range(f, s.dur - 12, s.dur) : 1}}>
					<C_ f={f / ANIM_STRETCH} dur={s.dur / ANIM_STRETCH} />
				</AbsoluteFill>
			);
		})}
	</>
);

export const IstXrpTot: React.FC = () => {
	const frame = useCurrentFrame();
	const fade = Math.min(clamp01(frame / 8), 1 - range(frame, DURATION - 14, DURATION - 1));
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
