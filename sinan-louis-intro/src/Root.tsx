import React from 'react';
import {Composition} from 'remotion';
import {FoodReise} from './FoodReise';
import {LAND, UNIVERSAL} from './config/presets';
import {computeTiming, FPS, SH, SW} from './timeline';
import type {IntroProps} from './config/types';

const calc = ({props}: {props: IntroProps}) => ({durationInFrames: computeTiming(props).end});
import {loadFonts} from './fonts';

loadFonts();

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="FoodReiseUniversal" component={FoodReise} durationInFrames={600} calculateMetadata={calc} fps={FPS} width={SW} height={SH} defaultProps={UNIVERSAL} />
		<Composition id="FoodReiseLand" component={FoodReise} durationInFrames={600} calculateMetadata={calc} fps={FPS} width={SW} height={SH} defaultProps={LAND} />
	</>
);
