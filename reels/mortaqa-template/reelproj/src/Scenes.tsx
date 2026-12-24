import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useVideoConfig} from 'remotion';
import type {Scene} from './lesson';
import * as G from './layout';
import type {Area, Rect} from './layout';
import {Headline, Mixed, fit} from './Text';
import {BRAND_NAME, C, FRAME, KOM, LOGO, QAT, inOut, mix, prog} from './theme';

type Of<T extends Scene['type']> = Extract<Scene, {type: T}>;
type P<T extends Scene['type']> = {s: Of<T>; t: number; a: Area};

export const At: React.FC<{r: Rect; style?: React.CSSProperties; children?: React.ReactNode}> = ({r, style, children}) => (
  <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r, boxSizing: 'border-box', ...style}}>{children}</div>
);
const center: React.CSSProperties = {display: 'flex', alignItems: 'center', justifyContent: 'center'};
const inset = (r: Rect, px: number, py = px): Rect => ({...r, x: r.x + px, y: r.y + py, w: r.w - px * 2, h: r.h - py * 2});

export const Logo: React.FC<{size: number; color: string}> = ({size, color}) =>
  LOGO ? <Img src={staticFile(LOGO)} style={{height: size * 1.3, objectFit: 'contain'}} />
    : <span dir="ltr" style={{fontFamily: QAT, fontWeight: 900, fontSize: size, lineHeight: 1, color}}>{BRAND_NAME}</span>;

const Title: React.FC<{text: string; t: number; a: Area; color: string}> = ({text, t, a, color}) => {
  const r = G.titleBox(a);
  return (
    <At r={r} style={{display: 'flex', alignItems: 'center'}}>
      <div style={{width: '100%'}}><Headline text={text} t={t} at={0.25} align="right" color={color} size={fit(text, r.w, a.tall ? r.h : 420, a.tall ? 104 : 100)} /></div>
    </At>
  );
};

const Question: React.FC<P<'question'>> = ({s, t, a}) => {
  const r = G.questionBox(a), inner = inset(r, 60, 50);
  const big = a.tall ? 1500 : 1250;
  return (
    <AbsoluteFill style={{background: C.green, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: a.tall ? -210 : -60, top: a.H / 2 - big * 0.72, fontFamily: KOM, fontSize: big, lineHeight: 1.4, color: C.greenLift}}>؟</div>
      <At r={r} style={{background: C.green}} />
      <At r={inner} style={center}><Headline text={s.text} t={t} at={0.1} color={C.cream} size={fit(s.text, inner.w, inner.h, 160)} /></At>
    </AbsoluteFill>
  );
};

const Points: React.FC<P<'points'>> = ({s, t, a}) => {
  const n = s.points.length;
  const longest = s.points.reduce((x, p) => (p.text.length > x.length ? p.text : x), '');
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <Title text={s.title} t={t} a={a} color={C.green} />
      {s.points.map((p, i) => {
        const at = i ? G.itemAt(s, i, n, p.at) : 0.1;
        const next = i + 1 < n ? G.itemAt(s, i + 1, n, s.points[i + 1].at) : Infinity;
        const come = prog(t, at + 0.25, 0.4), on = come * (1 - prog(t, next, 0.4, inOut));
        const r = G.pointBox(a, i, n), num = Math.min(130, r.h * 0.6);
        return (
          <At key={i} r={r} style={{overflow: 'hidden', background: C.paper, opacity: come}}>
            <div style={{position: 'absolute', inset: 0, background: C.green, opacity: on}} />
            <div dir="rtl" style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 36, padding: '0 44px'}}>
              <div style={{fontFamily: KOM, fontSize: num, lineHeight: 1, width: num * 0.75, textAlign: 'center', flexShrink: 0, color: on > 0.5 ? C.yellow : C.green}}>{i + 1}</div>
              <div style={{fontFamily: QAT, fontWeight: 700, lineHeight: 1.35, fontSize: fit(longest, r.w - 260, r.h * 0.8, a.tall ? 62 : 58), color: on > 0.5 ? C.cream : C.green}}><Mixed>{p.text}</Mixed></div>
            </div>
          </At>
        );
      })}
    </AbsoluteFill>
  );
};

const Labeled: React.FC<P<'image'>> = ({s, t, a}) => {
  const img = G.imageBox(a, s.aspect), n = s.boxes.length;
  const show = prog(t, 0.1, 0.5);
  return (
    <AbsoluteFill style={{background: C.green}}>
      <Title text={s.title} t={t} a={a} color={C.cream} />
      <At r={img} style={{overflow: 'hidden', opacity: show}}><Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></At>
      {s.boxes.map((b, i) => {
        const at = i ? G.itemAt(s, i, n, b.at) : 0;
        const p = prog(t, at + G.MOVE - 0.1, 0.35);
        const r = G.partBox(img, b), top = b.side !== 'bottom';
        return (
          <React.Fragment key={i}>
            {/* the travelling frame leaves a copy of itself on each part */}
            <At r={r} style={{border: `${FRAME}px solid ${C.yellow}`, opacity: t >= at + G.MOVE ? 1 : 0}} />
            <div style={{position: 'absolute', left: r.x + r.w / 2, top: top ? r.y - 12 : r.y + r.h + 12, translate: `-50% ${top ? -100 : 0}%`, opacity: p}}>
              <div style={{background: C.cream, color: C.green, borderRadius: 14, padding: '8px 22px 10px', fontFamily: QAT, fontWeight: 700, fontSize: a.tall ? 38 : 32, lineHeight: 1.2, whiteSpace: 'nowrap', scale: String(mix(p, 0.85, 1)), transformOrigin: top ? 'bottom' : 'top'}}><Mixed>{b.label}</Mixed></div>
            </div>
          </React.Fragment>
        );
      })}
      {s.credit && <div style={{position: 'absolute', left: img.x, top: img.y + img.h + 14, fontFamily: QAT, fontSize: 22, color: C.cream}}>{s.credit}</div>}
    </AbsoluteFill>
  );
};

