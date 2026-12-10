import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import data from './words.json';

// Basir "glass light" style: airy pastel world, white glass UI, one dark interlude.
const FPS = 30;
const s = (x: number) => Math.round(x * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const pop = Easing.bezier(0.34, 1.56, 0.64, 1);
const W = (i: number) => data.words[i].t0;
const P = (g: number, a: number, b: number, e = ease) => interpolate(g, [s(a), s(b)], [0, 1], {...clamp, easing: e});
const blurIn = (g: number, at: number, d = 0.35) => {
  const p = P(g, at, at + d);
  return {opacity: p, filter: `blur(${(1 - p) * 18}px)`, transform: `translateY(${(1 - p) * 24}px) scale(${0.96 + 0.04 * p})`};
};
const blurOut = (g: number, at: number, d = 0.3) => {
  const p = P(g, at, at + d, inOut);
  return {opacity: 1 - p, filter: `blur(${p * 18}px)`};
};

// palette
export const C = {
  bg: '#F7F3FA', ink: '#1F1029', inkSoft: '#8B8292',
  mauve: '#7B1FA2', orchid: '#B57BD6', blush: '#E7B8EC', lime: '#D4FF00',
  night: '#120A18', cream: '#F4EFE6',
};
export const GRAD = `linear-gradient(135deg, ${C.mauve} 0%, ${C.orchid} 55%, ${C.blush} 100%)`;
const KOM = 'KOM', QAT = 'QAT';

// ---------- pieces ----------
export const Orbs: React.FC<{g: number}> = ({g}) => {
  const t = g / FPS;
  const orb = (x: number, y: number, r: number, col: string, ph: number) => (
    <div style={{position: 'absolute', left: x + Math.sin(t * 0.6 + ph) * 60 - r, top: y + Math.cos(t * 0.5 + ph) * 50 - r,
      width: r * 2, height: r * 2, borderRadius: '50%', background: col, filter: 'blur(140px)'}} />
  );
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {orb(180, 300, 420, 'rgba(181,123,214,.55)', 0)}
      {orb(950, 1150, 380, 'rgba(212,255,0,.28)', 2)}
      {orb(300, 1700, 420, 'rgba(231,184,236,.6)', 4)}
      {orb(900, 250, 260, 'rgba(123,31,162,.18)', 1)}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.09, mixBlendMode: 'multiply'}}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={g % 7} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

// Basir glyph (own mark, not a logo): a gradient house with a lime window
export const Glyph: React.FC<{size: number; glow?: number}> = ({size, glow = 0}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', filter: glow ? `drop-shadow(0 0 ${glow}px rgba(181,123,214,.9))` : undefined}}>
    <defs>
      <linearGradient id="gg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={C.mauve} /><stop offset=".6" stopColor={C.orchid} /><stop offset="1" stopColor={C.blush} />
      </linearGradient>
    </defs>
    <path d="M50 8 C53 8 55 9 57 11 L90 42 C94 46 92 52 86 52 L84 52 L84 84 C84 89 80 92 76 92 L24 92 C20 92 16 89 16 84 L16 52 L14 52 C8 52 6 46 10 42 L43 11 C45 9 47 8 50 8 Z" fill="url(#gg)" />
    <rect x={40} y={56} width={20} height={20} rx={5} fill={C.lime} />
  </svg>
);

export const Card: React.FC<{style?: React.CSSProperties; children?: React.ReactNode; active?: number}> = ({style, children, active = 0}) => (
  <div style={{position: 'absolute', background: 'rgba(255,255,255,.92)', borderRadius: 48,
    boxShadow: `0 30px 80px rgba(73,30,98,.14), 0 0 0 ${2 + active * 2}px rgba(181,123,214,${0.15 + active * 0.85}), 0 0 ${active * 90}px rgba(212,255,0,${active * 0.9}), inset 0 0 0 ${active * 3}px rgba(212,255,0,${active * 0.9})`,
    ...style}}>
    {children}
  </div>
);

