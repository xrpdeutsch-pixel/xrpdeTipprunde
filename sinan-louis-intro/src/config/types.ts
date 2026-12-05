import type {LonLat} from '../geo';

export type DishId =
	| 'doener'
	| 'adana'
	| 'baklava'
	| 'pizza'
	| 'pasta'
	| 'shawarma'
	| 'hummus'
	| 'sushi'
	| 'ramen'
	| 'tacos'
	| 'burrito'
	| 'padthai'
	| 'mangorice'
	| 'curry'
	| 'naan';

export type FlagId =
	| 'de'
	| 'tr'
	| 'it'
	| 'lb'
	| 'jp'
	| 'mx'
	| 'th'
	| 'in'
	| 'none';

export type DishPlacement = {
	dish: DishId;
	/** Where the drawing sits on the map (longitude, latitude). */
	at: LonLat;
	/** Caption under the drawing. */
	label: string;
	/** Optional size multiplier (1 = default). */
	scale?: number;
};

export type CountryDef = {
	/** Name shown on the map, in historic map lettering. */
	name: string;
	/** ISO 3166 numeric code (used to highlight the country outline). */
	iso: string;
	/** Where the red X lands. */
	anchor: LonLat;
	/** Label position relative to the anchor, in degrees (lon, lat). */
	labelOffset: LonLat;
	flag: FlagId;
	dishes: DishPlacement[];
	/** Optional: how much of the map is visible when the camera arrives (world units, default auto). */
	viewWidth?: number;
};

export type IntroProps = {
	/** 'universal' = tour through many countries, 'land' = Germany -> one country. */
	variant: 'universal' | 'land';
	/** Country key of the start point (normally 'deutschland'). */
	origin: string;
	/** Country keys of the destinations, in travel order. */
	stops: string[];
	/** Optional: restrict / reorder the dishes per stop (country key -> dish ids). */
	dishOverride?: Record<string, DishId[]>;
	title: string;
	subtitle: string;
	showFlags: boolean;
	showDishLabels: boolean;
	/** Stamp the round SINAN & LOUIS logo as a wax seal next to the title. */
	showLogoSeal: boolean;
	/** File in /public, e.g. 'audio/music.mp3' (licensed music). null = no music. */
	musicFile: string | null;
	musicVolume: number;
	/** Built-in, self-synthesised sound effects (royalty-free, made for this project). */
	sfx: boolean;
	sfxVolume: number;
	/** Use the recorded voiceover (public/audio/vo, see src/config/voiceover.json). */
	voiceover: boolean;
	voVolume: number;
	/** End with the ink transition to black (true) or hold the title (false). */
	outroTransition: boolean;
};
