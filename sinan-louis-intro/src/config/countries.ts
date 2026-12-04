import type {CountryDef} from './types';

/* ==================================================================
 * COUNTRY LIBRARY
 * Add / change countries here. Positions are [longitude, latitude].
 * Dishes are placed in free spots (mostly seas) around the country,
 * like illustrations on an old map.
 * ================================================================== */
export const COUNTRIES: Record<string, CountryDef> = {
	deutschland: {
		name: 'Deutschland',
		iso: '276',
		anchor: [10.4, 51.1],
		labelOffset: [-1, 4.2],
		flag: 'de',
		dishes: [],
	},
	tuerkei: {
		name: 'Türkei',
		iso: '792',
		anchor: [33.0, 39.2],
		labelOffset: [0.5, -2.8],
		flag: 'tr',
		dishes: [
			{dish: 'doener', at: [24.5, 46.2], label: 'Döner'},
			{dish: 'adana', at: [42.0, 44.8], label: 'Adana Kebap'},
			{dish: 'baklava', at: [47.5, 35.2], label: 'Baklava', scale: 0.9},
		],
	},
	italien: {
		name: 'Italien',
		iso: '380',
		anchor: [12.6, 42.6],
		labelOffset: [2.2, 1.6],
		flag: 'it',
		dishes: [
			{dish: 'pizza', at: [-1.0, 40.4], label: 'Pizza'},
			{dish: 'pasta', at: [13.5, 36.0], label: 'Pasta'},
		],
	},
	libanon: {
		name: 'Libanon',
		iso: '422',
		anchor: [35.9, 33.9],
		labelOffset: [-1.5, -2.2],
		flag: 'lb',
		dishes: [
			{dish: 'shawarma', at: [24.5, 30.5], label: 'Shawarma'},
			{dish: 'hummus', at: [38.0, 27.8], label: 'Hummus'},
		],
		viewWidth: 560,
	},
	indien: {
		name: 'Indien',
		iso: '356',
		anchor: [78.5, 22.5],
		labelOffset: [0, 4],
		flag: 'in',
		dishes: [
			{dish: 'curry', at: [66.5, 14.5], label: 'Curry'},
			{dish: 'naan', at: [88.5, 15.0], label: 'Naan', scale: 0.9},
		],
	},
	thailand: {
		name: 'Thailand',
		iso: '764',
		anchor: [101.0, 15.5],
		labelOffset: [3.5, 3.5],
		flag: 'th',
		dishes: [
			{dish: 'padthai', at: [111.5, 10.0], label: 'Pad Thai'},
			{dish: 'mangorice', at: [93.5, 5.5], label: 'Mango Sticky Rice'},
		],
	},
	japan: {
		name: 'Japan',
		iso: '392',
		anchor: [138.6, 36.4],
		labelOffset: [-3, -4],
		flag: 'jp',
		dishes: [
			{dish: 'sushi', at: [149.0, 30.5], label: 'Sushi'},
			{dish: 'ramen', at: [131.5, 43.8], label: 'Ramen'},
		],
	},
	mexiko: {
		name: 'Mexiko',
		iso: '484',
		anchor: [-102.0, 23.6],
		labelOffset: [0.5, 4.2],
		flag: 'mx',
		dishes: [
			{dish: 'tacos', at: [-115.5, 15.5], label: 'Tacos'},
			{dish: 'burrito', at: [-88.0, 25.5], label: 'Burritos'},
		],
	},
};
