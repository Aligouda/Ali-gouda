import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, Card, GRAD, Glyph, Orbs, SendBtn} from './Glass';

/*
  Basir Glass Light, v2.
  Rules: 120 BPM grid (beat 0.5 s). At most 0.5 s between two meaningful moves.
  Every scene is born from an element of the previous one (match-morph), never from nothing.
  One focal action at a time, on the centre column; entries rise up, exits blur up.
*/
export const DUR_LIGHT = 18.0;
const FPS = 30;
const s = (x: number) => Math.round(x * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const pop = Easing.bezier(0.34, 1.56, 0.64, 1);
const accel = Easing.in(Easing.cubic);
const P = (g: number, a: number, b: number, e = ease) => interpolate(g, [s(a), s(b)], [0, 1], {...clamp, easing: e});
const L = (p: number, a: number, b: number) => a + (b - a) * p;
const blurIn = (g: number, at: number, d = 0.3) => {
  const p = P(g, at, at + d);
  return {opacity: p, filter: `blur(${(1 - p) * 18}px)`, transform: `translateY(${(1 - p) * 26}px) scale(${0.96 + 0.04 * p})`};
};
const blurUp = (g: number, at: number, d = 0.3) => {
  const p = P(g, at, at + d, inOut);
  return {opacity: 1 - p, filter: `blur(${p * 16}px)`, transform: `translateY(${-p * 40}px)`};
};
const KOM = 'KOM', QAT = 'QAT';

export const TXT: [string, number][] = [
  ['بتدوّر على', 1.0], ['شقة في التجمع؟', 1.5],
  ['استنى', 4.5], ['ثانية', 5.0],
  ['مش', 6.25], ['كل', 6.5], ['مقدّم', 6.75], ['قليل', 7.0], ['يبقى', 7.5], ['فرصة', 7.75],
  ['اسأل', 9.0], ['الأول', 9.25], ['عن', 9.5], ['ميعاد', 10.0], ['الاستلام', 10.25],
  ['وعن', 11.0], ['مين', 11.25], ['المطوّر', 11.5],
  ['وابعتلنا', 13.0],
  ['وإحنا', 14.5], ['نختارلك', 15.0], ['الصح', 15.5],
];
const w = (i: number) => TXT[i][0];
const at = (i: number) => TXT[i][1];

// geometry shared by the morphs
const PILL = {x: 100, y: 820, w: 880, h: 120};            // search / send bar
const BTN = {x: PILL.x + 14 + 46, y: PILL.y + 60};         // send button centre
const CARD = {x: 150, y: 900, w: 780, h: 660};
const CARD_GLYPH = {x: CARD.x + CARD.w - 50 - 32, y: CARD.y + 46 + 32};
const TOP_GLYPH = {x: 540, y: 550};
const TILE = [{x: 560, y: 830}, {x: 140, y: 830}];        // 380 x 430 each

const CalendarIcon: React.FC<{check: number}> = ({check}) => (
  <svg width={150} height={150} viewBox="0 0 48 48" fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <defs><linearGradient id="lc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={C.mauve} /><stop offset="1" stopColor={C.orchid} /></linearGradient></defs>
    <g stroke="url(#lc)"><rect x={7} y={10} width={34} height={31} rx={7} /><path d="M7 19 H41 M16 6 V13 M32 6 V13" /></g>
    <path d="M17 29 L22 34 L31 25" stroke={C.mauve} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} />
  </svg>
);
const DevIcon: React.FC<{build: number}> = ({build}) => (
  <svg width={150} height={150} viewBox="0 0 48 48" fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <defs><linearGradient id="ld" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={C.mauve} /><stop offset="1" stopColor={C.orchid} /></linearGradient></defs>
    <g stroke="url(#ld)"><path d="M10 42 V8 M10 8 H40 M6 42 H42" /><path d={`M34 8 V${10 + build * 6}`} /></g>
    <rect x={29} y={10 + build * 6} width={10} height={6} rx={1.5} stroke={C.mauve} />
    <path d="M18 42 V24 H30 V42" stroke="url(#ld)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, build * 1.4)} />
    <path d="M22 29 H26 M22 35 H26" stroke={C.mauve} opacity={build} />
  </svg>
);

