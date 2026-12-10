import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Composition, Easing, continueRender, delayRender,
  interpolate, staticFile, useCurrentFrame,
} from 'remotion';
import data from './words.json';
import {Glass, DUR_GLASS} from './Glass';
import {GlassMusic, DUR_MUSIC} from './GlassMusic';
import {GlassLight, DUR_LIGHT} from './GlassLight';

// ---------- timing helpers (from the skill) ----------
const FPS = 30;
const s = (x: number) => Math.round(x * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const W = (i: number) => data.words[i].t0;
const prog = (g: number, at: number, d = 9, e = ease) =>
  interpolate(g, [s(at), s(at) + d], [0, 1], {...clamp, easing: e});
const rv = (g: number, at: number, d = 9) => {
  const p = prog(g, at, d);
  return {opacity: p, filter: `blur(${(1 - p) * 12}px)`, transform: `translateY(${(1 - p) * 26}px)`};
};

// ---------- brand ----------
const INK = '#170C1F', INK2 = '#2A1238', CREAM = '#F4EFE6', LIME = '#D4FF00', MAUVE = '#B57BD6';
const FONT = 'KOM';

// ---------- canvas layout: beat anchors ----------
const A = [
  {x: 0, y: 800},     // B0 towers
  {x: 380, y: 2300},  // B1 clock
  {x: -200, y: 3800}, // B2 coins
  {x: 300, y: 5300},  // B3 calendar
  {x: -150, y: 6800}, // B4 developer
  {x: 200, y: 8300},  // B5+B6 send / final
];
const DUR = 13.3;

// camera keys [sec, x, y, zoom, rot]
const K: number[][] = [
  [0, 0, 800, 1, 0], [1.9, 0, 800, 1.04, 0],
  [2.6, 380, 2300, 1, -3], [3.4, 380, 2300, 1.04, -3],
  [3.95, -200, 3800, 1, 2], [5.62, -200, 3800, 1.04, 2],
  [6.15, 300, 5300, 1, -2], [7.5, 300, 5300, 1.03, -2],
  [7.95, -150, 6800, 1, 2], [8.7, -150, 6800, 1.03, 2],
  [9.2, 200, 8250, 1, 0], [9.85, 200, 8250, 1.01, 0],
  [10.25, 200, 8480, 1.02, 0], [11.9, 200, 8480, 1.06, 0],
  [12.8, 120, 4500, 0.2, 0], [DUR, 120, 4500, 0.195, 0],
];
const cam = (g: number) => {
  const f = (j: number) => interpolate(g, K.map((k) => s(k[0])), K.map((k) => k[j]), {...clamp, easing: inOut});
  return {transform: `translate(540px,960px) rotate(${f(4)}deg) scale(${f(3)}) translate(${-f(1)}px,${-f(2)}px)`, transformOrigin: '0 0'};
};

// ---------- ribbon path through the beats ----------
type Pt = [number, number];
const SIDE = 485;
const sd = (i: number) => (i % 2 === 0 ? 1 : -1);
const Q: Pt[] = A.map((a, i) => [a.x + sd(i) * SIDE, a.y - 150]);
const START: Pt = [Q[0][0], Q[0][1] - 900];
const segs: Pt[][] = [];
segs.push([START, [START[0], START[1] + 300], [Q[0][0], Q[0][1] - 300], Q[0]]);
for (let i = 0; i < Q.length - 1; i++) {
  const a = Q[i], b = Q[i + 1];
  segs.push([a, [a[0] + sd(i) * 40, a[1] + 850], [b[0] - sd(i + 1) * -40, b[1] - 850], b]);
}
const bez = (p: Pt[], t: number): Pt => {
  const u = 1 - t;
  return [0, 1].map((k) =>
    u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]) as Pt;
};
const segLen = segs.map((p) => {
  let L = 0, prev = p[0];
  for (let i = 1; i <= 60; i++) {const c = bez(p, i / 60); L += Math.hypot(c[0] - prev[0], c[1] - prev[1]); prev = c;}
  return L;
});
const TOTAL = segLen.reduce((a, b) => a + b, 0);
const frac = segLen.map((_, i) => segLen.slice(0, i + 1).reduce((a, b) => a + b, 0) / TOTAL); // frac at Q[i]
const PATH = 'M' + START.join(',') + segs.map((p) => ` C${p[1].join(',')} ${p[2].join(',')} ${p[3].join(',')}`).join('');
const RIB_T = [0.0, 1.0, 2.6, 3.95, 6.15, 7.95, 9.2];
const RIB_P = [0, ...frac];

