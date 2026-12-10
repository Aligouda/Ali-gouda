import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, Card, GRAD, Glyph, IconCalendar, IconDeveloper, Orbs, SendBtn} from './Glass';

// Music-driven cut: no VO. 120 BPM -> beat = 0.5 s, bar = 2 s. Every reveal sits on the grid.
export const BEAT = 0.5;
export const DUR_MUSIC = 18.0;
const FPS = 30;
const s = (x: number) => Math.round(x * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const pop = Easing.bezier(0.34, 1.56, 0.64, 1);
const P = (g: number, a: number, b: number, e = ease) => interpolate(g, [s(a), s(b)], [0, 1], {...clamp, easing: e});
const blurIn = (g: number, at: number, d = 0.3) => {
  const p = P(g, at, at + d);
  return {opacity: p, filter: `blur(${(1 - p) * 18}px)`, transform: `translateY(${(1 - p) * 24}px) scale(${0.96 + 0.04 * p})`};
};
const blurOut = (g: number, at: number, d = 0.25) => {
  const p = P(g, at, at + d, inOut);
  return {opacity: 1 - p, filter: `blur(${p * 18}px)`};
};
const KOM = 'KOM', QAT = 'QAT';

// on-screen words and the beat (seconds) each one lands on
export const TXT: [string, number][] = [
  ['بتدوّر على', 1.0],            // 0
  ['شقة في التجمع؟', 1.5],        // 1 typed 1.5 -> 3.25 (one char per 16th)
  ['استنى', 4.5], ['ثانية', 5.0], // 2,3
  ['مش', 6.25], ['كل', 6.5], ['مقدّم', 6.75], ['قليل', 7.0], ['يبقى', 7.5], ['فرصة', 7.75], // 4..9
  ['اسأل', 9.0], ['الأول', 9.25], ['عن', 9.5], ['ميعاد', 10.0], ['الاستلام', 10.25],         // 10..14
  ['وعن', 11.0], ['مين', 11.25], ['المطوّر', 11.5],                                           // 15..17
  ['وابعتلنا', 13.0],                                                                         // 18
  ['وإحنا', 14.5], ['نختارلك', 15.0], ['الصح', 15.5],                                         // 19..21
];
const w = (i: number) => TXT[i][0];
const at = (i: number) => TXT[i][1];

export const GlassMusic: React.FC = () => {
  const g = useCurrentFrame();
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const fs = [new FontFace(KOM, `url(${staticFile('kom.ttf')})`),
      new FontFace(QAT, `url(${staticFile('qatar-book.ttf')})`, {weight: '400'}),
      new FontFace(QAT, `url(${staticFile('qatar-medium.ttf')})`, {weight: '500'}),
      new FontFace(QAT, `url(${staticFile('qatar-bold.ttf')})`, {weight: '700'})];
    Promise.all(fs.map((f) => f.load())).then((l) => {l.forEach((f) => (document as any).fonts.add(f)); continueRender(h);});
  }, [h]);

  // light breathing on every beat (subtle zoom pulse of the whole frame, skipped in the dark bar)
  const beatPh = ((g / FPS) % BEAT) / BEAT;
  const pulse = 1 + 0.006 * Math.exp(-beatPh * 6) * (g > s(6) ? 1 : 0.4);

  // S1 (bar 0-1)
  const gIn = P(g, 0.5, 0.9, pop);
  const morph = P(g, 1.0, 1.4, inOut);
  const pillW = 120 + morph * 760;
  const typed = w(1);
  const nChars = Math.min(typed.length, Math.max(0, Math.floor((g / FPS - 1.5) / 0.125) + 1));
  const caret = Math.floor(g / 8) % 2 === 0 ? 1 : 0;
  const press1 = interpolate(g, [s(3.5), s(3.5) + 3, s(3.5) + 8], [1, 0.86, 1], clamp);
  // S2 dark (bar 2)
  const dark = interpolate(g, [s(3.85), s(4.0), s(5.84), s(5.92)], [0, 1, 1, 0], clamp);
  const flash = interpolate(g, [s(5.8), s(5.9), s(6.3)], [0, 0.85, 0], clamp);
  const ringP = P(g, 4.0, 4.5, pop);
  const collapse = P(g, 5.5, 5.75, Easing.in(Easing.cubic));
  const burst = P(g, 5.75, 6.1);
  // S4
  const sel1 = s(at(13)), sel2 = s(at(17));
  const act1 = interpolate(g, [sel1, sel1 + 5, sel2, sel2 + 5], [0, 1, 1, 0.15], clamp);
  const act2 = interpolate(g, [sel2, sel2 + 5], [0, 1], clamp);
  const bump = (f: number) => interpolate(g, [f, f + 4, f + 10], [1, 0.95, 1], clamp);
  const swap = P(g, 10.95, 11.2, inOut);
  // S5
  const press2 = interpolate(g, [s(13.5), s(13.5) + 3, s(13.5) + 8], [1, 0.84, 1], clamp);
  const fly = P(g, 13.6, 14.0, Easing.in(Easing.cubic));
  // S6
  const hl = P(g, 16.0, 16.3, inOut);

  const T = (style: React.CSSProperties, txt: React.ReactNode) =>
    <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', direction: 'rtl', ...style}}>{txt}</div>;
  const Row = (ids: number[], soft: number[], style: React.CSSProperties) =>
    T({display: 'flex', justifyContent: 'center', ...style},
      ids.map((i) => <span key={i} style={{...blurIn(g, at(i)), color: soft.includes(i) ? C.inkSoft : C.ink}}>{w(i)}</span>));

  return (
    <AbsoluteFill style={{fontFamily: QAT, color: C.ink}}>
      <Orbs g={g} />
      <AbsoluteFill style={{transform: `scale(${pulse})`}}>

        {/* ===== S1 search ===== */}
        {g < s(4.0) && (
          <AbsoluteFill style={{...blurOut(g, 3.65, 0.2)}}>
            {T({top: 700, fontSize: 70, fontWeight: 500, color: C.inkSoft, ...blurIn(g, at(0))}, w(0))}
            <div style={{position: 'absolute', left: 540 + morph * (pillW / 2 - 70) - 90, top: 880 - 90,
              transform: `scale(${(0.2 + 0.8 * gIn) * (1 - morph * 0.64)})`, opacity: Math.min(1, gIn * 2), filter: `blur(${(1 - gIn) * 10}px)`}}>
              <Glyph size={180} glow={(1 - morph) * 34} />
            </div>
            {morph > 0 && (
              <Card style={{left: 540 - pillW / 2, top: 820, width: pillW, height: 120, borderRadius: 60, opacity: morph, zIndex: -1}}>
                <div style={{position: 'absolute', right: 130, left: 130, top: 0, bottom: 0, display: 'flex', alignItems: 'center', direction: 'rtl',
                  fontSize: 58, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden'}}>
                  {typed.slice(0, nChars)}
                  <span style={{width: 4, height: 60, background: C.mauve, marginRight: 6, opacity: caret}} />
                </div>
                <div style={{position: 'absolute', left: 14, top: 14, opacity: P(g, 2.0, 2.2)}}><SendBtn size={92} press={press1} /></div>
              </Card>
            )}
          </AbsoluteFill>
        )}

        {/* ===== S3 offer card ===== */}
        {g > s(5.9) && g < s(9.1) && (
          <AbsoluteFill style={{...blurOut(g, 8.7, 0.3)}}>
            {Row([4, 5, 6, 7], [4, 5], {top: 470, fontFamily: KOM, fontSize: 108, gap: 28})}
            {T({top: 610, fontFamily: KOM, fontSize: 132, display: 'flex', justifyContent: 'center', gap: 30},
              <>
                <span style={{...blurIn(g, at(8)), color: C.inkSoft}}>{w(8)}</span>
                <span style={{...blurIn(g, at(9)), position: 'relative', display: 'inline-block'}}>
                  <span style={{background: GRAD, WebkitBackgroundClip: 'text', color: 'transparent'}}>{w(9)}</span>
                  <span style={{position: 'absolute', right: -12, top: '54%', height: 12, borderRadius: 6, background: C.ink,
                    width: `calc(${P(g, 8.0, 8.25, inOut) * 100}% + 24px)`, opacity: g >= s(8.0) ? 1 : 0}} />
                </span>
              </>)}
            <Card style={{left: 150, top: 900 + (1 - P(g, 6.5, 7.0)) * 80, width: 780, height: 660, opacity: P(g, 6.5, 6.9)}}>
              <div style={{position: 'absolute', right: 50, top: 46}}><Glyph size={64} /></div>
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

        {/* ===== S4 tiles ===== */}
        {g > s(8.9) && g < s(13.0) && (
          <AbsoluteFill style={{...blurOut(g, 12.6, 0.25)}}>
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
              <div style={{position: 'absolute', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 34, ...blurOut(g, at(17) - 0.12, 0.15)}}>
                {[13, 14].map((i) => <span key={i} style={{...blurIn(g, at(i))}}>{w(i)}</span>)}
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', ...blurIn(g, at(17))}}>{w(17)}</div>
            </div>
            {[0, 1].map((k) => {
              const inP = P(g, 9.5 + k * 0.125, 9.95 + k * 0.125, pop);
              const act = k === 0 ? act1 : act2;
              return (
                <Card key={k} active={act} style={{left: k === 0 ? 560 : 140, top: 830 + (1 - inP) * 90, width: 380, height: 430, opacity: Math.min(1, inP * 1.5),
                  transform: `scale(${(k === 0 ? bump(sel1) : bump(sel2)) * (1 + act * 0.03)})`}}>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center'}}>{k === 0 ? <IconCalendar /> : <IconDeveloper />}</div>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 285, textAlign: 'center', fontSize: 50, fontWeight: 700, color: act > 0.5 ? C.ink : C.inkSoft}}>
                    {k === 0 ? w(14) : w(17)}
                  </div>
                </Card>
              );
            })}
          </AbsoluteFill>
        )}

        {/* ===== S5 send ===== */}
        {g > s(12.75) && g < s(14.15) && (
          <AbsoluteFill style={{...blurOut(g, 13.9, 0.2)}}>
            {T({top: 620, fontFamily: KOM, fontSize: 160, ...blurIn(g, at(18))}, w(18))}
            <Card style={{left: 160, top: 900 - fly * 500, width: 760, height: 120, borderRadius: 60, opacity: P(g, 12.8, 13.05) * (1 - fly),
              transform: `scale(${1 - fly * 0.4})`, background: fly > 0 ? GRAD : '#FFFFFF'}}>
              <div style={{position: 'absolute', right: 34, top: 28}}><Glyph size={64} /></div>
              <div style={{position: 'absolute', left: 14, top: 14}}><SendBtn size={92} press={press2} /></div>
            </Card>
          </AbsoluteFill>
        )}

        {/* ===== S6 tagline ===== */}
        {g > s(13.9) && (
          <AbsoluteFill>
            <div style={{position: 'absolute', left: 540 - 80, top: 470, ...blurIn(g, 14.0, 0.4)}}><Glyph size={160} glow={P(g, 14.0, 14.4) * 24} /></div>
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

      {/* ===== S2 dark (outside the pulse) ===== */}
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #2A1238 0%, ${C.night} 70%)`, opacity: dark}}>
        {dark > 0 && (
          <>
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
            <div style={{position: 'absolute', left: 540 - 110, top: 860 - 110, opacity: burst > 0 ? 1 - Math.max(0, burst - 0.6) * 2.5 : 0,
              transform: `scale(${0.3 + burst * 1.2})`}}>
              <Glyph size={220} glow={60} />
            </div>
            {T({top: 1180, fontFamily: KOM, fontSize: 132, color: C.cream, display: 'flex', justifyContent: 'center', gap: 36, opacity: 1 - collapse},
              <>
                <span style={{...blurIn(g, at(2))}}>{w(2)}</span>
                <span style={{...blurIn(g, at(3)), color: C.lime}}>{w(3)}</span>
              </>)}
          </>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#FFFFFF', opacity: flash}} />
    </AbsoluteFill>
  );
};
