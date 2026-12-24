import React from 'react';
import {C, KOM, QAT, inOut, prog} from './theme';

// Latin words, numbers next to them and equations: one left-to-right unit, set in Qatar 2022.
const RUN = /[A-Za-z0-9(√π][A-Za-z0-9 ×÷=+\-−.,/()%²√π&]*[A-Za-z0-9+)%²π]|[A-Za-z×÷=]/g;
const NEEDS_QAT = /[A-Za-z×÷=²√π]/;
const NBSP = '\u00A0';

const glue = (s: string) => s.replace(RUN, (m) => (NEEDS_QAT.test(m) ? m.replace(/ /g, NBSP) : m));

const pieces = (word: string) => {
  const out: {s: string; latin: boolean}[] = [];
  let last = 0;
  for (const m of word.replace(/\u00A0/g, ' ').matchAll(RUN)) {
    if (!NEEDS_QAT.test(m[0])) continue;
    if (m.index > last) out.push({s: word.slice(last, m.index), latin: false});
    out.push({s: word.slice(m.index, m.index + m[0].length), latin: true});
    last = m.index + m[0].length;
  }
  if (last < word.length) out.push({s: word.slice(last), latin: false});
  return out;
};

export const Mixed: React.FC<{children: string}> = ({children}) => (
  <>
    {pieces(children).map((p, i) =>
      p.latin ? (
        <bdi key={i} dir="ltr" style={{fontFamily: QAT, fontWeight: 900, fontSize: '0.86em'}}>{p.s}</bdi>
      ) : (
        <React.Fragment key={i}>{p.s}</React.Fragment>
      ),
    )}
  </>
);

const KEEP = 18; // a marked phrase up to this many letters stays on one line

// Largest size at which `text` fills a w x h box, estimated from KOM's average letter width.
export const fit = (text: string, w: number, h: number, max: number) => {
  const plain = text.replace(/\*/g, '');
  // a Latin run never breaks, so it counts as one word
  const longest = Math.max(...glue(plain).split(' ').map((x) => x.length));
  const phrase = Math.max(0, ...text.split('*').filter((x, i) => i % 2 === 1 && x.length <= KEEP).map((x) => x.length + 1));
  return Math.min(max, Math.sqrt((w * h * 0.7) / (plain.length * 0.74)), w / (longest * 0.56), phrase ? w / (phrase * 0.5) : max);
};

// Headline: words arrive one by one, then the highlighter sweeps over *marked* phrases from the right.
export const Headline: React.FC<{
  text: string; t: number; at?: number; size: number; color: string; mark?: string; markInk?: string; align?: 'center' | 'right'; step?: number;
}> = ({text, t, at = 0, size, color, mark = C.yellow, markInk = C.green, align = 'center', step = 0.09}) => {
  let n = 0;
  const groups = text.split('*').map((s, i) => ({marked: i % 2 === 1, s}));
  return (
    <div dir="rtl" style={{fontFamily: KOM, fontWeight: 900, fontSize: size, lineHeight: 1.7, color, textAlign: align, textWrap: 'balance'}}>
      {groups.map((g, i) => {
        const parts = glue(g.s).split(/( )/).filter(Boolean);
        const first = n;
        const words = parts.map((w, k) => {
          if (w === ' ') return ' ';
          const p = prog(t, at + n++ * step, 0.45);
          return (
            <span key={k} style={{display: 'inline-block', position: 'relative', zIndex: 1, opacity: p, translate: `0px ${(1 - p) * size * 0.35}px`}}>
              <Mixed>{w}</Mixed>
            </span>
          );
        });
        if (!g.marked) return <React.Fragment key={i}>{words}</React.Fragment>;
        const sweep = prog(t, at + first * step + 0.25, 0.5, inOut);
        return (
          <span key={i} style={{color: sweep > 0.35 ? markInk : color, padding: '0 0.14em', whiteSpace: g.s.length <= KEEP ? 'nowrap' : undefined,
            WebkitBoxDecorationBreak: 'clone', boxDecorationBreak: 'clone',
            backgroundImage: `linear-gradient(${mark}, ${mark})`, backgroundRepeat: 'no-repeat',
            backgroundPosition: '100% 100%', backgroundSize: `${sweep * 100}% 92%`}}>
            {words}
          </span>
        );
      })}
    </div>
  );
};