// ---------- text ----------
type Wd = {i: number; tone?: 'key' | 'help' | 'accent'};
const toneStyle = (t?: string) =>
  t === 'help' ? {color: CREAM, opacity: 0.45} : t === 'accent' ? {color: LIME} : {color: CREAM};

const Word: React.FC<{g: number; w: Wd; size: number; children?: React.ReactNode}> = ({g, w, size, children}) => {
  const r = rv(g, W(w.i));
  const t = toneStyle(w.tone);
  return (
    <span style={{display: 'inline-block', position: 'relative', fontSize: size, ...r, opacity: r.opacity * ((t as any).opacity ?? 1), color: t.color}}>
      {children ?? data.words[w.i].w}
    </span>
  );
};

const Line: React.FC<{g: number; ws: Wd[]; size?: number; render?: (w: Wd) => React.ReactNode}> = ({g, ws, size = 104, render}) => (
  <div style={{display: 'flex', direction: 'rtl', justifyContent: 'center', gap: size * 0.26, lineHeight: 1.25, flexWrap: 'nowrap'}}>
    {ws.map((w) => (render ? <React.Fragment key={w.i}>{render(w)}</React.Fragment> : <Word key={w.i} g={g} w={w} size={size} />))}
  </div>
);

// smooth kashida: right part + ZWJ | one tatweel in a growing box | ZWJ + left part
const kash = (g: number, at: number, a: string, b: string, n = 5) =>
  a + 'ـ'.repeat(Math.round(interpolate(g, [s(at), s(at) + 12], [0, n], {...clamp, easing: ease}))) + b;
const Kash: React.FC<{g: number; at: number; right: string; left: string; size: number; color: string; max?: number}> = ({g, at, right, left, size, color, max = 7}) => {
  const k = 1 + interpolate(g, [s(at), s(at) + 14], [0, max], {...clamp, easing: ease});
  const tw = size * 0.27;
  return (
    <span style={{display: 'inline-flex', direction: 'rtl', alignItems: 'baseline', color}}>
      <span>{right + '‍'}</span>
      <span style={{display: 'inline-block', width: tw * k, overflow: 'hidden', position: 'relative', height: size * 1.25}}>
        <span style={{position: 'absolute', right: 0, top: 0, display: 'inline-block', width: tw, transform: `scaleX(${k})`, transformOrigin: 'right center'}}>
          {'‍ـ‍'}
        </span>
      </span>
      <span>{'‍' + left}</span>
    </span>
  );
};

// ---------- hero objects ----------
const float = (g: number, ph = 0) => Math.sin(g / 22 + ph) * 8;
const Shadow: React.FC<{w: number; y: number}> = ({w, y}) => (
  <div style={{position: 'absolute', left: 450 - w / 2, top: y, width: w, height: 40, borderRadius: '50%', background: 'rgba(0,0,0,0.45)', filter: 'blur(18px)'}} />
);
const tiltIn = (g: number, at: number) => {
  const p = prog(g, at, 16);
  return {opacity: p, transform: `perspective(1600px) rotateX(${(1 - p) * 35}deg) translateY(${(1 - p) * 60}px)`};
};

