import type {IntroProps} from './types';

/* ==================================================================
 * PRESETS – the two variants of the intro.
 * Every field can also be changed live in Remotion Studio (Props panel).
 * ================================================================== */

/** Variant 1: the big tour through many food cultures. */
export const UNIVERSAL: IntroProps = {
	variant: 'universal',
	origin: 'deutschland',
	stops: ['italien', 'tuerkei', 'libanon', 'indien', 'japan'],
	title: 'SINAN & LOUIS',
	subtitle: 'FOOD-REISE',
	showFlags: true,
	showDishLabels: true,
	showLogoSeal: false,
	musicFile: 'audio/music_universal.wav',
	musicVolume: 0.72,
	sfx: true,
	sfxVolume: 0.45,
	voiceover: true,
	voVolume: 1,
	outroTransition: true,
};

/** Variant 2: Germany -> one country (matching the episode's food test). */
export const LAND: IntroProps = {
	...UNIVERSAL,
	variant: 'land',
	stops: ['tuerkei'],
	musicFile: 'audio/music_land.wav',
};