const Equation: React.FC<P<'equation'>> = ({s, t, a}) => {
  const n = s.lines.length, res = G.resultBox(a, n);
  const longest = Math.max(...s.lines.map((l) => l.length));
  const step = (s.dur - 2) / (n + 1);
  const p = prog(t, 0.5 + n * step, 0.45);
  return (
    <AbsoluteFill style={{background: C.cream}}>
      <Title text={s.title} t={t} a={a} color={C.green} />
      {s.lines.map((l, i) => {
        const r = G.equationRow(a, i, n), q = prog(t, 0.5 + i * step, 0.8, inOut);
        return (
          <At key={i} r={r} style={{...center, borderBottom: `3px solid rgba(11,64,48,${0.25 * q})`}}>
            <div dir="ltr" style={{fontFamily: QAT, fontWeight: 700, whiteSpace: 'nowrap', color: C.green, fontSize: Math.min(76, r.w / (longest * 0.56)), clipPath: `inset(-20% ${(1 - q) * 100}% -20% 0)`}}>{l}</div>
          </At>
        );
      })}
      <At r={res} style={{...center, background: C.green}}>
        <div dir="ltr" style={{fontFamily: QAT, fontWeight: 900, whiteSpace: 'nowrap', color: C.yellow, fontSize: Math.min(170, (res.w - 120) / (s.result.length * 0.58)), opacity: p, scale: String(mix(p, 0.9, 1))}}>{s.result}</div>
      </At>
    </AbsoluteFill>
  );
};

const Speaker: React.FC<P<'speaker'>> = ({s, t, a}) => {
  const {fps} = useVideoConfig();
  const r = G.speakerBox(a), p = prog(t, 0.35, 0.45);
  const u = a.tall ? 1080 : 760;
  return (
    <AbsoluteFill style={{background: C.greenLift, overflow: 'hidden'}}>
      {s.src ? (
        <OffthreadVideo src={staticFile(s.src)} trimBefore={Math.round((s.startFrom ?? 0) * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      ) : (
        <svg width={u} height={u * 1.3} viewBox="0 0 100 130" style={{position: 'absolute', left: (a.W - u) / 2, bottom: 0}}>
          <circle cx={50} cy={42} r={21} fill={C.greenDeep} /><path d="M4 130 C4 92 24 72 50 72 C76 72 96 92 96 130 Z" fill={C.greenDeep} />
        </svg>
      )}
      <At r={r} style={{background: C.cream, opacity: prog(t, 0.2, 0.3)}}>
        <div dir="rtl" style={{height: '100%', padding: '0 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: p, color: C.green}}>
          <div style={{fontFamily: KOM, fontSize: 62, lineHeight: 1.3}}><Mixed>{s.name}</Mixed></div>
          <div style={{fontFamily: QAT, fontWeight: 500, fontSize: 36, lineHeight: 1.3}}><Mixed>{s.role}</Mixed></div>
        </div>
      </At>
    </AbsoluteFill>
  );
};

const Takeaway: React.FC<P<'takeaway'>> = ({s, t, a}) => {
  const r = G.takeawayBox(a), inner = inset(r, 70, 60);
  return (
    <AbsoluteFill style={{background: C.yellow}}>
      <At r={inner} style={center}><Headline text={s.text} t={t} at={0.25} color={C.green} mark={C.green} markInk={C.yellow} size={fit(s.text, inner.w, inner.h, 150)} /></At>
    </AbsoluteFill>
  );
};

const Outro: React.FC<P<'outro'>> = ({s, t, a}) => {
  const r = G.logoBox(a), p = prog(t, 0.3, 0.5);
  return (
    <AbsoluteFill style={{background: C.green}}>
      <At r={r} style={{...center, opacity: p}}><Logo size={120} color={C.cream} /></At>
      <div style={{position: 'absolute', left: a.x, width: a.w, top: r.y + r.h + 70}}>
        <Headline text={s.text} t={t} at={0.5} color={C.cream} size={fit(s.text, a.w, 260, 100)} />
        {s.handle && <div dir="ltr" style={{textAlign: 'center', marginTop: 24, fontFamily: QAT, fontWeight: 700, fontSize: 44, color: C.yellow, opacity: prog(t, 0.9)}}>{s.handle}</div>}
      </div>
    </AbsoluteFill>
  );
};

const MAP: {[K in Scene['type']]: React.FC<P<K>>} = {
  question: Question, points: Points, image: Labeled, equation: Equation, speaker: Speaker, takeaway: Takeaway, outro: Outro,
};
export const SceneView: React.FC<{s: Scene; t: number; a: Area}> = (props) => {
  const V = MAP[props.s.type] as React.FC<{s: Scene; t: number; a: Area}>;
  return <V {...props} />;
};

// Ink of the header and of the travelling frame on each scene's ground.
export const INK: Record<Scene['type'], {head: string; frame: string}> = {
  question: {head: C.cream, frame: C.yellow}, points: {head: C.green, frame: C.yellow}, image: {head: C.cream, frame: C.yellow},
  equation: {head: C.green, frame: C.yellow}, speaker: {head: C.cream, frame: C.yellow}, takeaway: {head: C.green, frame: C.green}, outro: {head: C.cream, frame: C.yellow},
};