const Towers: React.FC<{g: number}> = ({g}) => {
  const heights = [300, 400, 250];
  const xs = [250, 390, 540];
  const pinP = prog(g, W(4), 12);
  return (
    <div style={{position: 'relative', width: 900, height: 520}}>
      <Shadow w={480} y={470} />
      <svg width={900} height={520} style={{position: 'absolute', ...tiltIn(g, W(2)), transform: `${tiltIn(g, W(2)).transform} translateY(${float(g)}px)`}}>
        {heights.map((h, i) => {
          const p = prog(g, W(2) + i * 0.12, 14);
          const hh = h * p;
          return (
            <g key={i}>
              <rect x={xs[i]} y={480 - hh} width={120} height={hh} rx={14} fill={i === 1 ? CREAM : MAUVE} opacity={i === 1 ? 1 : 0.85} />
              {Array.from({length: Math.floor(hh / 50)}).map((_, r) => (
                <g key={r}>
                  <rect x={xs[i] + 22} y={480 - hh + 26 + r * 50} width={26} height={22} rx={4} fill={INK} opacity={0.55} />
                  <rect x={xs[i] + 72} y={480 - hh + 26 + r * 50} width={26} height={22} rx={4} fill={INK} opacity={0.55} />
                </g>
              ))}
            </g>
          );
        })}
        {/* pin + ripple rings over the middle tower */}
        {[0, 1, 2].map((k) => {
          const rp = interpolate((g - s(W(4)) - k * 8) % 45, [0, 45], [0, 1], clamp);
          return g > s(W(4)) + k * 8 ? (
            <ellipse key={k} cx={450} cy={70} rx={20 + rp * 90} ry={8 + rp * 30} fill="none" stroke={LIME} strokeWidth={4} opacity={(1 - rp) * 0.8} />
          ) : null;
        })}
        <g transform={`translate(450 ${70 - (1 - pinP) * 120}) scale(${pinP})`} opacity={pinP}>
          <path d="M0,0 C-40,-50 -42,-80 0,-100 C42,-80 40,-50 0,0 Z" fill={LIME} />
          <circle cx={0} cy={-66} r={14} fill={INK} />
        </g>
      </svg>
    </div>
  );
};

