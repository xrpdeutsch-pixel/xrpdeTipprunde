import React from 'react';
import {staticFile} from 'remotion';
import {FONT_CAPS, FONT_ITALIC, FONT_MAP} from '../theme';

/* Logo file: circle centre + radius in the source image (public/logo.jpg, 1206 x 1422). */
const LOGO = {w: 1206, h: 1422, cx: 605, cy: 775, r: 585};

/**
 * Leather-bound cover of the map folio (gold tooling + logo medallion).
 * Drawn in cover space: w x h world units. It is split down the middle
 * across the two folded flaps, so the cover opens like two doors.
 */
export const Cover: React.FC<{w: number; h: number; title: string; subtitle: string; frame: number; idp: string; glow: number}> = ({
	w,
	h,
	title,
	subtitle,
	frame,
	idp,
	glow,
}) => {
	const cx = w / 2;
	const my = 1230; // medallion centre
	const R = 520;
	const s = R / LOGO.r;
	const id = (x: string) => `${idp}-${x}`;
	// moving glint across the gold
	const sweep = ((frame - 20) / 70) * 3600 - 800;

	const gold = `url(#${id('gold')})`;
	const corner = (x: number, y: number, sx: number, sy: number, k: string) => (
		<g key={k} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
			<path d="M0 0 L 260 0 L 0 260 Z" fill={gold} opacity={0.95} />
			<path d="M0 0 L 260 0 L 0 260 Z" fill="none" stroke="#3a1a06" strokeWidth={6} />
			<circle cx={70} cy={70} r={22} fill="#5a3410" stroke={gold} strokeWidth={8} />
			<path d="M120 40 q 60 10 100 -10 M40 120 q 10 60 -10 100" stroke="#3a1a06" strokeWidth={6} fill="none" />
		</g>
	);
	const flourish = (y: number, flip: number, k: string) => (
		<g key={k} transform={`translate(${cx} ${y}) scale(1 ${flip})`} fill="none" stroke={gold} strokeWidth={9} strokeLinecap="round">
			<path d="M-640 0 C -480 0, -420 -70, -300 -50 C -220 -36, -200 30, -130 20 C -70 12, -50 -30, 0 -30 C 50 -30, 70 12, 130 20 C 200 30, 220 -36, 300 -50 C 420 -70, 480 0, 640 0" />
			<path d="M-300 -50 c -30 -50 -110 -40 -100 10 M300 -50 c 30 -50 110 -40 100 10" />
			<circle cx={0} cy={-30} r={16} fill={gold} />
		</g>
	);
	const beads = Array.from({length: 72}).map((_, i) => {
		const a = (i / 72) * Math.PI * 2;
		return <circle key={i} cx={cx + Math.cos(a) * (R + 62)} cy={my + Math.sin(a) * (R + 62)} r={10} fill={gold} />;
	});

	return (
		<g>
			<defs>
				<linearGradient id={id('gold')} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={w} y2={h * 0.35}>
					<stop offset="0" stopColor="#7a4e16" />
					<stop offset="0.25" stopColor="#e9c46a" />
					<stop offset="0.4" stopColor="#fff1b8" />
					<stop offset="0.55" stopColor="#c8922e" />
					<stop offset="0.8" stopColor="#f3d27a" />
					<stop offset="1" stopColor="#8a5a1a" />
				</linearGradient>
				<linearGradient id={id('glint')} gradientUnits="userSpaceOnUse" x1={sweep - 300} y1={0} x2={sweep + 300} y2={500}>
					<stop offset="0" stopColor="#fff" stopOpacity={0} />
					<stop offset="0.5" stopColor="#fff8dc" stopOpacity={0.95} />
					<stop offset="1" stopColor="#fff" stopOpacity={0} />
				</linearGradient>
				<clipPath id={id('logo')}>
					<circle cx={cx} cy={my} r={R} />
				</clipPath>
				<radialGradient id={id('vig')} cx="0.5" cy="0.5" r="0.5">
					<stop offset="0.7" stopColor="#000" stopOpacity={0} />
					<stop offset="1" stopColor="#000" stopOpacity={0.55} />
				</radialGradient>
				<filter id={id('glow')} x="-30%" y="-30%" width="160%" height="160%">
					<feGaussianBlur stdDeviation={28} />
				</filter>
			</defs>

			{/* blind-tooled (dark) frames + gold frames */}
			<rect x={60} y={60} width={w - 120} height={h - 120} fill="none" stroke="#1c0904" strokeWidth={26} opacity={0.6} />
			<rect x={90} y={90} width={w - 180} height={h - 180} fill="none" stroke={gold} strokeWidth={10} />
			<rect x={120} y={120} width={w - 240} height={h - 240} fill="none" stroke={gold} strokeWidth={4} />
			<rect x={170} y={170} width={w - 340} height={h - 340} fill="none" stroke="#1c0904" strokeWidth={10} opacity={0.5} />
			{corner(0, 0, 1, 1, 'a')}
			{corner(w, 0, -1, 1, 'b')}
			{corner(0, h, 1, -1, 'c')}
			{corner(w, h, -1, -1, 'd')}

			{/* titles */}
			<text x={cx} y={330} textAnchor="middle" fontFamily={FONT_MAP} fontSize={76} letterSpacing={30} fill={gold}>
				ORBIS TERRARUM
			</text>
			<text x={cx + 5} y={530 + 7} textAnchor="middle" fontFamily={FONT_CAPS} fontWeight={900} fontSize={128} letterSpacing={12} fill="#140603" opacity={0.7}>
				TABULA CULINARIA
			</text>
			<text x={cx} y={530} textAnchor="middle" fontFamily={FONT_CAPS} fontWeight={900} fontSize={128} letterSpacing={12} fill={gold} stroke="#3a1a06" strokeWidth={3}>
				TABULA CULINARIA
			</text>
			{flourish(610, 1, 'f1')}

			{/* logo medallion */}
			<circle cx={cx} cy={my} r={R + 40} fill="#e8262e" opacity={0.55 * glow} filter={`url(#${id('glow')})`} />
			<circle cx={cx + 14} cy={my + 22} r={R + 92} fill="#000" opacity={0.45} />
			<circle cx={cx} cy={my} r={R + 92} fill={gold} stroke="#3a1a06" strokeWidth={6} />
			<circle cx={cx} cy={my} r={R + 34} fill="#2a0e06" />
			{beads}
			<g clipPath={`url(#${id('logo')})`}>
				<rect x={cx - R} y={my - R} width={R * 2} height={R * 2} fill="#050303" />
				<image href={staticFile('logo.jpg')} x={cx - LOGO.cx * s} y={my - LOGO.cy * s} width={LOGO.w * s} height={LOGO.h * s} preserveAspectRatio="none" />
				<circle cx={cx} cy={my} r={R} fill={`url(#${id('vig')})`} />
			</g>
			<circle cx={cx} cy={my} r={R} fill="none" stroke="#3a1a06" strokeWidth={10} />

			{flourish(1930, -1, 'f2')}
			<text x={cx} y={2080} textAnchor="middle" fontFamily={FONT_CAPS} fontWeight={900} fontSize={120} letterSpacing={26} fill={gold} stroke="#3a1a06" strokeWidth={2}>
				{title}
			</text>
			<text x={cx} y={2190} textAnchor="middle" fontFamily={FONT_ITALIC} fontStyle="italic" fontSize={70} letterSpacing={10} fill={gold}>
				{subtitle.toLowerCase().replace('-', ' · ')}
			</text>

			{/* glint sweeping over the gold tooling */}
			<g style={{mixBlendMode: 'screen'}} opacity={0.75}>
				<rect x={90} y={90} width={w - 180} height={h - 180} fill="none" stroke={`url(#${id('glint')})`} strokeWidth={10} />
				<text x={cx} y={530} textAnchor="middle" fontFamily={FONT_CAPS} fontWeight={900} fontSize={128} letterSpacing={12} fill={`url(#${id('glint')})`}>
					TABULA CULINARIA
				</text>
				<text x={cx} y={2080} textAnchor="middle" fontFamily={FONT_CAPS} fontWeight={900} fontSize={120} letterSpacing={26} fill={`url(#${id('glint')})`}>
					{title}
				</text>
				<circle cx={cx} cy={my} r={R + 62} fill="none" stroke={`url(#${id('glint')})`} strokeWidth={30} />
			</g>
		</g>
	);
};
