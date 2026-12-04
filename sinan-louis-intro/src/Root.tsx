import React from 'react';
import {Composition} from 'remotion';
import {FoodReise} from './FoodReise';
import {LAND, UNIVERSAL} from './config/presets';
import {DURATION, FPS, SH, SW} from './timeline';
import {loadFonts} from './fonts';

loadFonts();

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="FoodReiseUniversal" component={FoodReise} durationInFrames={DURATION} fps={FPS} width={SW} height={SH} defaultProps={UNIVERSAL} />
		<Composition id="FoodReiseLand" component={FoodReise} durationInFrames={DURATION} fps={FPS} width={SW} height={SH} defaultProps={LAND} />
	</>
);