const Clock: React.FC<{g: number}> = ({g}) => {
  const p = prog(g, W(5), 14);
  const ang = interpolate(g, [s(W(5)), s(W(6)) + 20], [0, 300], {...clamp, easing: inOut});
  return (
    <div style={{position: 'relative', width: 900, height: 460}}>
      <Shadow w={300} y={410} />
      <svg width={900} height={460} style={{position: 'absolute', opacity: p, transform: `scale(${0.6 + 0.4 * p}) translateY(${float(g, 1)}px)`, transformOrigin: '450px 230px'}}>
        <circle cx={450} cy={220} r={170} fill={CREAM} />
        <circle cx={450} cy={220} r={150} fill="none" stroke={INK} strokeWidth={6} opacity={0.15} />
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={450} y1={70 + 12} x2={450} y2={70 + (i % 3 === 0 ? 46 : 32)} stroke={INK} strokeWidth={i % 3 === 0 ? 10 : 5} strokeLinecap="round" transform={`rotate(${i * 30} 450 220)`} />
        ))}
        <line x1={450} y1={220} x2={450} y2={130} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${ang / 12} 450 220)`} />
        <line x1={450} y1={220} x2={450} y2={92} stroke={LIME} strokeWidth={8} strokeLinecap="round" transform={`rotate(${ang} 450 220)`} style={{filter: 'drop-shadow(0 0 2px #000)'}} />
        <circle cx={450} cy={220} r={14} fill={INK} />
      </svg>
    </div>
  );
};

const Coins: React.FC<{g: number}> = ({g}) => (
  <div style={{position: 'relative', width: 900, height: 440}}>
    <Shadow w={320} y={400} />
    <svg width={900} height={440} style={{position: 'absolute', transform: `translateY(${float(g, 2)}px)`}}>
      {[0, 1, 2].map((k) => {
        const p = prog(g, W(9) + k * 0.13, 12, Easing.bezier(0.34, 1.56, 0.64, 1));
        const y = 370 - k * 46 - (1 - p) * 260;
        return (
          <g key={k} opacity={Math.min(1, p * 2)}>
            <rect x={340} y={y - 14} width={220} height={28} fill="#8FAE00" />
            <ellipse cx={450} cy={y + 14} rx={110} ry={30} fill="#8FAE00" />
            <ellipse cx={450} cy={y + 14} rx={110} ry={30} fill="none" stroke={INK} strokeWidth={3} opacity={0.35} />
            <ellipse cx={450} cy={y - 14} rx={110} ry={30} fill={LIME} />
            <ellipse cx={450} cy={y - 14} rx={70} ry={17} fill="none" stroke="#8FAE00" strokeWidth={6} />
          </g>
        );
      })}
    </svg>
  </div>
);

const Calendar: React.FC<{g: number}> = ({g}) => {
  const p = tiltIn(g, W(13));
  const ring = prog(g, W(17) + 0.1, 16);
  const flip = prog(g, W(16), 14);
  return (
    <div style={{position: 'relative', width: 900, height: 470}}>
      <Shadow w={420} y={430} />
      <svg width={900} height={470} style={{position: 'absolute', ...p, transform: `${p.transform} translateY(${float(g, 3)}px)`}}>
        <rect x={250} y={60} width={400} height={360} rx={30} fill={CREAM} />
        <rect x={250} y={60} width={400} height={90} rx={30} fill={MAUVE} />
        <rect x={250} y={120} width={400} height={30} fill={MAUVE} />
        {[330, 570].map((x) => <rect key={x} x={x - 10} y={36} width={20} height={56} rx={10} fill={INK} />)}
        {Array.from({length: 20}).map((_, i) => {
          const cx = 600 - (i % 5) * 75, cy = 195 + Math.floor(i / 5) * 58;
          return <rect key={i} x={cx - 18} y={cy - 16} width={36} height={32} rx={8} fill={INK} opacity={i === 12 ? 0.9 : 0.18} />;
        })}
        <path d={`M ${450 - 46} 311 a 46 40 0 1 0 92 0 a 46 40 0 1 0 -92 0`} fill="none" stroke={LIME} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} style={{filter: 'drop-shadow(0 0 3px rgba(0,0,0,.6))'}} />
        {/* top sheet flipping away */}
        <g style={{transform: `perspective(1200px) rotateX(${flip * -110}deg)`, transformOrigin: '450px 150px', transformBox: 'view-box'}} opacity={1 - flip}>
          <rect x={250} y={150} width={400} height={270} fill={CREAM} />
          <rect x={250} y={150} width={400} height={270} fill={INK} opacity={0.06} />
        </g>
      </svg>
    </div>
  );
};

const Developer: React.FC<{g: number}> = ({g}) => {
  const p = tiltIn(g, W(18));
  const fill = prog(g, W(19), 24);
  const arm = interpolate(g, [s(W(18)), s(W(20)) + 20], [-6, 4], {...clamp, easing: inOut});
  return (
    <div style={{position: 'relative', width: 900, height: 470}}>
      <Shadow w={420} y={430} />
      <svg width={900} height={470} style={{position: 'absolute', ...p, transform: `${p.transform} translateY(${float(g, 4)}px)`}}>
        {/* crane */}
        <rect x={590} y={60} width={16} height={380} fill={MAUVE} />
        <g transform={`rotate(${arm} 598 70)`}>
          <rect x={330} y={62} width={340} height={14} fill={MAUVE} />
          <line x1={400} y1={76} x2={400} y2={150} stroke={CREAM} strokeWidth={3} />
          <rect x={385} y={150} width={30} height={22} fill={LIME} />
        </g>
        {/* building rising floor by floor */}
        {Array.from({length: 5}).map((_, f) => {
          const vis = interpolate(fill * 5 - f, [0, 1], [0, 1], clamp);
          return <rect key={f} x={300} y={400 - (f + 1) * 52} width={240} height={46} rx={6} fill={CREAM} opacity={vis} />;
        })}
        <line x1={280} y1={420} x2={620} y2={420} stroke={CREAM} strokeWidth={6} opacity={0.4} strokeLinecap="round" />
      </svg>
    </div>
  );
};

const SendUI: React.FC<{g: number}> = ({g}) => {
  const p = prog(g, W(21) - 0.15, 12);
  const click = s(W(21) + 0.35);
  const press = interpolate(g, [click, click + 4, click + 10], [1, 0.92, 1], clamp);
  const cur = interpolate(g, [s(W(21)) - 4, click], [0, 1], {...clamp, easing: ease});
  const fly = prog(g, W(21) + 0.5, 16, Easing.in(Easing.cubic));
  return (
    <div style={{position: 'relative', width: 900, height: 240}}>
      <div style={{position: 'absolute', left: 250, top: 50, width: 400, height: 130, borderRadius: 65, background: LIME, opacity: p,
        transform: `scale(${(0.8 + 0.2 * p) * press})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, direction: 'rtl',
        boxShadow: '0 20px 50px rgba(0,0,0,.45)'}}>
        <span style={{fontFamily: FONT, fontSize: 64, color: INK}}>ابعت</span>
        <svg width={64} height={64} viewBox="0 0 24 24" style={{transform: `translate(${-fly * 500}px, ${-fly * 300}px) rotate(${fly * -20}deg)`, opacity: 1 - fly * 0.9}}>
          <path d="M22 2 L11 13 M22 2 L15 22 L11 13 L2 9 Z" fill="none" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" transform="scale(-1,1) translate(-24,0)" />
        </svg>
      </div>
      <svg width={70} height={90} viewBox="0 0 24 30" style={{position: 'absolute', left: 280 - (1 - cur) * 200, top: 120 + (1 - cur) * 220, opacity: cur, transform: `scale(${press})`}}>
        <path d="M2 2 L2 24 L8 18 L12 28 L16 26 L12 17 L20 17 Z" fill={CREAM} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// ---------- background line art ----------
