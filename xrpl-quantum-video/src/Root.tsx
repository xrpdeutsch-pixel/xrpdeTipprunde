import React from 'react';
import {Composition} from 'remotion';
import {XrplQuantum} from './XrplQuantum';
import {DURATION, FPS, H, W} from './timeline';
import {loadFonts} from './fonts';

loadFonts();

export const RemotionRoot: React.FC = () => <Composition id="XrplQuantum" component={XrplQuantum} durationInFrames={DURATION} fps={FPS} width={W} height={H} />;
