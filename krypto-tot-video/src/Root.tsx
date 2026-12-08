import React from 'react';
import {Composition} from 'remotion';
import {IstKryptoTot} from './IstKryptoTot';
import {DURATION, FPS, H, W} from './timeline';
import {loadFonts} from './fonts';

loadFonts();

export const RemotionRoot: React.FC = () => <Composition id="IstKryptoTot" component={IstKryptoTot} durationInFrames={DURATION} fps={FPS} width={W} height={H} />;
