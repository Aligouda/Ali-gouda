import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {C, Card, Glyph, Orbs, SendBtn} from './Glass';
import data from './words.json';

/*
  Basir Glass Light, on Ali's VO ("إيه اللي شغال معاك دلوقتي؟").
  Words appear when spoken. Two glass cards (A = right, B = left) live through the whole reel
  and morph between states: counter card -> search bar -> dark interlude -> two cards -> list -> two tiles -> budget meter -> bar -> glyph.
*/
export const DUR_BROKERS = 69.5;
const FPS = 30;
const KOM = 'KOM', QAT = 'QAT';
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const pop = Easing.bezier(0.34, 1.56, 0.64, 1);
const accel = Easing.in(Easing.cubic);
const pr = (t: number, a: number, d = 0.35, e = ease) => e(c01((t - a) / d));
const L = (p: number, a: number, b: number) => a + (b - a) * p;
const PH = data.phrases;
const WD = data.words;
const FILLS: number[] = (data as any).fills ?? [];
const wt = (p: number, k = 0) => WD[PH[p].first + k].t0;

// in / out with blur. a = in, b = out
const vis = (t: number, a: number, b: number, fi = 0.3, fo = 0.28): React.CSSProperties => {
  const i = pr(t, a, fi), o = pr(t, b, fo, inOut);
  return {opacity: i * (1 - o), filter: `blur(${(1 - i) * 14 + o * 14}px)`};
};
const popS = (t: number, a: number, d = 0.35) => pr(t, a, d, pop);
const shake = (t: number, a: number, d = 0.4, amp = 16) => (t < a || t > a + d ? 0 : Math.sin((t - a) * 70) * amp * (1 - (t - a) / d));
const bump = (t: number) => FILLS.reduce((acc, f) => acc + (t >= f && t <= f + 0.3 ? Math.sin((Math.PI * (t - f)) / 0.3) : 0), 0);

// ---------- geometry ----------
type R = {x: number; y: number; w: number; h: number; r: number};
const pt = (x: number, y: number): R => ({x, y, w: 0, h: 0, r: 0});
const ONE: R = {x: 190, y: 960, w: 700, h: 560, r: 56};
const PILL: R = {x: 100, y: 1000, w: 880, h: 132, r: 66};
const BTN = {x: PILL.x + 16 + 50, y: PILL.y + 66};
const RA: R = {x: 560, y: 960, w: 400, h: 620, r: 48};
const RB: R = {x: 120, y: 960, w: 400, h: 620, r: 48};
const LIST: R = {x: 100, y: 900, w: 880, h: 760, r: 52};
const METER: R = {x: 140, y: 1000, w: 800, h: 520, r: 52};
const CEN = pt(540, 1250);
type K = {t: number; d: number; r: R};
const KA: K[] = [
  {t: 0, d: 0, r: pt(540, 1240)}, {t: 0.5, d: 0.45, r: ONE}, {t: 4.6, d: 0.45, r: PILL}, {t: 6.6, d: 0.3, r: pt(BTN.x, BTN.y)},
  {t: 8.85, d: 0, r: CEN}, {t: 8.9, d: 0.45, r: RA}, {t: 32.84, d: 0.5, r: LIST}, {t: 44.78, d: 0.5, r: RA},
  {t: 58.44, d: 0.5, r: METER}, {t: 63.94, d: 0.45, r: PILL}, {t: 68.2, d: 0.4, r: pt(540, 1066)},
];
const KB: K[] = KA.map((k) => ({...k, r: k.r === RA ? RB : k.r}));
const rectAt = (keys: K[], t: number): R => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const k = keys[i];
  const prev = i > 0 ? keys[i - 1].r : k.r;
  const p = k.d === 0 ? 1 : inOut(c01((t - k.t) / k.d));
  return {x: L(p, prev.x, k.r.x), y: L(p, prev.y, k.r.y), w: L(p, prev.w, k.r.w), h: L(p, prev.h, k.r.h), r: L(p, prev.r, k.r.r)};
};
const Box: React.FC<{r: R; style?: React.CSSProperties; children?: React.ReactNode}> = ({r, style, children}) => (
  <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, ...style}}>{children}</div>
);

