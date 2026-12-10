import React from 'react';
import {Composition} from 'remotion';
import {Brokers, DUR_BROKERS} from './Brokers';

export const Root: React.FC = () => (
  <Composition id="Brokers" component={Brokers} durationInFrames={Math.round(DUR_BROKERS * 30)} fps={30} width={1080} height={1920} />
);
