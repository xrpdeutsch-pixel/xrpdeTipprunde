import React from 'react';
import {Composition} from 'remotion';
import {IstXrpTot} from './IstXrpTot';
import {DURATION, FPS, H, W} from './timeline';
import {loadFonts} from './fonts';

loadFonts();

export const RemotionRoot: React.FC = () => <Composition id="IstXrpTot" component={IstXrpTot} durationInFrames={DURATION} fps={FPS} width={W} height={H} />;
