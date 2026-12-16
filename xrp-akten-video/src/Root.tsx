import React from 'react';
import {Composition} from 'remotion';
import {XrpAkten} from './XrpAkten';
import {DURATION, FPS, H, W} from './timeline';
import {loadFonts} from './fonts';

loadFonts();

export const RemotionRoot: React.FC = () => <Composition id="XrpAkten" component={XrpAkten} durationInFrames={DURATION} fps={FPS} width={W} height={H} />;
