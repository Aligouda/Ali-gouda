import React from 'react';
import {Composition} from 'remotion';
import {DUR_MOTHERBOARD, Motherboard} from './Motherboard';

export const Root: React.FC = () => (
  <Composition id="Motherboard" component={Motherboard} durationInFrames={Math.round(DUR_MOTHERBOARD * 30)} fps={30} width={1080} height={1920} />
);