export const SendBtn: React.FC<{size: number; press?: number}> = ({size, press = 1}) => (
  <div style={{width: size, height: size, borderRadius: '50%', background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${press})`}}>
    <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24"><path d="M12 19 V5 M5 12 L12 5 L19 12" fill="none" stroke={C.ink} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);

export const IconCalendar = () => (
  <svg width={150} height={150} viewBox="0 0 48 48" fill="none" stroke="url(#ig)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <defs><linearGradient id="ig" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={C.mauve} /><stop offset="1" stopColor={C.orchid} /></linearGradient></defs>
    <rect x={7} y={10} width={34} height={31} rx={7} /><path d="M7 19 H41 M16 6 V13 M32 6 V13" /><path d="M17 29 L22 34 L31 25" stroke={C.mauve} />
  </svg>
);
export const IconDeveloper = () => (
  <svg width={150} height={150} viewBox="0 0 48 48" fill="none" stroke="url(#ig2)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <defs><linearGradient id="ig2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={C.mauve} /><stop offset="1" stopColor={C.orchid} /></linearGradient></defs>
    <path d="M10 42 V8 M10 8 H40 M34 8 V16" /><rect x={29} y={16} width={10} height={6} rx={1.5} /><path d="M18 42 V24 H30 V42 M22 29 H26 M22 35 H26 M6 42 H42" />
  </svg>
);

// ---------- main ----------
export const DUR_GLASS = 13.0;
export const Glass: React.FC = () => {
  const g = useCurrentFrame();
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const fs = [new FontFace(KOM, `url(${staticFile('kom.ttf')})`),
      new FontFace(QAT, `url(${staticFile('qatar-book.ttf')})`, {weight: '400'}),
      new FontFace(QAT, `url(${staticFile('qatar-medium.ttf')})`, {weight: '500'}),
      new FontFace(QAT, `url(${staticFile('qatar-bold.ttf')})`, {weight: '700'})];
    Promise.all(fs.map((f) => f.load())).then((l) => {l.forEach((f) => (document as any).fonts.add(f)); continueRender(h);});
  }, [h]);

  // ---- scene windows
  const dark = interpolate(g, [s(2.3), s(2.45), s(3.62), s(3.8)], [0, 1, 1, 0], clamp);

  // ---- S1: glyph -> search pill + typing (0 - 2.35)
  const gIn = P(g, 0.0, 0.45, pop);
  const morph = P(g, 0.45, 0.85, inOut);
  const pillW = 120 + morph * 760;
  const typed = 'شقة في التجمع؟';
  const nChars = Math.round(interpolate(g, [s(W(2)), s(1.9)], [0, typed.length], clamp));
  const caret = Math.floor(g / 8) % 2 === 0 ? 1 : 0;
  const send1 = s(2.18);
  const press1 = interpolate(g, [send1, send1 + 3, send1 + 8], [1, 0.86, 1], clamp);
  const s1Out = blurOut(g, 2.25, 0.2);

  // ---- S2: dark interlude (2.35 - 3.8)
  const ringP = P(g, 2.4, 2.9, pop);
  const collapse = P(g, 3.4, 3.62, Easing.in(Easing.cubic));
  const burst = P(g, 3.58, 3.9);

  // ---- S3: offer card (3.8 - 5.9)
  const s3Out = blurOut(g, 5.62, 0.3);

  // ---- S4: tiles (5.95 - 8.9)
  const sel1 = s(W(16)), sel2 = s(W(20));
  const act1 = interpolate(g, [sel1, sel1 + 5, sel2, sel2 + 5], [0, 1, 1, 0.15], clamp);
  const act2 = interpolate(g, [sel2, sel2 + 5], [0, 1], clamp);
  const bump = (at: number) => interpolate(g, [at, at + 4, at + 10], [1, 0.95, 1], clamp);
  const swap = P(g, W(18) - 0.05, W(18) + 0.2, inOut);
  const s4Out = blurOut(g, 8.85, 0.25);

  // ---- S5: send (9.0 - 9.95)
  const send2 = s(W(21) + 0.3);
  const press2 = interpolate(g, [send2, send2 + 3, send2 + 8], [1, 0.84, 1], clamp);
  const fly = P(g, W(21) + 0.45, W(21) + 0.85, Easing.in(Easing.cubic));

  // ---- S6: tagline
  const hl = P(g, W(24) + 0.05, W(24) + 0.35, inOut);

  const T = (style: React.CSSProperties, txt: React.ReactNode) => <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', direction: 'rtl', ...style}}>{txt}</div>;

  return (
    <AbsoluteFill style={{fontFamily: QAT, color: C.ink}}>
      <Orbs g={g} />

      {/* ===== S1 ===== */}
      {g < s(2.6) && (
        <AbsoluteFill style={{...s1Out}}>
          {T({top: 640, fontSize: 64, fontWeight: 500, color: C.inkSoft, ...blurIn(g, W(0))}, 'بتدوّر على')}
          {/* glyph flies into the pill's right edge */}
          <div style={{position: 'absolute', left: 540 + morph * (pillW / 2 - 70) - 80, top: 880 - 80 - (1 - morph) * 0,
            transform: `scale(${(0.2 + 0.8 * gIn) * (1 - morph * 0.6)})`, opacity: Math.min(1, gIn * 2), filter: `blur(${(1 - gIn) * 10}px)`}}>
            <Glyph size={160} glow={(1 - morph) * 30} />
          </div>
          {morph > 0 && (
            <Card style={{left: 540 - pillW / 2, top: 820, width: pillW, height: 120, borderRadius: 60, opacity: morph, zIndex: -1}} active={0}>
              <div style={{position: 'absolute', right: 130, left: 130, top: 0, bottom: 0, display: 'flex', alignItems: 'center', direction: 'rtl',
                fontSize: 58, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden'}}>
                {nChars > 0 ? typed.slice(0, nChars) : <span style={{color: 'rgba(31,16,41,.3)'}}>{''}</span>}
                <span style={{width: 4, height: 60, background: C.mauve, marginRight: 6, opacity: caret}} />
              </div>
              <div style={{position: 'absolute', left: 14, top: 14, opacity: P(g, 1.2, 1.4)}}><SendBtn size={92} press={press1} /></div>
            </Card>
          )}
        </AbsoluteFill>
      )}

      {/* ===== S2 dark ===== */}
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
            <div style={{position: 'absolute', left: 540 - 150, top: 860 - 150, width: 300, height: 300, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(42,18,56,.9), rgba(18,10,24,0) 70%)', transform: `scale(${ringP})`}} />
            {/* burst: glyph flashes out of the ring */}
            <div style={{position: 'absolute', left: 540 - 110, top: 860 - 110, opacity: burst > 0 ? 1 - Math.max(0, burst - 0.6) * 2.5 : 0,
              transform: `scale(${0.3 + burst * 1.2})`}}>
              <Glyph size={220} glow={60} />
            </div>
            {T({top: 1180, fontFamily: KOM, fontSize: 132, color: C.cream, display: 'flex', justifyContent: 'center', gap: 36, opacity: 1 - collapse},
              <>
                <span style={{...blurIn(g, W(5))}}>{data.words[5].w}</span>
                <span style={{...blurIn(g, W(6)), color: C.lime}}>{data.words[6].w}</span>
              </>)}
          </>
        )}
      </AbsoluteFill>

      {/* ===== S3 offer card ===== */}
      {g > s(3.7) && g < s(6.0) && (
        <AbsoluteFill style={{...s3Out}}>
          {T({top: 470, fontFamily: KOM, fontSize: 108, display: 'flex', justifyContent: 'center', gap: 28},
            [7, 8, 9, 10].map((i) => <span key={i} style={{...blurIn(g, W(i)), color: i < 9 ? C.inkSoft : C.ink}}>{data.words[i].w}</span>))}
          {T({top: 610, fontFamily: KOM, fontSize: 132, display: 'flex', justifyContent: 'center', gap: 30},
            <>
              <span style={{...blurIn(g, W(11)), color: C.inkSoft}}>{data.words[11].w}</span>
              <span style={{...blurIn(g, W(12)), position: 'relative', display: 'inline-block', background: GRAD, WebkitBackgroundClip: 'text', color: 'transparent'}}>
                {data.words[12].w}
                <span style={{position: 'absolute', right: -12, top: '54%', height: 12, borderRadius: 6, background: C.ink,
                  width: `calc(${P(g, W(12) + 0.12, W(12) + 0.38, inOut) * 100}% + 24px)`, opacity: g > s(W(12) + 0.12) ? 1 : 0}} />
              </span>
            </>)}
          <Card style={{left: 150, top: 900 + (1 - P(g, 4.0, 4.5)) * 80, width: 780, height: 660, opacity: P(g, 4.0, 4.4)}}>
            <div style={{position: 'absolute', right: 50, top: 46}}><Glyph size={64} /></div>
            <div style={{position: 'absolute', right: 50, left: 50, top: 150}}>
              {[0, 1, 2].map((k) => {
                const p = P(g, W(9) + 0.1 + k * 0.22, W(9) + 0.6 + k * 0.22);
                return <div key={k} style={{height: 64, borderRadius: 22, marginBottom: 26, background: 'rgba(123,31,162,.07)', overflow: 'hidden', direction: 'rtl'}}>
                  <div style={{width: `${p * (k === 2 ? 55 : 92)}%`, height: '100%', borderRadius: 22, background: 'linear-gradient(270deg, rgba(181,123,214,.35), rgba(231,184,236,.15))'}} />
                </div>;
              })}
            </div>
            {/* coins */}
            <svg width={260} height={200} style={{position: 'absolute', left: 260, top: 420}}>
              {[0, 1, 2].map((k) => {
                const p = P(g, W(10) + k * 0.12, W(10) + 0.3 + k * 0.12, pop);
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
      {g > s(5.85) && g < s(9.2) && (
        <AbsoluteFill style={{...s4Out}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 430, height: 80, overflow: 'hidden', textAlign: 'center', direction: 'rtl', fontSize: 62, fontWeight: 500, color: C.inkSoft}}>
            <div style={{transform: `translateY(${-swap * 80}px)`}}>
              <div style={{height: 80, display: 'flex', justifyContent: 'center', gap: 20}}>
                {[13, 14, 15].map((i) => <span key={i} style={{...blurIn(g, W(i)), color: i === 13 ? C.ink : C.inkSoft}}>{data.words[i].w}</span>)}
              </div>
              <div style={{height: 80, display: 'flex', justifyContent: 'center', gap: 20}}>
                {[18, 19].map((i) => <span key={i} style={{...blurIn(g, W(i))}}>{data.words[i].w}</span>)}
              </div>
            </div>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 520, height: 200, textAlign: 'center', fontFamily: KOM, fontSize: 150, direction: 'rtl'}}>
            <div style={{position: 'absolute', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 34, ...blurOut(g, W(20) - 0.12, 0.15)}}>
              {[16, 17].map((i) => <span key={i} style={{...blurIn(g, W(i))}}>{data.words[i].w}</span>)}
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, ...blurIn(g, W(20))}}>{data.words[20].w}</div>
          </div>
          {[0, 1].map((k) => {
            const inP = P(g, 6.0 + k * 0.1, 6.45 + k * 0.1, pop);
            const act = k === 0 ? act1 : act2;
            return (
              <Card key={k} active={act} style={{left: k === 0 ? 560 : 140, top: 830 + (1 - inP) * 90, width: 380, height: 430, opacity: Math.min(1, inP * 1.5),
                transform: `scale(${(k === 0 ? bump(sel1) : bump(sel2)) * (1 + act * 0.03)})`}}>
                <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center'}}>{k === 0 ? <IconCalendar /> : <IconDeveloper />}</div>
                <div style={{position: 'absolute', left: 0, right: 0, top: 285, textAlign: 'center', fontSize: 50, fontWeight: 700, color: act > 0.5 ? C.ink : C.inkSoft}}>
                  {k === 0 ? data.words[17].w : data.words[20].w}
                </div>
              </Card>
            );
          })}
        </AbsoluteFill>
      )}

      {/* ===== S5 send ===== */}
      {g > s(8.95) && g < s(10.1) && (
        <AbsoluteFill style={{...blurOut(g, 9.9, 0.2)}}>
          {T({top: 620, fontFamily: KOM, fontSize: 160, ...blurIn(g, W(21) - 0.05)}, data.words[21].w)}
          <Card style={{left: 160, top: 900 - fly * 500, width: 760, height: 120, borderRadius: 60, opacity: P(g, 8.95, 9.2) * (1 - fly),
            transform: `scale(${1 - fly * 0.4})`, background: fly > 0 ? GRAD : 'rgba(255,255,255,.92)'}}>
            <div style={{position: 'absolute', right: 34, top: 28}}><Glyph size={64} /></div>
            <div style={{position: 'absolute', left: 14, top: 14}}><SendBtn size={92} press={press2} /></div>
          </Card>
        </AbsoluteFill>
      )}

      {/* ===== S6 tagline ===== */}
      {g > s(9.8) && (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 540 - 80, top: 470, ...blurIn(g, 9.85, 0.45)}}><Glyph size={160} glow={P(g, 9.85, 10.3) * 24} /></div>
          {T({top: 720, fontFamily: KOM, fontSize: 170, lineHeight: 1.18},
            <>
              <div style={{...blurIn(g, W(22)), color: C.inkSoft}}>{data.words[22].w}</div>
              <div style={{...blurIn(g, W(23))}}>{data.words[23].w}</div>
              <div style={{display: 'inline-block', position: 'relative', ...blurIn(g, W(24))}}>
                <div style={{position: 'absolute', inset: '18% -30px 8% -30px', background: C.lime, borderRadius: 26,
                  transform: `scaleX(${hl})`, transformOrigin: 'right center', boxShadow: `0 0 ${hl * 50}px rgba(212,255,0,.6)`}} />
                <span style={{position: 'relative'}}>{data.words[24].w}</span>
              </div>
            </>)}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