// ---------- small icons ----------
const Person: React.FC<{size: number; col: string}> = ({size, col}) => (
  <svg width={size} height={size} viewBox="0 0 40 40"><circle cx={20} cy={12} r={8.5} fill={col} /><path d="M4 39 C4 28 11 22.5 20 22.5 C29 22.5 36 28 36 39 Z" fill={col} /></svg>
);
const Badge: React.FC<{kind: 'ok' | 'no' | 'q'; size?: number}> = ({kind, size = 84}) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{overflow: 'visible'}}>
    <circle cx={20} cy={20} r={19} fill={kind === 'ok' ? C.lime : kind === 'no' ? C.night : C.mauve} />
    {kind === 'ok' && <path d="M11.5 20.5 L17.5 26.5 L29 14" fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />}
    {kind === 'no' && <path d="M13.5 13.5 L26.5 26.5 M26.5 13.5 L13.5 26.5" fill="none" stroke={C.cream} strokeWidth={4} strokeLinecap="round" />}
    {kind === 'q' && <text x={20} y={28} textAnchor="middle" fontFamily={KOM} fontSize={24} fill={C.cream}>؟</text>}
  </svg>
);
const Ico: React.FC<{d: string; size?: number; col?: string}> = ({d, size = 70, col = C.mauve}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={col} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const IC = {
  race: 'M6 34 L22 18 M22 18 H13 M22 18 V27 M22 42 L40 24 M40 24 H31 M40 24 V33',
  wallet: 'M8 14 H38 A4 4 0 0 1 42 18 V36 A4 4 0 0 1 38 40 H10 A4 4 0 0 1 6 36 V12 A4 4 0 0 1 10 8 H34 M32 27 H36',
  clock: 'M24 6 A18 18 0 1 0 24.01 6 M24 14 V24 L31 29',
  form: 'M12 6 H32 L38 12 V42 H12 Z M18 20 H32 M18 27 H32 M18 34 H26',
  play: 'M6 11 H42 V37 H6 Z M20 18 L30 24 L20 30 Z',
  mega: 'M8 19 V29 H14 L30 38 V10 L14 19 Z M36 17 Q41 24 36 31 M14 29 L17 40',
  scale: 'M24 7 V41 M12 41 H36 M8 14 H40 M8 14 L3 27 H13 Z M40 14 L35 27 H45 Z',
  tag: 'M24 6 H40 V22 L22 40 L8 26 Z M33 13 A1 1 0 1 0 33.01 13',
  up: 'M24 40 V10 M13 21 L24 10 L35 21',
  down: 'M24 8 V38 M13 27 L24 38 L35 27',
};

// ---------- headline (all spoken words except the ones typed in the bar) ----------
const HEADS = PH.map((p, i) => ({...p, i})).filter((p) => p.where !== 'bar');
const Headline: React.FC<{t: number}> = ({t}) => (
  <>
    {HEADS.map((p, j) => {
      const next = HEADS[j + 1];
      const start = p.t0 - 0.15;
      const end = next ? next.t0 - 0.2 : 68.2;
      if (t < start || t > end + 0.35) return null;
      const out = pr(t, end, 0.28, inOut);
      const words = WD.slice(p.first, p.first + p.n);
      const lines: (typeof words)[] = [];
      words.forEach((w) => (lines[w.line] = lines[w.line] || []).push(w));
      const maxLen = Math.max(...lines.map((l) => l.reduce((a, w) => a + w.w.length + 1, 0)));
      const dark = p.where === 'dark';
      const fs = Math.min(p.n === 1 ? (dark ? 300 : 190) : 128, 960 / (maxLen * 0.43));
      return (
        <div key={j} style={{position: 'absolute', left: 50, right: 50, top: 300, height: 560, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
          gap: fs * 0.12, opacity: 1 - out, filter: `blur(${out * 16}px)`, transform: `translateY(${-out * 40}px)`}}>
          {lines.map((l, li) => (
            <div key={li} style={{direction: 'rtl', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: fs * 0.26, lineHeight: 1.25}}>
              {l.map((w, k) => {
                const p0 = pr(t, w.t0 - 0.05, 0.3);
                const col = dark ? (w.tone === 'lime' ? C.lime : w.tone === 'help' ? C.cream : C.blush) : w.tone === 'help' ? C.ink : C.mauve;
                const sweep = pr(t, w.t0 + 0.12, 0.35, inOut);
                return (
                  <span key={k} style={{position: 'relative', display: 'inline-block', isolation: 'isolate', fontFamily: KOM, fontSize: fs, color: col, opacity: p0,
                    filter: `blur(${(1 - p0) * 14}px)`, transform: `translateY(${(1 - p0) * 30}px) scale(${0.94 + 0.06 * p0})`}}>
                    {w.tone === 'lime' && !dark && (
                      <span style={{position: 'absolute', right: -10, top: '22%', height: '62%', width: `calc(${sweep * 100}% + ${sweep * 20}px)`, background: C.lime, borderRadius: 14, zIndex: -1}} />
                    )}
                    {w.tone === 'accent' && (
                      <span style={{position: 'absolute', right: 0, bottom: fs * 0.02, height: fs * 0.09, width: `${sweep * 100}%`, background: C.lime, borderRadius: 8}} />
                    )}
                    {w.w}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      );
    })}
  </>
);

// ---------- search bar content ----------
const typed = (txt: string, t: number, a: number, b: number) => txt.slice(0, Math.round(txt.length * c01((t - a) / (b - a))));
const BarText: React.FC<{t: number; r: R; style?: React.CSSProperties; children: React.ReactNode; caret?: boolean}> = ({t, r, style, children, caret}) => (
  <div style={{position: 'absolute', left: r.x + 150, width: r.w - 200, top: r.y, height: r.h, display: 'flex', alignItems: 'center', justifyContent: 'flex-start',
    direction: 'rtl', fontFamily: QAT, fontWeight: 700, fontSize: 52, color: C.ink, whiteSpace: 'nowrap', ...style}}>
    {children}
    {caret && <span style={{width: 5, height: 62, background: C.mauve, marginRight: 6, opacity: Math.floor(t * 4) % 2 ? 0.15 : 1, borderRadius: 3}} />}
  </div>
);

// ---------- main ----------
export const Brokers: React.FC = () => {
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

  const ra = rectAt(KA, t), rb = rectAt(KB, t);
  const bm = bump(t);
  const two = (t >= 8.85 && t < 33.34) || (t >= 44.78 && t < 58.94);
  const cardsOn = t < 6.9 || t >= 8.85;
  const aliveB = two ? 1 : 0;

  // active glows
  const actA = Math.max(
    pr(t, wt(11, 1), 0.25) * (1 - pr(t, 24.4, 0.4)),           // تنجح
    pr(t, wt(14, 1), 0.25) * (1 - pr(t, 28.9, 0.3)),           // الداتا
    pr(t, 48.96, 0.3) * (1 - pr(t, wt(27, 4), 0.3)),           // promises in focus until punished
  );
  const actB = Math.max(pr(t, 53.76, 0.3) * (1 - pr(t, 58.3, 0.3)), pr(t, wt(30, 3), 0.15) * (1 - pr(t, wt(30, 3) + 0.15, 0.5)) * 0);
  const dimA = 1 - 0.55 * pr(t, 53.76, 0.3) * (1 - pr(t, 58.3, 0.3));
  const dimB = 1 - 0.55 * pr(t, 48.96, 0.3) * (1 - pr(t, 53.76, 0.3));
  const shA = shake(t, wt(27, 4), 0.45);
  const shB = shake(t, wt(12, 0), 0.45);
  const greyA = pr(t, wt(27, 4) + 0.1, 0.4) * (1 - pr(t, 58.44, 0.3));
  const cardStyle = (r: R, sh: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
    left: r.x + sh, top: r.y, width: r.w, height: r.h, borderRadius: r.r, transform: `scale(${1 + 0.02 * bm})`, ...extra,
  });

  // dark interlude
  const darkR = 2400 * pr(t, 6.62, 0.42, inOut);
  const darkOn = t >= 6.62 && t < 8.5;
  const ringIn = popS(t, 7.2, 0.4);
  const snap = pr(t, wt(4, 0), 0.12, accel);
  const ringCollapse = pr(t, 8.28, 0.15, accel);
  const ringScale = ringIn * L(snap, 1, 0.55) * (1 - ringCollapse) * (1 + 0.04 * bm);
  const flash = t < 8.42 ? 0 : t < 8.5 ? (t - 8.42) / 0.08 : Math.max(0, 1 - (t - 8.5) / 0.45);

  // pill contents
  const q1 = PH[2].text, q2 = PH[35].text, q3 = PH[37].text;
  const press1 = 1 - 0.14 * Math.sin(Math.PI * c01((t - 6.5) / 0.15));
  const press2 = 1 - 0.14 * Math.sin(Math.PI * c01((t - 68.0) / 0.15));
  const erase = c01((t - 65.85) / 0.3);

  // S1 counter
  const n90 = Math.round(90 * pr(t, 0.75, 1.2, inOut));
  const land = popS(t, 1.95, 0.3);

  // list rows
  const ROWS = [
    {at: wt(18, 0), sub: wt(18, 2), v: 0.72, ic: IC.race, label: 'المنافسة على المشروع'},
    {at: wt(19, 0), sub: wt(19, 1), v: 0.45, ic: IC.wallet, label: 'البادجت بتاعتك'},
    {at: wt(20, 0), sub: wt(20, 5), v: 0.8, ic: IC.clock, label: 'عمر الكامبين وصرفها'},
    {at: wt(21, 0), sub: wt(21, 3), v: 0.3, ic: IC.form, label: 'سهولة الفورم'},
    {at: wt(22, 0), sub: wt(22, 1), v: 0.62, ic: IC.play, label: 'وضوح المحتوى'},
  ];
  const most = pr(t, wt(23, 0), 0.3);

  const chipLabels = ['التارجت', 'الأوديانس', 'فكرة المحتوى'];
  const chipAt = [wt(10, 1), wt(10, 3), wt(10, 5)];
  const dataAt = [wt(14, 1), wt(14, 2), wt(14, 3)];

  const Chips: React.FC<{r: R; side: 'A' | 'B'}> = ({r, side}) => (
    <>
      {chipLabels.map((c, i) => {
        const p0 = popS(t, chipAt[i], 0.35);
        const shape = side === 'B' ? pr(t, wt(13, 6), 0.35) : 0;          // الشكل: B keeps only the outline
        const fail = side === 'B' ? pr(t, wt(12, 1), 0.3) * (1 - shape) : 0;
        const data = side === 'A' ? pr(t, dataAt[i], 0.2) * (1 - pr(t, 28.9, 0.3)) : 0;
        return (
          <div key={i} style={{position: 'absolute', left: r.x + 30, width: r.w - 60, top: r.y + 250 + i * 104, height: 82, borderRadius: 41,
            background: shape ? `rgba(255,255,255,${1 - shape})` : data ? `rgba(212,255,0,${0.25 + 0.6 * data})` : 'rgba(123,31,162,.08)',
            border: shape ? `4px dashed rgba(139,130,146,${shape})` : '4px solid transparent', boxSizing: 'border-box',
            display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl', fontFamily: QAT, fontWeight: 700, fontSize: 40,
            color: fail ? C.inkSoft : C.mauve, opacity: p0 > 0 ? Math.min(1, p0) : 0, transform: `scale(${0.6 + 0.4 * p0})`,
            boxShadow: data ? `0 0 ${40 * data}px rgba(212,255,0,${data})` : undefined}}>
            <span style={{opacity: 1 - shape}}>{c}</span>
          </div>
        );
      })}
    </>
  );

  const chart = (r: R, draw: number) => (
    <svg width={r.w} height={r.h} style={{position: 'absolute', left: r.x, top: r.y, overflow: 'visible'}}>
      <defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={C.orchid} /><stop offset="1" stopColor={C.mauve} /></linearGradient></defs>
      <path d={`M 50 440 L 130 400 L 200 415 L 270 330 L ${r.w - 50} 230`} fill="none" stroke="url(#cg)" strokeWidth={14}
        strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      <path d={`M 40 470 H ${r.w - 40}`} stroke="rgba(139,130,146,.35)" strokeWidth={4} strokeLinecap="round" />
    </svg>
  );

  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Orbs g={g} />

      {/* opening glyph */}
      {t < 0.9 && (
        <div style={{position: 'absolute', left: 540 - 80, top: 1240 - 80, transform: `scale(${popS(t, 0.05, 0.4) * (1 - pr(t, 0.5, 0.3, inOut))})`}}>
          <Glyph size={160} glow={30} />
        </div>
      )}

      {/* cards */}
      {cardsOn && (
        <>
          <Card style={cardStyle(rb, shB, {opacity: aliveB * dimB})} active={actB} />
          <Card style={cardStyle(ra, shA, {opacity: (t < 0.5 ? 0 : 1) * dimA, filter: greyA ? `grayscale(${greyA})` : undefined})} active={actA} />
        </>
      )}

      {/* S1: 90% counter + ten brokers */}
      {t < 4.9 && (
        <div style={vis(t, 0.75, 4.45, 0.3, 0.2)}>
          <div style={{position: 'absolute', left: ONE.x, width: ONE.w, top: ONE.y + 50, textAlign: 'center', fontFamily: KOM, fontSize: 230, color: C.mauve, direction: 'ltr',
            transform: `scale(${1 + 0.08 * Math.sin(Math.PI * c01((t - 1.95) / 0.3))})`}}>{n90}%</div>
          {Array.from({length: 10}).map((_, i) => {
            const on = pr(t, 2.3 + i * 0.1, 0.2) * (i < 9 ? 1 : 0);
            const x = ONE.x + ONE.w - 70 - i * 62 - 28;
            const qb = i < 9 ? popS(t, wt(1, 0) + i * 0.06, 0.3) : 0;
            return (
              <div key={i} style={{position: 'absolute', left: x - 28, top: ONE.y + 430}}>
                <div style={{transform: `translateY(${-10 * Math.sin(Math.PI * c01((t - 2.3 - i * 0.1) / 0.25))}px)`}}>
                  <Person size={56} col={on ? C.mauve : '#D9D2DE'} />
                </div>
                <div style={{position: 'absolute', left: 10, top: -50, transform: `scale(${qb})`, transformOrigin: '50% 100%'}}><Badge kind="q" size={40} /></div>
              </div>
            );
          })}
          <div style={{opacity: land * 0}} />
        </div>
      )}

      {/* bar: first question */}
      {t >= 4.9 && t < 6.75 && (
        <>
          <div style={{position: 'absolute', left: PILL.x + 16, top: PILL.y + 16, ...vis(t, 4.95, 6.55, 0.25, 0.15), transform: `scale(${press1})`}}><SendBtn size={100} /></div>
          <BarText t={t} r={PILL} caret={t < 6.45} style={vis(t, 4.95, 6.55, 0.25, 0.15)}>{typed(q1, t, PH[2].t0 - 0.05, PH[2].t1 - 0.12)}</BarText>
        </>
      )}

      {/* S4-S5: the colleague's campaign and the copy */}
      {t >= 9.0 && t < 33.2 && (
        <>
          {[{r: ra, l: 'زميلك'}, {r: rb, l: 'إنت'}].map((c, i) => (
            <div key={i} style={{position: 'absolute', left: c.r.x + (i ? shB : shA), top: c.r.y + 46, width: c.r.w, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14,
              direction: 'rtl', fontFamily: QAT, fontWeight: 700, fontSize: 44, color: C.inkSoft, ...vis(t, 9.15 + i * 0.12, 32.7, 0.3, 0.25)}}>
              <Person size={50} col={i ? C.orchid : C.mauve} />{c.l}
            </div>
          ))}
          <div style={vis(t, 9.0, 16.08, 0.01, 0.3)}>
            {chart(ra, pr(t, wt(5, 7), 0.5, inOut))}
            <div style={{position: 'absolute', left: ra.x + ra.w - 110, top: ra.y + 130, transform: `scale(${popS(t, wt(5, 9), 0.35)})`}}><Badge kind="ok" /></div>
            {/* copy flies from A to B */}
            {t > wt(6, 0) && t < wt(6, 0) + 0.6 && (
              <div style={{position: 'absolute', left: 0, top: 0, opacity: 0.6, transform: `translateX(${-(ra.x - rb.x) * pr(t, wt(6, 0), 0.5, inOut)}px) translateY(${-60 * Math.sin(Math.PI * c01((t - wt(6, 0)) / 0.5))}px)`}}>
                {chart(ra, 1)}
              </div>
            )}
            <div style={{opacity: pr(t, wt(6, 0) + 0.45, 0.12)}}>{chart(rb, 1)}</div>
            <div style={{position: 'absolute', left: rb.x + rb.w - 110, top: rb.y + 130}}>
              <div style={{position: 'absolute', transform: `scale(${popS(t, wt(6, 3), 0.35) * (1 - pr(t, wt(8, 1), 0.2, inOut))})`}}><Badge kind="ok" /></div>
              <div style={{position: 'absolute', transform: `scale(${popS(t, wt(8, 1) + 0.12, 0.35)})`}}><Badge kind="q" /></div>
            </div>
            {/* = then ≠ */}
            <div style={{position: 'absolute', left: 540 - 50, top: 1220, width: 100, height: 100, borderRadius: 50, background: '#fff', boxShadow: '0 12px 40px rgba(73,30,98,.18)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: KOM, fontSize: 80, color: C.mauve, transform: `scale(${popS(t, wt(6, 4), 0.35)})`}}>
              =
              <div style={{position: 'absolute', left: 18, top: 47, width: 64 * pr(t, wt(8, 0), 0.25, inOut), height: 8, borderRadius: 4, background: C.mauve, transform: 'rotate(-55deg)', transformOrigin: '0 50%', marginLeft: 0}} />
            </div>
          </div>

          {/* S6-S8: same target, same audience, same content */}
          <div style={vis(t, 16.1, 29.1, 0.01, 0.3)}>
            <div style={{position: 'absolute', left: 540 - 50, top: 1220, width: 100, height: 100, borderRadius: 50, background: C.lime, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontFamily: KOM, fontSize: 80, color: C.ink, transform: `scale(${popS(t, wt(9, 2), 0.35) * (1 - pr(t, wt(11, 0), 0.25, inOut))})`, zIndex: 5}}>=</div>
            <Chips r={ra} side="A" />
            <Chips r={{...rb, x: rb.x + shB}} side="B" />
            <div style={{position: 'absolute', left: ra.x + ra.w - 110, top: ra.y + 130, transform: `scale(${popS(t, wt(11, 1), 0.35) * (1 - pr(t, wt(13, 0), 0.25, inOut))})`}}><Badge kind="ok" /></div>
            <div style={{position: 'absolute', left: rb.x + shB + rb.w - 110, top: rb.y + 130, transform: `scale(${popS(t, wt(12, 0), 0.35) * (1 + 0.25 * Math.sin(Math.PI * c01((t - wt(12, 2)) / 0.3))) * (1 - pr(t, wt(13, 0), 0.25, inOut))})`}}><Badge kind="no" /></div>
            {/* copy arrow A -> B */}
            <svg width={1080} height={300} style={{position: 'absolute', left: 0, top: 820, overflow: 'visible'}}>
              <path d="M 760 150 Q 540 20 320 150" fill="none" stroke={C.mauve} strokeWidth={9} strokeLinecap="round" strokeDasharray="1" pathLength={1}
                strokeDashoffset={1 - pr(t, wt(13, 1), 0.5, inOut)} opacity={1 - pr(t, 28.6, 0.3)} />
              <path d="M 345 118 L 318 152 L 360 160" fill="none" stroke={C.mauve} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round"
                style={{opacity: popS(t, wt(13, 3), 0.2) * (1 - pr(t, 28.6, 0.3))}} />
            </svg>
          </div>

          {/* S9: weeks of learning vs zero */}
          <div style={vis(t, 29.24, 32.7, 0.3, 0.25)}>
            {[ra, rb].map((r, i) => {
              const fill = i === 0 ? 0.88 * pr(t, 29.3, 1.3, inOut) : 0;
              return (
                <div key={i}>
                  <div style={{position: 'absolute', left: r.x + 40, width: r.w - 80, top: r.y + 470, height: 34, borderRadius: 17, background: 'rgba(123,31,162,.1)'}}>
                    <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: `${fill * 100}%`, borderRadius: 17, background: `linear-gradient(270deg, ${C.mauve}, ${C.orchid})`,
                      boxShadow: fill ? `0 0 24px rgba(181,123,214,.8)` : undefined}} />
                    {i === 0 && [0.22, 0.44, 0.66].map((m, k) => (
                      <div key={k} style={{position: 'absolute', right: `${m * 100}%`, top: -18, width: 6, height: 70, borderRadius: 3, background: C.lime, transform: `scaleY(${popS(t, 29.3 + 1.3 * m / 0.88 * 0.7, 0.25)})`}} />
                    ))}
                    {i === 1 && <div style={{position: 'absolute', right: -6, top: -6, width: 46, height: 46, borderRadius: 23, background: C.orchid, transform: `scale(${popS(t, wt(16, 1), 0.3) * (1 + 0.15 * Math.sin(t * 9))})`}} />}
                  </div>
                  {i === 0 && <div style={{position: 'absolute', left: r.x, width: r.w, top: r.y + 190, textAlign: 'center', fontFamily: KOM, fontSize: 150, color: C.mauve, direction: 'ltr', opacity: pr(t, 29.3, 0.3)}}>{Math.round(88 * pr(t, 29.3, 1.3, inOut))}%</div>}
                  {i === 1 && <div style={{position: 'absolute', left: r.x, width: r.w, top: r.y + 150, textAlign: 'center', fontFamily: KOM, fontSize: 220, color: C.ink, transform: `scale(${popS(t, wt(16, 3), 0.35)})`}}>0</div>}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* S10-S11: what really decides the result */}
      {t >= 33.2 && t < 45.3 && (
        <div style={vis(t, 33.2, 44.7, 0.2, 0.3)}>
          {ROWS.map((row, i) => {
            const y = LIST.y + 40 + i * 140;
            const sk = popS(t, wt(17, 4) + i * 0.07, 0.3);
            const born = pr(t, row.at - 0.05, 0.3);
            const ic = popS(t, row.at, 0.35);
            const meter = row.v * pr(t, row.sub, 0.4, inOut);
            const focus = i === 4 ? most : 0;
            const dim = i === 4 ? 1 : 1 - 0.6 * most;
            return (
              <div key={i} style={{position: 'absolute', left: LIST.x + 30, width: LIST.w - 60, top: y, height: 116, borderRadius: 30, opacity: Math.min(1, sk) * dim,
                transform: `scale(${(0.85 + 0.15 * sk) * (1 + 0.04 * focus)})`, background: focus ? `rgba(212,255,0,${0.35 * focus})` : 'rgba(123,31,162,.05)',
                boxShadow: focus ? `0 0 0 ${4 * focus}px ${C.lime}, 0 0 ${60 * focus}px rgba(212,255,0,.8)` : undefined}}>
                <div style={{position: 'absolute', right: 22, top: 20, width: 76, height: 76, borderRadius: 38, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transform: `scale(${ic})`, boxShadow: '0 6px 20px rgba(73,30,98,.12)'}}><Ico d={row.ic} size={50} /></div>
                <div style={{position: 'absolute', right: 120, top: 0, height: 116, display: 'flex', alignItems: 'center', direction: 'rtl', fontFamily: QAT, fontWeight: 700, fontSize: 44,
                  color: C.ink, opacity: born, filter: `blur(${(1 - born) * 12}px)`}}>{row.label}</div>
                <div style={{position: 'absolute', right: 120, top: 46, width: 300 * (1 - born), height: 24, borderRadius: 12, background: 'rgba(139,130,146,.18)'}} />
                <div style={{position: 'absolute', left: 30, top: 46, width: 150, height: 24, borderRadius: 12, background: 'rgba(123,31,162,.1)', opacity: born}}>
                  <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: `${meter * 100}%`, borderRadius: 12, background: `linear-gradient(270deg, ${C.mauve}, ${C.orchid})`}} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* S11-S13: promises vs logic */}
      {t >= 44.9 && t < 58.9 && (
        <div style={vis(t, 45.0, 58.44, 0.3, 0.3)}>
          {[{r: ra, sh: shA, ic: IC.mega, l: 'وعود كبيرة', at: wt(24, 1), dim: dimA, grey: greyA}, {r: rb, sh: shB, ic: IC.scale, l: 'كلام بالمنطق', at: wt(25, 2), dim: dimB, grey: 0}].map((c, i) => (
            <div key={i} style={{opacity: c.dim, filter: c.grey ? `grayscale(${c.grey})` : undefined}}>
              <div style={{position: 'absolute', left: c.r.x + c.sh, width: c.r.w, top: c.r.y + 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
                transform: `scale(${popS(t, c.at, 0.35)})`}}>
                <div style={{width: 150, height: 150, borderRadius: 75, background: 'rgba(123,31,162,.08)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Ico d={c.ic} size={96} /></div>
                <div style={{direction: 'rtl', fontFamily: QAT, fontWeight: 700, fontSize: 48, color: C.ink}}>{c.l}</div>
              </div>
            </div>
          ))}
          {/* ولا */}
          <div style={{position: 'absolute', left: 540 - 60, top: 1200, width: 120, height: 84, borderRadius: 42, background: '#fff', boxShadow: '0 12px 40px rgba(73,30,98,.18)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontFamily: KOM, fontSize: 48, color: C.mauve, transform: `scale(${popS(t, wt(25, 0), 0.3) * (1 - pr(t, 48.9, 0.25, inOut))})`}}>ولا</div>
          {/* ؟ on promises */}
          <div style={{position: 'absolute', left: ra.x + 30, top: ra.y + 40, transform: `scale(${popS(t, wt(24, 5), 0.3) * (1 - pr(t, 48.9, 0.25))})`}}><Badge kind="q" size={70} /></div>
          {/* A: unserious client, Meta punishes */}
          <div style={{position: 'absolute', left: ra.x + shA, width: ra.w, top: ra.y + 360, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: dimA, filter: greyA ? `grayscale(${greyA})` : undefined}}>
            <div style={{position: 'relative', transform: `scale(${popS(t, wt(26, 5), 0.35)})`}}>
              <Person size={120} col={pr(t, wt(26, 7), 0.25) > 0.5 ? '#C9C1CF' : C.mauve} />
              <div style={{position: 'absolute', right: -16, bottom: -6, transform: `scale(${popS(t, wt(26, 7), 0.3)})`}}><Badge kind="no" size={56} /></div>
            </div>
            <div style={{transform: `scale(${popS(t, wt(27, 4), 0.35)}) translateY(${10 * Math.sin(t * 10)}px)`}}><Ico d={IC.down} size={110} col={C.ink} /></div>
          </div>
          <div style={{position: 'absolute', left: ra.x + shA + 20, top: ra.y + 26, padding: '6px 22px', borderRadius: 30, background: C.night, color: C.cream, fontFamily: QAT, fontWeight: 700,
            fontSize: 36, direction: 'rtl', transform: `scale(${popS(t, wt(27, 2), 0.3)})`, transformOrigin: '0 50%'}}>ميتا</div>
          {/* B: pricier lead, serious client */}
          <div style={{position: 'absolute', left: rb.x, width: rb.w, top: rb.y + 360, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22}}>
            <div style={{position: 'relative', transform: `scale(${popS(t, wt(29, 2), 0.35)})`}}>
              <Ico d={IC.tag} size={110} />
              <div style={{position: 'absolute', right: -24, top: -30, transform: `translateY(${-14 * Math.sin(Math.PI * c01((t - wt(29, 3)) / 0.3))}px)`}}><Ico d={IC.up} size={60} col={C.mauve} /></div>
            </div>
            <div style={{position: 'relative', transform: `scale(${popS(t, wt(30, 2), 0.35)})`}}>
              <Person size={120} col={C.mauve} />
              <div style={{position: 'absolute', right: -16, bottom: -6, transform: `scale(${popS(t, wt(30, 3), 0.3)})`}}><Badge kind="ok" size={56} /></div>
            </div>
          </div>
          <div style={{position: 'absolute', left: rb.x, top: rb.y, width: rb.w, height: rb.h, borderRadius: rb.r, pointerEvents: 'none',
            boxShadow: `0 0 0 ${6 * pr(t, wt(30, 3), 0.2) * (1 - pr(t, 58.2, 0.3))}px ${C.lime}, 0 0 ${120 * Math.sin(Math.PI * c01((t - wt(30, 3)) / 0.6))}px rgba(212,255,0,.9)`}} />
        </div>
      )}

      {/* S14: not every campaign wins, and the question drains the budget */}
      {t >= 58.6 && t < 64.3 && (
        <div style={vis(t, 58.7, 63.94, 0.25, 0.25)}>
          {Array.from({length: 5}).map((_, i) => {
            const win = [1, 0, 1, 1, 0][i];
            const flip = pr(t, wt(31, 4) + i * 0.08, 0.2);
            return (
              <div key={i} style={{position: 'absolute', left: METER.x + METER.w - 160 - i * 130, top: METER.y + 70, width: 100, height: 100, borderRadius: 50,
                background: flip ? (win ? C.lime : '#E4DEE8') : 'rgba(123,31,162,.12)', transform: `scale(${popS(t, wt(31, 2) + i * 0.06, 0.3) * (1 + 0.12 * Math.sin(Math.PI * flip))})`,
                display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                {flip > 0.5 && <Badge kind={win ? 'ok' : 'no'} size={60} />}
              </div>
            );
          })}
          <div style={{position: 'absolute', left: METER.x, width: METER.w, top: METER.y + 230, textAlign: 'center', direction: 'rtl', fontFamily: QAT, fontWeight: 700, fontSize: 46, color: C.inkSoft,
            ...vis(t, wt(32, 1), 99, 0.3)}}>البادجت</div>
          <div style={{position: 'absolute', left: METER.x + 60, width: METER.w - 120, top: METER.y + 320, height: 90, borderRadius: 45, background: 'rgba(123,31,162,.1)',
            transform: `translateX(${shake(t, wt(33, 5), 0.4, 10)}px) scaleX(${pr(t, wt(32, 0), 0.4)})`}}>
            <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: `${(1 - 0.85 * pr(t, wt(33, 3), 1.3, inOut)) * 100}%`, borderRadius: 45,
              background: `linear-gradient(270deg, ${C.mauve}, ${C.orchid} 70%, ${C.blush})`}} />
          </div>
          {[0, 1, 2].map((k) => {
            const d = c01((t - wt(33, 3) - k * 0.35) / 0.6);
            const xPos = METER.x + 60 + (METER.w - 120) * (1 - 0.85 * pr(t, wt(33, 3) + k * 0.35, 1.3, inOut));
            return d > 0 && d < 1 ? <div key={k} style={{position: 'absolute', left: xPos - 12, top: METER.y + 400 + d * 120, width: 24, height: 30, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: C.orchid, opacity: 1 - d}} /> : null;
          })}
        </div>
      )}

      {/* bar again: old question struck out, the right one typed */}
      {t >= 64.2 && t < 68.6 && (
        <>
          <div style={{position: 'absolute', left: PILL.x + 16, top: PILL.y + 16, ...vis(t, 64.3, 68.15, 0.25, 0.15), transform: `scale(${press2})`}}><SendBtn size={100} /></div>
          {t < 66.3 && (
            <BarText t={t} r={PILL} caret={t < 65.6 || erase > 0} style={{color: t > 65.65 ? C.inkSoft : C.ink, textDecoration: t > 65.65 ? 'line-through' : 'none', textDecorationColor: C.mauve, textDecorationThickness: 6,
              opacity: pr(t, 64.3, 0.25)}}>
              {typed(q2, t, PH[35].t0 - 0.05, PH[35].t1 - 0.05).slice(0, Math.round(q2.length * (1 - erase)))}
            </BarText>
          )}
          {t >= 66.3 && (
            <BarText t={t} r={PILL} caret={t < 67.55} style={{...vis(t, 66.3, 68.15, 0.01, 0.15)}}>
              {t < 67.55 ? typed(q3, t, PH[37].t0 - 0.05, 67.55) : (
                <>
                  {'«إيه اللي يناسب '}
                  <span style={{position: 'relative', isolation: 'isolate', display: 'inline-block'}}>
                    <span style={{position: 'absolute', right: -8, top: '18%', height: '70%', width: `calc(${pr(t, 67.58, 0.3, inOut) * 100}% + ${pr(t, 67.58, 0.3, inOut) * 16}px)`, background: C.lime, borderRadius: 10, zIndex: -1}} />
                    {'مشروعي أنا؟»'}
                  </span>
                </>
              )}
            </BarText>
          )}
        </>
      )}

      {/* dark interlude */}
      {darkOn && (
        <AbsoluteFill style={{background: C.night, clipPath: `circle(${darkR}px at ${BTN.x}px ${BTN.y}px)`}}>
          <div style={{position: 'absolute', left: 540 - 220, top: 1250 - 220, width: 440, height: 440, transform: `scale(${ringScale}) rotate(${t * 20 + snap * 30}deg)`}}>
            <svg width={440} height={440} viewBox="0 0 440 440" style={{overflow: 'visible', filter: `drop-shadow(0 0 ${20 + 40 * snap}px ${snap > 0.5 ? 'rgba(212,255,0,.9)' : 'rgba(181,123,214,.9)'})`}}>
              <circle cx={220} cy={220} r={200} fill="none" stroke={snap > 0.5 ? C.lime : C.orchid} strokeWidth={14} />
              {Array.from({length: 12}).map((_, i) => {
                const a = (i / 12) * Math.PI * 2;
                const x1 = 220 + Math.cos(a - 0.12) * 193, y1 = 220 + Math.sin(a - 0.12) * 193;
                const x2 = 220 + Math.cos(a + 0.12) * 193, y2 = 220 + Math.sin(a + 0.12) * 193;
                const x3 = 220 + Math.cos(a) * 150, y3 = 220 + Math.sin(a) * 150;
                return <path key={i} d={`M${x1} ${y1} L${x3} ${y3} L${x2} ${y2} Z`} fill={snap > 0.5 ? C.lime : C.orchid} />;
              })}
            </svg>
          </div>
        </AbsoluteFill>
      )}
      {t >= 8.38 && t < 8.9 && Array.from({length: 14}).map((_, i) => {
        const a = (i / 14) * Math.PI * 2, d = pr(t, 8.4, 0.45);
        return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * 420 * d - 10, top: 1250 + Math.sin(a) * 420 * d - 10, width: 20, height: 20, borderRadius: 10, background: C.lime, opacity: 1 - d}} />;
      })}

      <Headline t={t} />

      {/* outro glyph */}
      {t >= 68.3 && (
        <div style={{position: 'absolute', left: 540 - 110, top: 1066 - 110, transform: `scale(${popS(t, 68.5, 0.4) * (1 + 0.05 * Math.sin(Math.PI * c01((t - 69.0) / 0.3)))})`}}>
          <Glyph size={220} glow={20 + 30 * pr(t, 68.9, 0.3)} />
        </div>
      )}

      <AbsoluteFill style={{background: '#fff', opacity: flash, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

// scene moves (besides each spoken word). Gaps longer than 0.5 s get a soft pulse on the active glass (FILLS, from words.json).
export const SCENE: [number, string][] = [
  [0.05, 'glyph pops'], [0.5, 'card grows from glyph'], [0.75, 'counter runs'], [1.25, 'counter'], [1.95, '90% lands'], [2.3, 'brokers light up'], [2.8, 'brokers light up'],
  [3.74, 'question bubbles'], [4.6, 'card morphs into bar'], [4.95, 'send button'], [6.5, 'send pressed'], [6.62, 'dark opens'], [7.2, 'trap ring pops'], [7.92, 'trap snaps'],
  [8.28, 'trap collapses'], [8.42, 'burst + flash'], [8.9, 'two cards born'], [9.15, 'labels'], [10.59, 'chart draws'], [10.95, 'check'], [11.58, 'copy flies'],
  [12.42, 'copy check'], [12.64, '= pops'], [14.66, '= struck'], [15.29, 'check flips to ?'], [16.08, 'reset'], [16.69, '= again'], [17.68, 'chip'], [18.51, 'chip'],
  [19.45, 'chip'], [20.7, '= leaves'], [20.99, 'A wins'], [22.68, 'B fails, shakes'], [23.09, 'chips grey'], [23.34, 'x pulses'], [25.16, 'copy arrow'], [25.87, 'arrow head'],
  [26.87, 'B keeps the shape only'], [27.64, 'data lights A'], [29.24, 'learning bar'], [29.6, 'week tick'], [30.0, 'week tick'], [30.4, 'week tick'], [31.2, 'start dot'], [31.75, 'zero pops'],
  [32.84, 'cards merge into list'], [33.95, 'rows skeleton'], [43.92, 'content row lights'], [44.78, 'list splits into two tiles'], [45.24, 'promise tile'], [46.6, '? sticker'],
  [47.32, 'or pill'], [47.92, 'logic tile'], [48.96, 'focus promises'], [50.31, 'client'], [50.73, 'not serious'], [51.96, 'Meta tag'], [52.55, 'punish shake'], [53.76, 'focus logic'],
  [55.57, 'price tag'], [55.8, 'arrow up'], [56.9, 'client'], [57.15, 'serious check + glow'], [58.44, 'tiles merge into meter'], [58.79, 'campaign dots'], [59.44, 'dots flip'],
  [60.48, 'budget bar'], [62.16, 'budget drains'], [62.97, 'bar shakes'], [63.94, 'meter morphs into bar'], [65.65, 'old question struck'], [65.85, 'erased'], [66.45, 'typing'],
  [67.58, 'lime marker'], [68.0, 'send'], [68.2, 'bar shrinks'], [68.5, 'glyph pops'], [68.9, 'glyph glows'], [69.0, 'glyph breathes'],
];
