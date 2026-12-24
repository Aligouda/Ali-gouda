import {Easing} from 'remotion';

// Mortaqa identity. Change a value here and the whole template follows.
// PROVISIONAL: yellow, cream and green come from earlier Mortaqa lesson edits and still need confirming.
export const C = {
  yellow: '#FCFF0A',
  cream: '#F9E9CD',
  green: '#0B4030',
  greenDeep: '#072C21', // derived: green, darker
  greenLift: '#135442', // derived: green, lighter
  paper: '#FFFAF0', // derived: cream, lighter
};

// PROVISIONAL: no logo yet. Put the file in public/ and set LOGO to its name, e.g. 'logo.png'.
export const LOGO: string | null = null;
export const BRAND_NAME = 'Mortaqa';

// Label rule from the earlier edits: a yellow frame about 6px thick.
export const FRAME = 6;

// KOM has no Latin letters and no multiply sign, so Latin and equations are always set in QAT (see Text.tsx).
export const KOM = 'KOM';
export const QAT = 'QAT';
export const FONTS = [
  {family: KOM, file: 'kom.ttf', weight: '900'},
  {family: QAT, file: 'qatar-book.ttf', weight: '400'},
  {family: QAT, file: 'qatar-medium.ttf', weight: '500'},
  {family: QAT, file: 'qatar-bold.ttf', weight: '700'},
  {family: QAT, file: 'qatar-heavy.ttf', weight: '900'},
];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const mix = (p: number, a: number, b: number) => a + (b - a) * p;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
// progress of a move that starts at second `at` and lasts `d` seconds
export const prog = (t: number, at: number, d = 0.4, e = ease) => e(clamp01((t - at) / d));
