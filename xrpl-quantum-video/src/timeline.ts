import VO from './vo.json';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const range = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeIn = (t: number) => t * t * t;
export const easeOutBack = (t: number, s = 1.7) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

/* Scenes in order. min = minimum length in seconds (used until the voice-over is placed). */
export type Mood = 'tension' | 'explain' | 'build' | 'question' | 'finale';
export const SCENES: {id: string; min: number; mood: Mood}[] = [
	{id: 'hook', min: 3.6, mood: 'tension'},
	{id: 'others', min: 6.5, mood: 'tension'},
	{id: 'rewind', min: 3.2, mood: 'question'},
	{id: 'y2018', min: 8, mood: 'explain'},
	{id: 'y2019', min: 6, mood: 'explain'},
	{id: 'y2022', min: 9, mood: 'explain'},
	{id: 'y2023', min: 6.5, mood: 'build'},
	{id: 'y2025', min: 7, mood: 'build'},
	{id: 'y2026', min: 9, mood: 'build'},
	{id: 'wall', min: 7.5, mood: 'build'},
	{id: 'outro', min: 6, mood: 'finale'},
];

/* voice-over parts: VO.parts[id] = [srcStart, srcEnd] seconds in the ElevenLabs file */
export const VO_PARTS = VO.parts as unknown as Record<string, [number, number]>;
export const VO_LEAD = 4; // frames after scene start
export const leadOf = (id: string) => (id === 'wall' ? 40 : VO_LEAD); // the wall builds before the voice starts
const PAD = 14; // frames after the voice ends before the next scene

export const SCENE_T = (() => {
	let at = 0;
	return SCENES.map((s) => {
		const p = VO_PARTS[s.id];
		const vo = p ? Math.ceil((p[1] - p[0]) * FPS) : 0;
		const extra = s.id === 'outro' ? 80 : 0;
		// scenes without a placed voice part keep their min length
		const dur = Math.max(Math.round(s.min * FPS), leadOf(s.id) + vo + PAD + extra);
		const r = {...s, start: at, dur, vo};
		at += dur;
		return r;
	});
})();
export const DURATION = SCENE_T[SCENE_T.length - 1].start + SCENE_T[SCENE_T.length - 1].dur;
export const scene = (id: string) => SCENE_T.find((s) => s.id === id)!;
export const sceneAt = (frame: number) => {
	for (let i = SCENE_T.length - 1; i >= 0; i--) if (frame >= SCENE_T[i].start) return i;
	return 0;
};
