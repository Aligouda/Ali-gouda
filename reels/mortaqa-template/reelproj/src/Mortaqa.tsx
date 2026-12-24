import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, cancelRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Lesson} from './lesson';
import {MOVE, area, frameAt, lerpRect, stops} from './layout';
import {At, INK, Logo, SceneView} from './Scenes';
import {FONTS, FRAME, QAT, inOut, prog} from './theme';

export const FPS = 30;
export const sceneStarts = (l: Lesson) => {
  let f = 0;
  return l.scenes.map((s) => { const from = f; f += Math.round(s.dur * FPS); return from; });
};
export const totalFrames = (l: Lesson) => l.scenes.reduce((n, s) => n + Math.round(s.dur * FPS), 0);

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FONTS.map((f) => new FontFace(f.family, `url(${staticFile(f.file)})`, {weight: f.weight}).load()))
      .then((l) => { l.forEach((f) => (document as any).fonts.add(f)); continueRender(h); })
      .catch(cancelRender);
  }, [h]);
};

export const Mortaqa: React.FC<Lesson> = (lesson) => {
  useFonts();
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const a = area(W, H);
  const full = {x: 0, y: 0, w: W, h: H, r: 0};
  const starts = sceneStarts(lesson);
  const cut = Math.round(MOVE * FPS);

  // The frame's path through every scene, in seconds from the start of the video.
  const keys = lesson.scenes.flatMap((s, i) => stops(s, a).map((k) => ({...k, at: k.at + starts[i] / FPS})));
  const now = Math.max(0, starts.filter((f) => f <= frame).length - 1);
  const scene = lesson.scenes[now];

  return (
    <AbsoluteFill>
      {lesson.scenes.map((s, i) => {
        // Each scene opens out of the frame where the last scene left it.
        const len = Math.round(s.dur * FPS) + (i + 1 < lesson.scenes.length ? cut : 0);
        const from = frameAt(keys, (starts[i] - 1) / FPS);
        const c = lerpRect(i ? prog(frame, starts[i], cut, inOut) : 1, from, full);
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len} name={`${i + 1} ${s.type}`}
            style={{clipPath: `inset(${c.y}px ${W - c.x - c.w}px ${H - c.y - c.h}px ${c.x}px round ${c.r}px)`}}>
            <SceneView s={s} t={(frame - starts[i]) / FPS} a={a} />
            <div style={{position: 'absolute', left: a.x, right: a.x, top: a.headY, display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: INK[s.type].head}}>
              <span dir="auto" style={{fontFamily: QAT, fontWeight: 500, fontSize: 34}}>{lesson.course}</span>
              {s.type !== 'outro' && <Logo size={46} color={INK[s.type].head} />}
            </div>
          </Sequence>
        );
      })}
      <At r={frameAt(keys, frame / FPS)} style={{border: `${FRAME}px solid ${INK[scene.type].frame}`}} />
      {lesson.audio && <Audio src={staticFile(lesson.audio)} />}
    </AbsoluteFill>
  );
};
