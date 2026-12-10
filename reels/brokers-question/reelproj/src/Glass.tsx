import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';

// Basir "glass light" style: airy pastel world, white glass UI, one dark interlude.
const FPS = 30;
const s = (x: number) => Math.round(x * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const pop = Easing.bezier(0.34, 1.56, 0.64, 1);
const P = (g: number, a: number, b: number, e = ease) => interpolate(g, [s(a), s(b)], [0, 1], {...clamp, easing: e});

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

