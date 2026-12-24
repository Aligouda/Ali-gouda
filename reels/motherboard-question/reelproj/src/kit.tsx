import React from 'react';
import {Easing} from 'remotion';

// Mortaqa colours, taken from the callouts in the earlier lesson edits.
export const C = {cream: '#F9E9CD', paper: '#FDF6E9', green: '#0B4030', deep: '#072B20', yellow: '#FCFF0A', soft: '#5F7A6C', chip: '#123F33', metal: '#C9D3C6'};
export const FONT = 'Alexandria';

export const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const pop = Easing.bezier(0.34, 1.56, 0.64, 1);
export const L = (p: number, a: number, b: number) => a + (b - a) * p;
export const pr = (t: number, a: number, d = 0.35, e = ease) => e(c01((t - a) / d));
// 1 between a and b, with soft edges
export const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.28) => pr(t, a, fi) * (1 - pr(t, b, fo, inOut));
export const shake = (t: number, a: number, d = 0.45, amp = 12) => (t < a || t > a + d ? 0 : Math.sin((t - a) * 70) * amp * (1 - (t - a) / d));

export type R = {x: number; y: number; w: number; h: number};
export const mix = (p: number, a: R, b: R): R => ({x: L(p, a.x, b.x), y: L(p, a.y, b.y), w: L(p, a.w, b.w), h: L(p, a.h, b.h)});
export const box = (r: R): React.CSSProperties => ({position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h});

export type PartId = 'cpu' | 'ram' | 'gpu' | 'ssd' | 'power';

// Where each part sits on the board, in board units (960 x 860).
export const BOARD = {w: 960, h: 860};
export const DOCK: Record<PartId, R> = {
  cpu: {x: 300, y: 160, w: 200, h: 200},
  ram: {x: 670, y: 110, w: 132, h: 330},
  gpu: {x: 130, y: 560, w: 540, h: 100},
  ssd: {x: 380, y: 450, w: 240, h: 58},
  power: {x: 872, y: 170, w: 58, h: 220},
};

// Part drawings. Each viewBox matches its dock size, so a part lands on the board undistorted.
export const PartArt: React.FC<{id: PartId}> = ({id}) => {
  const {w, h} = DOCK[id];
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}}>
      {id === 'cpu' && (
        <>
          <rect width={200} height={200} rx={14} fill={C.chip} stroke={C.cream} strokeWidth={5} />
          <rect x={28} y={28} width={144} height={144} rx={16} fill={C.metal} />
          <path d="M44 46 H92 M44 60 H76" stroke={C.green} strokeWidth={6} strokeLinecap="round" />
          <text x={100} y={122} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={42} fill={C.green}>CPU</text>
          <path d="M12 188 L12 170 L30 188 Z" fill={C.yellow} />
        </>
      )}
      {id === 'ram' && [36, 104].map((x) => (
        <g key={x}>
          <rect x={x - 4} y={4} width={28} height={322} rx={6} fill={C.metal} stroke={C.chip} strokeWidth={3} />
          {[26, 66, 106, 146, 196, 236, 276].map((y) => <rect key={y} x={x + 3} y={y} width={14} height={28} rx={3} fill={C.chip} />)}
        </g>
      ))}
      {id === 'gpu' && (
        <>
          <rect y={6} width={540} height={88} rx={16} fill={C.metal} stroke={C.chip} strokeWidth={4} />
          <rect x={-14} y={0} width={14} height={100} rx={4} fill={C.cream} />
          {[120, 270, 420].map((x) => (
            <g key={x}>
              <circle cx={x} cy={50} r={36} fill={C.chip} />
              {[0, 60, 120].map((a) => <path key={a} d={`M${x - 28} 50 H${x + 28}`} stroke={C.metal} strokeWidth={6} strokeLinecap="round" transform={`rotate(${a + 15} ${x} 50)`} />)}
              <circle cx={x} cy={50} r={9} fill={C.metal} />
            </g>
          ))}
        </>
      )}
      {id === 'ssd' && (
        <>
          <rect width={240} height={58} rx={8} fill={C.metal} stroke={C.chip} strokeWidth={3} />
          <rect x={22} y={13} width={52} height={32} rx={4} fill={C.chip} />
          <rect x={86} y={13} width={52} height={32} rx={4} fill={C.chip} />
          <rect x={150} y={13} width={34} height={32} rx={4} fill={C.chip} />
          <circle cx={222} cy={29} r={8} fill={C.chip} />
        </>
      )}
      {id === 'power' && (
        <>
          <rect width={58} height={220} rx={8} fill={C.metal} stroke={C.chip} strokeWidth={3} />
          {Array.from({length: 24}).map((_, i) => <rect key={i} x={10 + (i % 2) * 22} y={9 + Math.floor(i / 2) * 17} width={16} height={12} rx={3} fill={C.chip} />)}
        </>
      )}
    </svg>
  );
};

