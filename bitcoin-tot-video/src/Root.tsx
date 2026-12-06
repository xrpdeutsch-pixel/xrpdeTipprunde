import React from 'react';
import {Composition} from 'remotion';
import {BitcoinIstTot} from './BitcoinIstTot';
import {DURATION, FPS, H, W} from './timeline';
import {loadFonts} from './fonts';

loadFonts();

export const RemotionRoot: React.FC = () => (
	<Composition id="BitcoinIstTot" component={BitcoinIstTot} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
);