export const GlassLight: React.FC = () => {
  const g = useCurrentFrame();
  const t = g / FPS;
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const fs = [new FontFace(KOM, `url(${staticFile('kom.ttf')})`),
      new FontFace(QAT, `url(${staticFile('qatar-book.ttf')})`, {weight: '400'}),
      new FontFace(QAT, `url(${staticFile('qatar-medium.ttf')})`, {weight: '500'}),
      new FontFace(QAT, `url(${staticFile('qatar-bold.ttf')})`, {weight: '700'})];
    Promise.all(fs.map((f) => f.load())).then((l) => {l.forEach((f) => (document as any).fonts.add(f)); continueRender(h);});
  }, [h]);

  const T = (style: React.CSSProperties, txt: React.ReactNode) =>
    <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', direction: 'rtl', ...style}}>{txt}</div>;

  // ---------- S0 dust converging into the glyph (0 - 0.5)
  const conv = P(g, 0.0, 0.55, accel);

  // ---------- S1 glyph -> pill -> typing -> send
  const gIn = P(g, 0.5, 0.9, pop);
  const morph = P(g, 1.0, 1.4, inOut);
  const pillW = 120 + morph * (PILL.w - 120);
  const typed = w(1);
  const nChars = Math.min(typed.length, Math.max(0, Math.floor((t - 1.5) / 0.125) + 1));
  const caret = Math.floor(g / 8) % 2 === 0 ? 1 : 0;
  const press1 = interpolate(g, [s(3.5), s(3.5) + 3, s(3.5) + 8], [1, 0.86, 1], clamp);

  // ---------- S2 dark: a circle that opens from the send button
  const darkR = interpolate(g, [s(3.55), s(4.0)], [0, 2300], {...clamp, easing: accel});
  const darkOn = g >= s(3.55) && g < s(5.92);
  const ringP = P(g, 4.0, 4.5, pop);
  const collapse = P(g, 5.5, 5.75, accel);
  const burst = P(g, 5.75, 5.9);
  const flash = interpolate(g, [s(5.84), s(5.9), s(6.3)], [0, 0.85, 0], clamp);

  // ---------- glyph travel: burst centre -> card header (5.9 - 6.4)
  const travel = P(g, 5.9, 6.4, inOut);
  const cardGrow = P(g, 6.25, 6.7, ease);

  // ---------- S3 card, then it splits into tiles (8.5 - 9.6)
  const cardOut = P(g, 8.5, 8.85, inOut);

  // ---------- S4 tiles
  const tileIn = (k: number) => P(g, 9.5 + k * 0.08, 9.95 + k * 0.08, pop);
  const sel1 = s(at(13)), sel2 = s(at(17));
  const act1 = interpolate(g, [sel1, sel1 + 5, sel2, sel2 + 5], [0, 1, 1, 0.2], clamp);
  const act2 = interpolate(g, [sel2, sel2 + 5], [0, 1], clamp);
  const bump = (f: number) => interpolate(g, [f, f + 4, f + 10], [1, 0.95, 1], clamp);
  const check = P(g, 10.5, 10.8, inOut);
  const build = P(g, 12.0, 12.4, inOut);
  const swap = P(g, 10.95, 11.2, inOut);
  const merge = P(g, 12.5, 12.8, inOut);               // tiles -> pill

  // ---------- S5 send bar
  const pill2 = P(g, 12.72, 13.0, ease);
  const press2 = interpolate(g, [s(13.5), s(13.5) + 3, s(13.5) + 8], [1, 0.84, 1], clamp);
  const toGlyph = P(g, 13.6, 14.0, inOut);             // pill shrinks into the top glyph

  // ---------- S6 tagline + coda
  const hl = P(g, 16.0, 16.3, inOut);
  const ripple = P(g, 16.5, 17.1, ease);
  const settle = P(g, 17.0, 17.5, inOut);
  const outro = P(g, 17.5, 17.95, inOut);

  // global breathing on the beat (very small, only while light)
  const ph = (t % 0.5) / 0.5;
  const pulse = 1 + 0.005 * Math.exp(-ph * 6);

  return (
    <AbsoluteFill style={{fontFamily: QAT, color: C.ink}}>
      <Orbs g={g} />
      <AbsoluteFill style={{transform: `scale(${pulse})`}}>

        {/* S0 dust */}
        {g < s(0.6) && Array.from({length: 22}).map((_, i) => {
          const a = i * 2.39, r0 = 520 + (i % 4) * 90;
          const r = r0 * (1 - conv);
          return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * r - 8, top: 880 + Math.sin(a) * r - 8, width: 16, height: 16, borderRadius: '50%', boxShadow: `0 0 18px ${i % 3 === 0 ? C.lime : C.orchid}`,
            background: i % 3 === 0 ? C.lime : C.orchid, opacity: Math.min(1, conv * 3) * (1 - P(g, 0.45, 0.55))}} />;
        })}

        {/* S1 */}
        {g < s(3.75) && (
          <AbsoluteFill>
            {T({top: 700, fontSize: 70, fontWeight: 500, color: C.inkSoft, ...blurIn(g, at(0))}, w(0))}
            <div style={{position: 'absolute', left: 540 + morph * (pillW / 2 - 70) - 90, top: 880 - 90,
              transform: `scale(${(0.2 + 0.8 * gIn) * (1 - morph * 0.64)})`, opacity: Math.min(1, gIn * 2), filter: `blur(${(1 - gIn) * 10}px)`}}>
              <Glyph size={180} glow={(1 - morph) * 34} />
            </div>
            {morph > 0 && (
              <Card style={{left: 540 - pillW / 2, top: PILL.y, width: pillW, height: PILL.h, borderRadius: 60, opacity: morph, zIndex: -1}}>
                <div style={{position: 'absolute', right: 130, left: 130, top: 0, bottom: 0, display: 'flex', alignItems: 'center', direction: 'rtl',
                  fontSize: 58, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden'}}>
                  {typed.slice(0, nChars)}
                  <span style={{width: 4, height: 60, background: C.mauve, marginRight: 6, opacity: caret}} />
                </div>
                <div style={{position: 'absolute', left: 14, top: 14, opacity: P(g, 2.0, 2.2), transform: `scale(${0.6 + 0.4 * P(g, 2.0, 2.3, pop)})`}}>
                  <SendBtn size={92} press={press1} />
                </div>
              </Card>
            )}
          </AbsoluteFill>
        )}

        {/* glyph travelling from the burst to the card header */}
        {g >= s(5.88) && g < s(8.9) && (
          <div style={{position: 'absolute', left: L(travel, 540, CARD_GLYPH.x) - 110, top: L(travel, 860, CARD_GLYPH.y) - 110,
            transform: `scale(${L(travel, 1.0, 64 / 220) * (1 - cardOut)})`, opacity: 1 - cardOut, zIndex: 5}}>
            <Glyph size={220} glow={(1 - travel) * 40} />
          </div>
        )}

        {/* S3 */}
        {g > s(6.0) && g < s(9.0) && (
          <AbsoluteFill>
            <AbsoluteFill style={{...blurUp(g, 8.5, 0.3)}}>
              {T({top: 470, fontFamily: KOM, fontSize: 108, display: 'flex', justifyContent: 'center', gap: 28},
                [4, 5, 6, 7].map((i) => <span key={i} style={{...blurIn(g, at(i)), color: i < 6 ? C.inkSoft : C.ink}}>{w(i)}</span>))}
              {T({top: 610, fontFamily: KOM, fontSize: 132, display: 'flex', justifyContent: 'center', gap: 30},
                <>
                  <span style={{...blurIn(g, at(8)), color: C.inkSoft}}>{w(8)}</span>
                  <span style={{...blurIn(g, at(9)), position: 'relative', display: 'inline-block'}}>
                    <span style={{background: GRAD, WebkitBackgroundClip: 'text', color: 'transparent'}}>{w(9)}</span>
                    <span style={{position: 'absolute', right: -12, top: '54%', height: 12, borderRadius: 6, background: C.ink,
                      width: `calc(${P(g, 8.0, 8.25, inOut) * 100}% + 24px)`, opacity: g >= s(8.0) ? 1 : 0}} />
                  </span>
                </>)}
            </AbsoluteFill>
            <Card style={{left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h,
              transformOrigin: `${CARD_GLYPH.x - CARD.x}px ${CARD_GLYPH.y - CARD.y}px`,
              transform: `scale(${L(cardGrow, 0.08, 1) * L(cardOut, 1, 0.55)})`, opacity: Math.min(1, cardGrow * 2) * (1 - cardOut),
              filter: `blur(${cardOut * 10}px)`}}>
              <div style={{position: 'absolute', right: 50, left: 50, top: 150}}>
                {[0, 1, 2].map((k) => {
                  const p = P(g, 6.75 + k * 0.25, 7.2 + k * 0.25);
                  return <div key={k} style={{height: 64, borderRadius: 22, marginBottom: 26, background: '#F1E9F5', overflow: 'hidden', direction: 'rtl'}}>
                    <div style={{width: `${p * (k === 2 ? 55 : 92)}%`, height: '100%', borderRadius: 22, background: 'linear-gradient(270deg, #DCC3EA, #F0E2F4)'}} />
                  </div>;
                })}
              </div>
              <svg width={260} height={200} style={{position: 'absolute', left: 260, top: 420}}>
                {[0, 1, 2].map((k) => {
                  const p = P(g, 7.0 + k * 0.125, 7.3 + k * 0.125, pop);
                  const y = 150 - k * 34 - (1 - p) * 120;
                  return <g key={k} opacity={Math.min(1, p * 2)}>
                    <rect x={30} y={y - 10} width={180} height={20} fill={C.orchid} />
                    <ellipse cx={120} cy={y + 10} rx={90} ry={24} fill={C.orchid} />
                    <ellipse cx={120} cy={y - 10} rx={90} ry={24} fill={k === 2 ? C.lime : '#F2E6F7'} stroke={C.orchid} strokeWidth={3} />
                  </g>;
                })}
              </svg>
            </Card>
          </AbsoluteFill>
        )}

        {/* S4 tiles: born at the card's centre, then the pair merges into the send bar */}
        {g > s(8.95) && g < s(12.9) && (
          <AbsoluteFill>
            <AbsoluteFill style={{...blurUp(g, 12.5, 0.3)}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 430, height: 80, overflow: 'hidden', direction: 'rtl', fontSize: 62, fontWeight: 500}}>
                <div style={{transform: `translateY(${-swap * 80}px)`}}>
                  <div style={{height: 80, display: 'flex', justifyContent: 'center', gap: 20}}>
                    {[10, 11, 12].map((i) => <span key={i} style={{...blurIn(g, at(i)), color: i === 10 ? C.ink : C.inkSoft}}>{w(i)}</span>)}
                  </div>
                  <div style={{height: 80, display: 'flex', justifyContent: 'center', gap: 20}}>
                    {[15, 16].map((i) => <span key={i} style={{...blurIn(g, at(i)), color: C.inkSoft}}>{w(i)}</span>)}
                  </div>
                </div>
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 520, height: 200, fontFamily: KOM, fontSize: 150, direction: 'rtl'}}>
                <div style={{position: 'absolute', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 34, ...blurUp(g, at(17) - 0.15, 0.15)}}>
                  {[13, 14].map((i) => <span key={i} style={{...blurIn(g, at(i))}}>{w(i)}</span>)}
                </div>
                <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', ...blurIn(g, at(17))}}>{w(17)}</div>
              </div>
            </AbsoluteFill>
            {[0, 1].map((k) => {
              const p = tileIn(k);
              const act = k === 0 ? act1 : act2;
              const x = L(p, 350, TILE[k].x), y = L(p, 900, TILE[k].y);
              const mx = L(merge, x, 350), my = L(merge, y, 745);
              return (
                <Card key={k} active={act * (1 - merge)} style={{left: mx, top: my, width: 380, height: 430, opacity: Math.min(1, p * 1.5) * (1 - merge),
                  transform: `scale(${L(p, 0.5, 1) * L(merge, 1, 0.4) * (k === 0 ? bump(sel1) : bump(sel2)) * (1 + act * 0.03)})`, filter: `blur(${merge * 8}px)`}}>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center'}}>
                    {k === 0 ? <CalendarIcon check={check} /> : <DevIcon build={build} />}
                  </div>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 285, textAlign: 'center', fontSize: 50, fontWeight: 700, color: act > 0.5 ? C.ink : C.inkSoft}}>
                    {k === 0 ? w(14) : w(17)}
                  </div>
                </Card>
              );
            })}
          </AbsoluteFill>
        )}

        {/* S5 send bar: grows out of the merged tiles, then shrinks into the top glyph */}
        {g > s(12.55) && g < s(14.1) && (
          <AbsoluteFill>
            {T({top: 620, fontFamily: KOM, fontSize: 160, ...blurIn(g, at(18)), ...(g >= s(13.55) ? blurUp(g, 13.55, 0.2) : {})}, w(18))}
            <Card style={{left: L(toGlyph, PILL.x, TOP_GLYPH.x - 60), top: L(toGlyph, 900, TOP_GLYPH.y - 60),
              width: L(toGlyph, PILL.w, 120), height: L(toGlyph, PILL.h, 120), borderRadius: 60,
              opacity: pill2 * (1 - P(g, 13.85, 14.0)), transform: `scale(${L(pill2, 0.3, 1)})`,
              background: toGlyph > 0 ? GRAD : '#FFFFFF'}}>
              <div style={{position: 'absolute', right: 34, top: 28, opacity: 1 - toGlyph}}><Glyph size={64} /></div>
              <div style={{position: 'absolute', left: 14, top: 14, opacity: 1 - toGlyph}}><SendBtn size={92} press={press2} /></div>
            </Card>
          </AbsoluteFill>
        )}

        {/* S6 tagline */}
        {g > s(13.85) && (
          <AbsoluteFill style={{transform: `scale(${L(settle, 1, 0.96)})`, ...(outro > 0 ? {opacity: 1 - outro, filter: `blur(${outro * 14}px)`} : {})}}>
            <div style={{position: 'absolute', left: TOP_GLYPH.x - 80, top: TOP_GLYPH.y - 80, transform: `scale(${L(P(g, 13.9, 14.25, pop), 0.4, 1)})`, opacity: P(g, 13.9, 14.0)}}>
              <Glyph size={160} glow={P(g, 14.0, 14.4) * 24 + (1 - ripple) * ripple * 120} />
            </div>
            {ripple > 0 && ripple < 1 && [0, 1].map((k) => {
              const r = Math.max(0, ripple - k * 0.2) / (1 - k * 0.2);
              return <div key={k} style={{position: 'absolute', left: TOP_GLYPH.x - 80 - r * 160, top: TOP_GLYPH.y - 80 - r * 160, width: 160 + r * 320, height: 160 + r * 320,
                borderRadius: '50%', border: `8px solid ${C.orchid}`, boxShadow: `0 0 30px rgba(212,255,0,.7)`, opacity: (1 - r) * 0.9}} />;
            })}
            {T({top: 720, fontFamily: KOM, fontSize: 170, lineHeight: 1.18},
              <>
                <div style={{...blurIn(g, at(19)), color: C.inkSoft}}>{w(19)}</div>
                <div style={{...blurIn(g, at(20))}}>{w(20)}</div>
                <div style={{display: 'inline-block', position: 'relative', ...blurIn(g, at(21))}}>
                  <div style={{position: 'absolute', inset: '18% -30px 8% -30px', background: C.lime, borderRadius: 26,
                    transform: `scaleX(${hl})`, transformOrigin: 'right center', boxShadow: `0 0 ${hl * 50}px rgba(212,255,0,.6)`}} />
                  <span style={{position: 'relative'}}>{w(21)}</span>
                </div>
              </>)}
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* S2 dark, opened as a circle from the send button */}
      {darkOn && (
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #2A1238 0%, ${C.night} 70%)`,
          clipPath: `circle(${darkR}px at ${BTN.x}px ${BTN.y}px)`}}>
          {Array.from({length: 18}).map((_, i) => {
            const a = i * 2.4 + g / 40, r = 330 + (i % 5) * 34;
            const x = 540 + Math.cos(a) * r * (1 - collapse), y = 860 + Math.sin(a) * r * 0.9 * (1 - collapse);
            return <div key={i} style={{position: 'absolute', left: x, top: y, width: i % 3 ? 7 : 11, height: i % 3 ? 7 : 11, borderRadius: '50%',
              background: i % 4 === 0 ? C.lime : C.cream, opacity: ringP * (0.4 + 0.6 * ((i * 7) % 5) / 5)}} />;
          })}
          <div style={{position: 'absolute', left: 540 - 170, top: 860 - 170, width: 340, height: 340, borderRadius: '50%',
            background: `conic-gradient(from ${g * 6}deg, ${C.mauve}, ${C.orchid}, ${C.lime}, ${C.blush}, ${C.mauve})`,
            WebkitMask: 'radial-gradient(circle, transparent 150px, #000 152px, #000 166px, transparent 168px)',
            mask: 'radial-gradient(circle, transparent 150px, #000 152px, #000 166px, transparent 168px)',
            transform: `scale(${ringP * (1 - collapse * 0.85)})`, opacity: 1 - burst, filter: 'drop-shadow(0 0 18px rgba(181,123,214,.8))'}} />
          <div style={{position: 'absolute', left: 540 - 110, top: 860 - 110, opacity: burst, transform: `scale(${0.3 + burst * 0.7})`}}>
            <Glyph size={220} glow={60} />
          </div>
          {T({top: 1180, fontFamily: KOM, fontSize: 132, color: C.cream, display: 'flex', justifyContent: 'center', gap: 36, opacity: 1 - collapse},
            <>
              <span style={{...blurIn(g, at(2))}}>{w(2)}</span>
              <span style={{...blurIn(g, at(3)), color: C.lime}}>{w(3)}</span>
            </>)}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#FFFFFF', opacity: flash}} />
    </AbsoluteFill>
  );
};