// Data paths between parts, and the power feed. Board units.
export const DATA_LINES: {id: string; to: PartId | 'chipset'; d: string}[] = [
  ...[0, 1, 2, 3, 4].map((i) => ({id: `ram${i}`, to: 'ram' as const, d: `M500 ${190 + i * 34} H${545 + (i % 2) * 14} L${565 + (i % 2) * 14} ${200 + i * 34} H672`})),
  ...[0, 1, 2].map((i) => ({id: `gpu${i}`, to: 'gpu' as const, d: `M${316 + i * 24} 360 V${430 + i * 14} L${296 + i * 24} ${450 + i * 14} V566`})),
  ...[0, 1].map((i) => ({id: `ssd${i}`, to: 'ssd' as const, d: `M${430 + i * 26} 360 V450`})),
  {id: 'chipset', to: 'chipset', d: 'M500 346 H560 L648 434 V474 L700 526 H760 L790 556 V610'},
];
export const POWER_LINE = 'M900 170 V70 L880 50 H420 L400 70 V160';

// The bare board: sockets, slots and small parts.
export const BoardBase: React.FC = () => (
  <svg width={BOARD.w} height={BOARD.h} viewBox={`0 0 ${BOARD.w} ${BOARD.h}`} style={{position: 'absolute', inset: 0}}>
    <rect width={960} height={860} fill={C.green} />
    <g stroke="#1B5A46" strokeWidth={4} fill="none" strokeLinecap="round">
      <path d="M150 380 H240 L270 410 V530 M60 540 V480 L110 430 H200 M700 700 H640 L610 730 V820 M930 440 V560 L900 590 V700 M560 820 V770 L530 740 M190 60 H330 L350 80 V130 M60 700 V820" />
    </g>
    {[[34, 34], [926, 34], [34, 826], [926, 826], [34, 520], [926, 480]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={14} fill={C.deep} stroke={C.metal} strokeWidth={5} />)}
    {/* rear ports */}
    {[[80, 70], [160, 50], [220, 80], [310, 56]].map(([y, h]) => <rect key={y} x={0} y={y} width={92} height={h} rx={8} fill="#2A6652" stroke={C.deep} strokeWidth={4} />)}
    {/* CPU socket */}
    <rect x={284} y={144} width={232} height={232} rx={18} fill={C.deep} stroke="#2A6652" strokeWidth={5} />
    {[150, 190, 230, 270, 310, 350].map((y) => <rect key={y} x={150} y={y} width={56} height={26} rx={6} fill="#2A6652" />)}
    {/* memory slots */}
    {[672, 706, 740, 774].map((x) => <rect key={x} x={x} y={104} width={26} height={342} rx={6} fill={C.deep} stroke="#2A6652" strokeWidth={3} />)}
    {/* storage slot, expansion slots, power socket */}
    <rect x={372} y={444} width={256} height={70} rx={8} fill={C.deep} stroke="#2A6652" strokeWidth={3} />
    <rect x={126} y={594} width={548} height={32} rx={6} fill={C.deep} stroke="#2A6652" strokeWidth={3} />
    <rect x={126} y={700} width={180} height={28} rx={6} fill={C.deep} stroke="#2A6652" strokeWidth={3} />
    <rect x={126} y={780} width={440} height={32} rx={6} fill={C.deep} stroke="#2A6652" strokeWidth={3} />
    <rect x={866} y={164} width={70} height={232} rx={8} fill={C.deep} stroke="#2A6652" strokeWidth={3} />
    {/* chipset, battery, capacitors */}
    <rect x={715} y={610} width={150} height={150} rx={16} fill="#2A6652" stroke={C.deep} strokeWidth={5} />
    <path d="M740 640 H840 M740 670 H840 M740 700 H840 M740 730 H840" stroke={C.green} strokeWidth={9} strokeLinecap="round" />
    <circle cx={430} cy={712} r={34} fill={C.metal} stroke={C.deep} strokeWidth={5} />
    {[[600, 60], [640, 60], [150, 440], [600, 700], [600, 742]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={13} fill={C.metal} stroke={C.deep} strokeWidth={5} />)}
  </svg>
);