const CURLS = [
  'M-600,300 C-300,100 -200,600 100,420 S500,200 700,500',
  'M600,1500 C300,1300 900,1100 1000,1700',
  'M-700,2600 C-400,2300 -100,2900 -500,3100 S-200,3500 0,3300',
  'M500,3700 C800,3500 1100,4000 800,4200 S600,4600 1000,4700',
  'M-700,4900 C-300,4700 -600,5300 -200,5200',
  'M600,5800 C900,6000 700,6400 1100,6300',
  'M-600,6900 C-300,7100 -700,7400 -300,7500',
];

// ---------- main ----------
const Reel: React.FC = () => {
  const g = useCurrentFrame();
  const [handle] = useState(() => delayRender('font'));
  useEffect(() => {
    const f = new FontFace(FONT, `url(${staticFile('cairo900.woff2')})`);
    f.load().then((ff) => {(document as any).fonts.add(ff); continueRender(handle);});
  }, [handle]);

  const ribP = interpolate(g, RIB_T.map(s), RIB_P, {...clamp, easing: inOut});
  const B = (i: number, children: React.ReactNode) => (
    <div style={{position: 'absolute', left: A[i].x - 450, top: A[i].y - 600, width: 900, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {children}
    </div>
  );
  const strike = prog(g, W(12) + 0.1, 8);
  const hl = prog(g, W(16) - 0.05, 12);
  const circ = prog(g, W(20) + 0.2, 16);
  const punch = interpolate(g, [s(W(24)), s(W(24)) + 5, s(W(24)) + 11], [1, 1.14, 1], clamp);
  const stamp = prog(g, W(24) + 0.3, 10, Easing.bezier(0.34, 1.56, 0.64, 1));

  return (
    <AbsoluteFill style={{background: `linear-gradient(155deg, ${INK} 0%, ${INK2} 100%)`, fontFamily: FONT, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 70% 20%, rgba(123,31,162,.28), transparent 55%)`}} />
      <div style={{position: 'absolute', left: 0, top: 0, ...cam(g)}}>
        <svg style={{position: 'absolute', left: -1200, top: -600, overflow: 'visible'}} width={10} height={10}>
          <g transform="translate(1200 600)">
            {CURLS.map((d, i) => <path key={i} d={d} fill="none" stroke={CREAM} strokeWidth={4} opacity={0.06} />)}
            <path d={PATH} fill="none" stroke={LIME} strokeWidth={46} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ribP} opacity={0.92} />
          </g>
        </svg>

        {B(0, <>
          <Line g={g} ws={[{i: 0, tone: 'help'}, {i: 1, tone: 'help'}, {i: 2}]} />
          <Line g={g} ws={[{i: 3, tone: 'help'}, {i: 4, tone: 'accent'}]} size={136} />
          <div style={{height: 40}} />
          <div style={{zoom: 1.25} as any}><Towers g={g} /></div>
        </>)}

        {B(1, <>
          <div style={{display: 'flex', direction: 'rtl', gap: 40, alignItems: 'baseline', fontSize: 118, lineHeight: 1.25}}>
            <span style={{...rv(g, W(5)), color: CREAM}}>{kash(g, W(5) + 0.25, 'است', 'نى', 3)}</span>
            <span style={{...rv(g, W(6)), color: LIME}}>{data.words[6].w}</span>
          </div>
          <div style={{height: 30}} />
          <div style={{zoom: 1.25} as any}><Clock g={g} /></div>
        </>)}

        {B(2, <>
          <Line g={g} ws={[{i: 7, tone: 'help'}, {i: 8, tone: 'help'}, {i: 9}, {i: 10}]} size={92} />
          <Line g={g} ws={[{i: 11, tone: 'help'}, {i: 12, tone: 'accent'}]} size={136}
            render={(w) => (
              <Word g={g} w={w} size={136}>
                {data.words[w.i].w}
                {w.i === 12 && (
                  <span style={{position: 'absolute', right: -10, top: '52%', height: 12, borderRadius: 6, background: CREAM,
                    width: `calc(${strike * 100}% + 20px)`, opacity: strike > 0 ? 1 : 0}} />
                )}
              </Word>
            )} />
          <div style={{height: 20}} />
          <div style={{zoom: 1.25} as any}><Coins g={g} /></div>
        </>)}

        {B(3, <>
          <Line g={g} ws={[{i: 13}, {i: 14, tone: 'help'}, {i: 15, tone: 'help'}]} />
          <div style={{position: 'relative', display: 'flex', direction: 'rtl', gap: 32, padding: '0 34px'}}>
            <div style={{position: 'absolute', inset: '14px 0 6px 0', background: LIME, borderRadius: 18, transform: `scaleX(${hl})`, transformOrigin: 'right center'}} />
            {[16, 17].map((i) => (
              <span key={i} style={{position: 'relative', fontSize: 120, lineHeight: 1.25, ...rv(g, W(i)), color: hl > 0.5 ? INK : CREAM}}>{data.words[i].w}</span>
            ))}
          </div>
          <div style={{height: 20}} />
          <div style={{zoom: 1.25} as any}><Calendar g={g} /></div>
        </>)}

        {B(4, <>
          <Line g={g} ws={[{i: 18, tone: 'help'}, {i: 19, tone: 'help'}, {i: 20}]} size={100}
            render={(w) => (
              <Word g={g} w={w} size={100}>
                {data.words[w.i].w}
                {w.i === 20 && (
                  <svg viewBox="0 0 420 230" preserveAspectRatio="none" style={{position: 'absolute', left: '-14%', top: '-8%', width: '128%', height: '118%', overflow: 'visible'}}>
                    <path d="M210,14 C340,8 410,60 404,118 C396,190 270,214 170,210 C60,204 4,160 14,104 C24,48 110,18 230,22"
                      fill="none" stroke={LIME} strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} />
                  </svg>
                )}
              </Word>
            )} />
          <div style={{height: 50}} />
          <div style={{zoom: 1.25} as any}><Developer g={g} /></div>
        </>)}

        {B(5, <>
          <Line g={g} ws={[{i: 21}]} size={136} />
          <SendUI g={g} />
          <div style={{height: 10}} />
          <Line g={g} ws={[{i: 22, tone: 'help'}, {i: 23}]} />
          <div style={{position: 'relative', display: 'inline-block'}}>
            <Line g={g} ws={[{i: 24, tone: 'accent'}]} size={180}
              render={(w) => <span style={{display: 'inline-block', transform: `scale(${punch})`}}><Word g={g} w={w} size={180} /></span>} />
            <svg width={150} height={150} viewBox="0 0 100 100" style={{position: 'absolute', left: -190, top: 60, opacity: stamp, transform: `scale(${0.4 + 0.6 * stamp}) rotate(${-12 + 12 * stamp}deg)`}}>
              <circle cx={50} cy={50} r={44} fill={LIME} />
              <path d="M30 52 L44 65 L71 36" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </>)}
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={s(DUR)} fps={FPS} width={1080} height={1920} />
    <Composition id="Glass" component={Glass} durationInFrames={s(DUR_GLASS)} fps={FPS} width={1080} height={1920} />
    <Composition id="GlassMusic" component={GlassMusic} durationInFrames={s(DUR_MUSIC)} fps={FPS} width={1080} height={1920} />
    <Composition id="GlassLight" component={GlassLight} durationInFrames={s(DUR_LIGHT)} fps={FPS} width={1080} height={1920} />
  </>
);
