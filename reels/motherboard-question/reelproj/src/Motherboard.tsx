import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {BOARD, BoardBase, C, DATA_LINES, DOCK, FONT, L, POWER_LINE, PartArt, PartId, R, box, c01, inOut, mix, pop, pr, shake, win} from './kit';

/*
  Mortaqa trial reel: the motherboard. Question -> explanation -> takeaway, no voice-over.
  Built from the structure of reels/brokers-question: the search bar splits into five parts,
  the parts fly onto the board, one path breaks, and the board folds into the closing card.
*/
export const DUR_MOTHERBOARD = 29;
const FPS = 30;

// ---------- script: every line on screen, with its time ----------
type Word = [text: string, tone?: 'mark'];
type Line = {t: number; end: number; size: number; rows: Word[][]};
const SCRIPT: Line[] = [
  {t: -1, end: 3.0, size: 128, rows: [[['الجهاز']], [['بيهنّج؟', 'mark']]]},
  {t: 3.3, end: 6.7, size: 92, rows: [[['ممكن'], ['تكون']], [['أي'], ['قطعة'], ['من'], ['دول']]]},
  {t: 7.0, end: 9.9, size: 92, rows: [[['بس'], ['فيه'], ['حاجة']], [['واصلة', 'mark'], ['بينهم'], ['كلهم']]]},
  {t: 10.2, end: 13.4, size: 128, rows: [[['الماذربورد', 'mark']]]},
  {t: 13.7, end: 17.3, size: 92, rows: [[['هي'], ['الطريق', 'mark'], ['اللي']], [['الداتا'], ['بتمشي'], ['فيه']]]},
  {t: 17.6, end: 21.6, size: 78, rows: [[['لو'], ['الطريق'], ['اتقطع،'], ['ممكن']], [['العيب'], ['يبان'], ['في'], ['الرامات', 'mark']]]},
  {t: 21.9, end: 25.7, size: 92, rows: [[['قبل'], ['ما'], ['تغيّر'], ['القطعة']], [['افحص'], ['الماذربورد', 'mark']]]},
];
const QUESTION = 'العيب في إيه؟';
const PARTS: {id: PartId; label: string}[] = [
  {id: 'cpu', label: 'المعالج'}, {id: 'ram', label: 'الرامات'}, {id: 'gpu', label: 'كارت الشاشة'}, {id: 'ssd', label: 'التخزين'}, {id: 'power', label: 'الباور'},
];

// ---------- timing ----------
const T = {type: 0.35, send: 2.5, split: 2.8, board: 7.2, fly: 7.7, frames: 10.5, traces: 13.6, zoom: 17.4, cut: 18.5, symptom: 19.6, heal: 23.4, fold: 25.7, close: 26.2};

// ---------- geometry ----------
const PILL: R = {x: 100, y: 960, w: 880, h: 140};
const STAGE: R = {x: 60, y: 720, w: BOARD.w, h: BOARD.h};
const END: R = {x: 140, y: 720, w: 800, h: 460};
const TW = 420, TH = 260;
const TILES: Record<PartId, R> = {
  cpu: {x: 560, y: 740, w: TW, h: TH}, ram: {x: 100, y: 740, w: TW, h: TH},
  gpu: {x: 560, y: 1030, w: TW, h: TH}, ssd: {x: 100, y: 1030, w: TW, h: TH},
  power: {x: 330, y: 1320, w: TW, h: TH},
};
// the drawing inside a tile: fits a 300 x 140 area above the label
const artInTile = (id: PartId, tile: R): R => {
  const d = DOCK[id];
  const k = Math.min(300 / d.w, 140 / d.h);
  return {x: tile.x + (tile.w - d.w * k) / 2, y: tile.y + 26 + (140 - d.h * k) / 2, w: d.w * k, h: d.h * k};
};
const onStage = (r: R): R => ({...r, x: r.x + STAGE.x, y: r.y + STAGE.y});

const text = (size: number, weight = 800): React.CSSProperties => ({direction: 'rtl', fontFamily: FONT, fontWeight: weight, fontSize: size, color: C.green, whiteSpace: 'nowrap'});