// every meaningful move, used for the 0.5 s rule check and for sound placement
export const EVENTS: [number, string][] = [
  [0.0, 'dust starts converging'], [0.5, 'glyph pops'], [1.0, 'glyph morphs into bar + line'], [1.5, 'typing starts'],
  [2.0, 'send button pops'], [2.5, 'typing'], [3.0, 'typing'], [3.5, 'send pressed, dark opens'], [4.0, 'ring pops'],
  [4.5, 'استنى'], [5.0, 'ثانية'], [5.5, 'ring collapses'], [5.75, 'burst'], [5.9, 'flash, glyph travels'], [6.25, 'card grows + مش'],
  [6.5, 'كل'], [6.75, 'مقدّم + rows'], [7.0, 'قليل + coins'], [7.5, 'يبقى'], [7.75, 'فرصة'], [8.0, 'strike'],
  [8.5, 'card folds'], [9.0, 'اسأل'], [9.5, 'tiles born + عن'], [10.0, 'tile 1 + ميعاد'], [10.25, 'الاستلام'], [10.5, 'check draws'],
  [11.0, 'line swaps'], [11.25, 'مين'], [11.5, 'tile 2 + المطوّر'], [12.0, 'building rises'], [12.5, 'tiles merge'],
  [13.0, 'وابعتلنا'], [13.5, 'send pressed'], [13.6, 'bar shrinks to glyph'], [14.0, 'glyph lands'], [14.5, 'وإحنا'],
  [15.0, 'نختارلك'], [15.5, 'الصح'], [16.0, 'highlight'], [16.5, 'ripple'], [17.0, 'settle'], [17.5, 'outro'], [18.0, 'end'],
];
