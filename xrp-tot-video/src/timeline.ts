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
	{id: 'intro', min: 3.4, mood: 'tension'},
	{id: 'panic', min: 8.5, mood: 'tension'},
	{id: 'notOnly', min: 11, mood: 'explain'},
	{id: 'oldNew', min: 10, mood: 'explain'},
	{id: 'chart', min: 11.5, mood: 'build'},
	{id: 'status', min: 7.5, mood: 'build'},
	{id: 'empire', min: 9.5, mood: 'build'},
	{id: 'bny', min: 7.5, mood: 'build'},
	{id: 'volume', min: 7.5, mood: 'build'},
	{id: 'narrative', min: 5.5, mood: 'question'},
	{id: 'builders', min: 6.5, mood: 'question'},
	{id: 'outro', min: 8.5, mood: 'finale'},
];

/* voice-over parts: VO.parts[id] = [srcStart, srcEnd] seconds in the ElevenLabs file */
export const VO_PARTS = VO.parts as unknown as Record<string, [number, number]>;
export const VO_LEAD = 8; // frames after scene start
const PAD = 22; // frames after the voice ends before the next scene

export const SCENE_T = (() => {
	let at = 0;
	return SCENES.map((s) => {
		const p = VO_PARTS[s.id];
		const vo = p ? Math.ceil((p[1] - p[0]) * FPS) : 0;
		const extra = s.id === 'outro' ? 80 : 0;
		const dur = Math.max(Math.round(s.min * FPS), VO_LEAD + vo + PAD + extra);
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
