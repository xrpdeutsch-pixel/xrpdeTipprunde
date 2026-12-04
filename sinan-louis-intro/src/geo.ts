import {geoMercator, geoPath, geoGraticule} from 'd3-geo';
import {feature, mesh} from 'topojson-client';
import type {Topology, GeometryCollection} from 'topojson-specification';
import world from 'world-atlas/countries-50m.json';

/* ------------------------------------------------------------------
 * World space. The parchment sheet is PAPER_W x PAPER_H "world units".
 * The map itself is a Mercator projection (classic sea-chart look),
 * latitude 76°N … 58°S, geographically correct (Natural Earth 1:50m).
 * ------------------------------------------------------------------ */
export const MARGIN = 120;
export const MAP_W = 4000;
const K = MAP_W / (2 * Math.PI);
const LAT_TOP = 76;
const LAT_BOTTOM = -58;
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
export const MAP_H = Math.round(K * (merc(LAT_TOP) - merc(LAT_BOTTOM)));
export const PAPER_W = MAP_W + 2 * MARGIN;
export const PAPER_H = MAP_H + 2 * MARGIN;

export const projection = geoMercator()
	.scale(K)
	.translate([MARGIN + MAP_W / 2, MARGIN + K * merc(LAT_TOP)])
	.clipExtent([
		[MARGIN, MARGIN],
		[MARGIN + MAP_W, MARGIN + MAP_H],
	]);

export type LonLat = [number, number];
export type XY = [number, number];

export const project = (ll: LonLat): XY => {
	const p = projection(ll);
	if (!p) return [0, 0];
	return [p[0], p[1]];
};

const pathGen = geoPath(projection);
const topo = world as unknown as Topology;
const countriesObj = topo.objects.countries as GeometryCollection<{name: string}>;

let cache: null | {
	land: string;
	borders: string;
	graticule: string;
	countries: Record<string, string>;
} = null;

export const getGeo = () => {
	if (cache) return cache;
	const land = pathGen(feature(topo, topo.objects.land) as any) ?? '';
	const borders =
		pathGen(mesh(topo, countriesObj, (a, b) => a !== b) as any) ?? '';
	const graticule =
		pathGen(geoGraticule().step([15, 15]).extentMajor([[-180, -80], [180, 80]])() as any) ?? '';
	const countries: Record<string, string> = {};
	const fc = feature(topo, countriesObj) as any;
	for (const f of fc.features) {
		countries[String(f.id)] = pathGen(f) ?? '';
	}
	cache = {land, borders, graticule, countries};
	return cache;
};

/** Line of latitude / longitude in world space (for tropic / equator lines). */
export const parallel = (lat: number) => {
	const [, y] = project([0, lat]);
	return y;
};
