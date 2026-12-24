import React from 'react';
import {Composition} from 'remotion';
import {FPS, Mortaqa, totalFrames} from './Mortaqa';
import {SAMPLE, type Lesson} from './lesson';

const size = {
  MortaqaVertical: [1080, 1920],
  MortaqaHorizontal: [1920, 1080],
} as const;

export const Root: React.FC = () => (
  <>
    {Object.entries(size).map(([id, [width, height]]) => (
      <Composition key={id} id={id} component={Mortaqa} defaultProps={SAMPLE} fps={FPS} width={width} height={height}
        durationInFrames={totalFrames(SAMPLE)}
        calculateMetadata={({props}: {props: Lesson}) => ({durationInFrames: totalFrames(props)})} />
    ))}
  </>
);
