import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import type {IntroProps} from '../config/types';
import {T, voiceoverCues, type Timeline} from '../timeline';

type Cue = {file: string; from: number; dur?: number; vol: number; fadeOut?: number};

/** Every sound cue is derived from the timeline, so it stays in sync when countries change. */
export const buildCues = (tl: Timeline, props: IntroProps): Cue[] => {
	const c: Cue[] = [
		{file: 'whoosh_big.wav', from: 0, vol: 0.35},
		{file: 'riser.wav', from: T.unfoldStart - 64, vol: 0.55},
		{file: 'title_hit.wav', from: T.unfoldStart, vol: 0.75},
		{file: 'paper_unfold.wav', from: T.unfoldStart + 6, vol: 0.9},
		{file: 'compass.wav', from: T.unfoldEnd - 20, vol: 0.45},
		{file: 'whoosh_big.wav', from: T.diveStart - 4, vol: 0.55},
		{file: 'pencil_soft.wav', from: tl.origin.arrive, dur: 20, vol: 0.35, fadeOut: 8},
	];
	if (tl.legs.length) {
		const planeEnd = T.pullStart + 20;
		c.push({file: 'plane.wav', from: tl.legs[0].start - 10, dur: planeEnd - tl.legs[0].start + 10, vol: 0.32, fadeOut: 30});
	}
	tl.legs.forEach((L, i) => {
		const flight = L.arrive - L.start;
		c.push({file: 'whoosh.wav', from: L.start - 3, vol: 0.5 + Math.min(0.3, flight / 200)});
		c.push({file: 'pen_scratch.wav', from: L.start, dur: flight, vol: 0.4, fadeOut: 6});
		c.push({file: 'brush_x.wav', from: L.arrive - 7, vol: 0.55});
		c.push({file: 'impact.wav', from: L.arrive, vol: props.variant === 'land' ? 0.9 : 0.7});
		tl.stops[i].dishes.forEach((d) => c.push({file: 'pencil_soft.wav', from: Math.round(d.start), dur: Math.round(d.dur * 0.7), vol: 0.22, fadeOut: 10}));
	});
	c.push({file: 'whoosh_big.wav', from: T.pullStart - 2, vol: 0.75});
	c.push({file: 'riser.wav', from: T.titleHit - 66, vol: 0.6});
	c.push({file: 'title_hit.wav', from: T.titleHit, vol: 1});
	c.push({file: 'stamp_hit.wav', from: T.subHit, vol: 0.85});
	if (props.showLogoSeal) c.push({file: 'impact.wav', from: T.sealHit, vol: 0.5});
	if (props.outroTransition) c.push({file: 'outro.wav', from: T.end - 42, vol: 0.8});
	return c;
};

/** Music ducking under the voice: 1 = full, ~0.42 while someone speaks (smooth 8-frame ramps). */
export const duckAt = (frame: number, vo: {from: number; dur: number}[]) => {
	let d = 1;
	for (const v of vo) {
		const a = v.from - 6;
		const b = v.from + v.dur + 4;
		const inR = Math.min(1, Math.max(0, (frame - a) / 8));
		const outR = Math.min(1, Math.max(0, (b + 8 - frame) / 8));
		d = Math.min(d, 1 - 0.58 * Math.min(inR, outR));
	}
	return d;
};

export const SoundDesign: React.FC<{props: IntroProps; tl: Timeline}> = ({props, tl}) => {
	const cues = props.sfx ? buildCues(tl, props) : [];
	const vo = props.voiceover ? voiceoverCues(tl) : [];
	return (
		<>
			{props.musicFile ? (
				<Audio src={staticFile(props.musicFile)} volume={(f) => props.musicVolume * duckAt(f, vo)} />
			) : null}
			{vo.map((v, i) => (
				<Sequence key={`vo${i}`} from={v.from} layout="none">
					<Audio src={staticFile(v.file)} volume={props.voVolume} />
				</Sequence>
			))}
			{cues.map((q, i) => (
				<Sequence key={i} from={q.from} durationInFrames={q.dur} layout="none">
					<Audio
						src={staticFile(`audio/sfx/${q.file}`)}
						volume={(f) => {
							const base = q.vol * props.sfxVolume;
							if (!q.dur || !q.fadeOut) return base;
							return base * Math.max(0, Math.min(1, (q.dur - f) / q.fadeOut));
						}}
					/>
				</Sequence>
			))}
		</>
	);
};
