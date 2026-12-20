import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {SCENE_COMPONENTS} from './components/scenes';
export {Poster} from './components/poster';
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

export const XrpEscrow: React.FC = () => {
	const frame = useCurrentFrame();
	const fade = Math.min(clamp01(frame / 6), 1 - range(frame, DURATION - 14, DURATION - 1));
	return (
		<AbsoluteFill style={{background: C.bg0, opacity: fade}}>
			<Background frame={frame} />
			<Scenes frame={frame} />
			<Vignette />
			<Grain frame={frame} />
			{AUDIO ? <Audio src={staticFile('audio/soundtrack.wav')} /> : null}
		</AbsoluteFill>
	);
};