const Headline: React.FC<{t: number}> = ({t}) => (
  <>
    {SCRIPT.map((line) => {
      if (t < line.t || t > line.end + 0.3) return null;
      const out = pr(t, line.end, 0.28, inOut);
      let n = 0;
      return (
        <div key={line.t} style={{...box({x: 40, y: 270, w: 1000, h: 380}), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14,
          opacity: 1 - out, transform: `translateY(${-40 * out}px)`}}>
          {line.rows.map((row, i) => (
            <div key={i} style={{...text(line.size), display: 'flex', columnGap: line.size * 0.26, lineHeight: 1.45}}>
              {row.map(([w, tone]) => {
                const at = line.t + 0.05 + n++ * 0.16;
                const p = pr(t, at, 0.35);
                return (
                  <span key={w} style={{position: 'relative', display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 34}px)`}}>
                    {tone === 'mark' && <span style={{position: 'absolute', right: -14, top: '14%', height: '74%', width: `calc(${pr(t, at + 0.2, 0.4, inOut)} * (100% + 28px))`, background: C.yellow, borderRadius: 14}} />}
                    <span style={{position: 'relative'}}>{w}</span>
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

const Question: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={20} r={20} fill={C.yellow} />
    <path d="M26 15 C26 11 23.5 8.5 20 8.5 C16.5 8.5 14 11 14 14.5 C14 19 20 19 20 24" fill="none" stroke={C.green} strokeWidth={4} strokeLinecap="round" />
    <circle cx={20} cy={31} r={2.7} fill={C.green} />
  </svg>
);

// S1: the question is typed, then sent
const Search: React.FC<{t: number}> = ({t}) => {
  if (t > T.split + 0.35) return null;
  const typed = QUESTION.slice(0, Math.round(QUESTION.length * c01((t - T.type) / 1.3)));
  const press = 1 - 0.16 * Math.sin(Math.PI * c01((t - T.send) / 0.25));
  const out = pr(t, T.split, 0.3, inOut);
  return (
    <div style={{...box(PILL), borderRadius: 70, background: '#fff', border: `5px solid ${C.green}`, boxSizing: 'border-box', opacity: 1 - out, transform: `scale(${1 - 0.25 * out})`}}>
      <div style={{position: 'absolute', left: 14, top: 14, width: 102, height: 102, borderRadius: 51, background: C.yellow, transform: `scale(${press})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width={52} height={52} viewBox="0 0 24 24"><path d="M12 19 V5 M5 12 L12 5 L19 12" fill="none" stroke={C.green} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <div style={{...text(56, 600), position: 'absolute', right: 48, top: 0, height: 130, display: 'flex', alignItems: 'center'}}>
        {typed}
        <span style={{width: 5, height: 62, marginRight: 8, borderRadius: 3, background: C.green, opacity: Math.floor(t * 3) % 2 ? 0.15 : 1}} />
      </div>
    </div>
  );
};

// S2: five suspects. The tile fades as its drawing leaves for the board.
const Tiles: React.FC<{t: number}> = ({t}) => {
  if (t < T.split || t > T.fly + 1.2) return null;
  const centre: R = {x: 540 - TW / 2, y: PILL.y - 60, w: TW, h: TH};
  return (
    <>
      {PARTS.map(({id, label}, i) => {
        const r = mix(pr(t, T.split + i * 0.05, 0.55), centre, TILES[id]);
        const on = win(t, 3.9 + i * 0.5, 4.4 + i * 0.5, 0.15, 0.2);
        const out = pr(t, T.fly + i * 0.14 - 0.1, 0.3, inOut);
        const q = pr(t, 3.9 + i * 0.5, 0.35, pop) * (1 - out);
        return (
          <div key={id} style={{...box(r), opacity: pr(t, T.split, 0.2) * (1 - out), transform: `scale(${1 + 0.05 * on})`, borderRadius: 36, background: '#fff', boxSizing: 'border-box',
            border: `${5 + 4 * on}px solid ${on > 0.5 ? C.yellow : C.green}`}}>
            <div style={{...text(44, 600), position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center'}}>{label}</div>
            <div style={{position: 'absolute', left: -20, top: -24, transform: `scale(${q})`}}><Question size={76} /></div>
          </div>
        );
      })}
    </>
  );
};

// Lines that carry data, drawn from the CPU outwards, with pulses travelling both ways.
const Traces: React.FC<{t: number; broken: number}> = ({t, broken}) => (
  <svg width={BOARD.w} height={BOARD.h} style={{position: 'absolute', inset: 0}}>
    <path d={POWER_LINE} fill="none" stroke={C.cream} strokeWidth={9} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr(t, T.traces, 0.8, inOut)} opacity={t < T.traces ? 0 : 0.75} />
    {DATA_LINES.map((l, i) => {
      const at = T.traces + 0.5 + i * 0.09;
      if (t < at) return null;
      const cut = l.to === 'ram' ? broken : 0;
      const pos = (t * 0.9 + i * 0.37) % 1;
      const dir = i % 2 ? pos : 1 - pos;
      return (
        <g key={l.id} fill="none" strokeLinejoin="round">
          <path d={l.d} stroke={C.yellow} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr(t, at, 0.6, inOut)} opacity={1 - 0.65 * cut} />
          {t > at + 0.6 && cut < 0.05 && <path d={l.d} stroke="#fff" strokeWidth={15} strokeLinecap="round" pathLength={1} strokeDasharray="0.001 2" strokeDashoffset={-dir} />}
        </g>
      );
    })}
    {/* the break: a jagged gap across the memory lines */}
    <path d="M590 168 L574 214 L600 250 L572 292 L596 350" fill="none" stroke={C.green} strokeWidth={30} strokeLinejoin="round" pathLength={1} strokeDasharray={1}
      strokeDashoffset={1 - broken} opacity={broken > 0.01 ? 1 : 0} />
    <path d="M590 168 L574 214 L600 250 L572 292 L596 350" fill="none" stroke={C.cream} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1}
      strokeDashoffset={1 - broken} opacity={broken > 0.01 ? 1 : 0} />
  </svg>
);

// Yellow frame and cream label, the same callout used in the lesson videos.
const Callout: React.FC<{r: R; label: string; tag: {x: number; y: number}; p: number}> = ({r, label, tag, p}) => (
  <div style={{opacity: p}}>
    <div style={{...box({x: r.x - 12, y: r.y - 12, w: r.w + 24, h: r.h + 24}), boxSizing: 'border-box', border: `7px solid ${C.yellow}`, borderRadius: 8, transform: `scale(${1.15 - 0.15 * p})`}} />
    <div style={{...text(36, 800), position: 'absolute', left: tag.x, top: tag.y, transform: 'translateX(-50%)', background: C.cream, borderRadius: 12, padding: '4px 20px', lineHeight: 1.4}}>{label}</div>
  </div>
);
const TAGS: Record<PartId, {x: number; y: number}> = {cpu: {x: 400, y: 82}, ram: {x: 736, y: 32}, gpu: {x: 400, y: 682}, ssd: {x: 272, y: 450}, power: {x: 872, y: 458}};

const Board: React.FC<{t: number}> = ({t}) => {
  if (t < T.board || t > T.close + 0.4) return null;
  const grow = pr(t, T.board, 0.6, inOut);
  const fold = pr(t, T.fold, 0.55, inOut);
  const frame = mix(fold, STAGE, END);
  // camera: push in on the CPU and memory, then back out for the takeaway
  const z = pr(t, T.zoom, 0.8, inOut) * (1 - pr(t, T.heal - 0.9, 0.8, inOut));
  const scale = L(z, 1, 1.6);
  const cam = `translate(${L(z, 0, 480 - 555 * 1.6)}px, ${L(z, 0, 430 - 280 * 1.6)}px) scale(${scale})`;
  const broken = pr(t, T.cut, 0.35, inOut) * (1 - pr(t, T.heal, 0.5, inOut));
  const symptom = pr(t, T.symptom, 0.35, pop) * (1 - pr(t, T.heal - 1.2, 0.3, inOut));
  const inspect = win(t, T.heal - 0.5, T.fold, 0.4, 0.3);
  const snap = shake(t, T.cut, 0.35, 9);
  return (
    <div style={{...box(frame), borderRadius: 36, overflow: 'hidden', background: C.green, opacity: pr(t, T.board, 0.2), transform: `translateX(${snap}px) scale(${L(grow, 0.6, 1)})`}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: BOARD.w, height: BOARD.h, transform: cam, transformOrigin: '0 0', opacity: 1 - fold}}>
        <BoardBase />
        <Traces t={t} broken={broken} />
        {PARTS.map(({id}, i) => {
          const lands = T.fly + i * 0.14 + 0.6;
          if (t < lands) return null;
          const bump = 1 + 0.07 * Math.sin(Math.PI * c01((t - lands) / 0.25));
          const dead = id === 'ram' ? broken : 0;
          return (
            <div key={id} style={{...box(DOCK[id]), opacity: 1 - 0.55 * dead, transform: `translateX(${id === 'ram' ? shake(t, T.symptom) : 0}px) scale(${bump})`}}><PartArt id={id} /></div>
          );
        })}
        {t > T.frames && t < T.traces && PARTS.map(({id, label}, i) => (
          <Callout key={id} r={DOCK[id]} label={label} tag={TAGS[id]} p={win(t, T.frames + i * 0.35, T.traces - 0.35, 0.3, 0.25)} />
        ))}
        <div style={{position: 'absolute', left: DOCK.ram.x + 21, top: DOCK.ram.y + 120, transform: `scale(${symptom})`}}><Question size={90} /></div>
      </div>
      {/* takeaway: the frame goes round the whole board */}
      <div style={{position: 'absolute', inset: 14, border: `12px solid ${C.yellow}`, borderRadius: 26, opacity: inspect}} />
    </div>
  );
};

// Drawings in flight, above both the tiles and the board.
const Flyers: React.FC<{t: number}> = ({t}) => {
  if (t < T.split) return null;
  const centre: R = {x: 540 - TW / 2, y: PILL.y - 60, w: TW, h: TH};
  return (
    <>
      {PARTS.map(({id}, i) => {
        const start = T.fly + i * 0.14;
        if (t >= start + 0.6) return null;
        const tile = mix(pr(t, T.split + i * 0.05, 0.55), centre, TILES[id]);
        const p = pr(t, start, 0.6, inOut);
        return <div key={id} style={{...box(mix(p, artInTile(id, tile), onStage(DOCK[id]))), opacity: pr(t, T.split + 0.1, 0.25), transform: `scale(${1 + 0.15 * Math.sin(Math.PI * p)})`}}><PartArt id={id} /></div>;
      })}
    </>
  );
};

// Closing card. The name is plain text until the real logo is supplied.
const Close: React.FC<{t: number}> = ({t}) => {
  if (t < T.close) return null;
  const a = pr(t, T.close, 0.4), b = pr(t, T.close + 0.3, 0.4), line = pr(t, T.close + 0.2, 0.6, inOut);
  return (
    <div style={{...box(END), borderRadius: 36, background: C.green, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22}}>
      <div style={{...text(150), color: C.cream, lineHeight: 1.3, opacity: a, transform: `translateY(${(1 - a) * 40}px)`}}>مرتقى</div>
      <div style={{width: 420 * line, height: 12, borderRadius: 6, background: C.yellow}} />
      <div style={{...text(44, 600), direction: 'ltr', color: C.cream, opacity: b}}>CompTIA A+ Core 1</div>
    </div>
  );
};

export const Motherboard: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const range = {arabic: 'U+0600-06FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC', latin: 'U+0000-00FF, U+2000-206F'};
    const faces = (['arabic', 'latin'] as const).flatMap((s) => ['600', '800'].map((weight) =>
      new FontFace(FONT, `url(${staticFile(`alexandria-${s}-${weight}.woff2`)})`, {weight, unicodeRange: range[s]})));
    Promise.all(faces.map((f) => f.load())).then((loaded) => {
      loaded.forEach((f) => (document as any).fonts.add(f));
      continueRender(handle);
    });
  }, [handle]);

  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><pattern id="dots" width={54} height={54} patternUnits="userSpaceOnUse"><circle cx={27} cy={27} r={3} fill={C.cream} /></pattern></defs>
        <rect width={1080} height={1920} fill="url(#dots)" />
      </svg>
      <Headline t={t} />
      <Search t={t} />
      <Board t={t} />
      <Tiles t={t} />
      <Flyers t={t} />
      <Close t={t} />
    </AbsoluteFill>
  );
};
