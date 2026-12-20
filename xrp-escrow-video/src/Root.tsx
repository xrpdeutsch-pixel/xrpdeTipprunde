import React from 'react';
import {Composition} from 'remotion';
import {XrpEscrow, Poster} from './XrpEscrow';
import {DURATION, FPS, H, W} from './timeline';
import {loadFonts} from './fonts';

loadFonts();

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="XrpEscrow" component={XrpEscrow} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
		<Composition id="Poster" component={Poster} durationInFrames={1} fps={FPS} width={1080} height={1350} />
	</>
);
