import type {Scene} from './lesson';
import {clamp01, inOut, mix} from './theme';

export type Rect = {x: number; y: number; w: number; h: number; r: number};
export type Area = {W: number; H: number; tall: boolean; x: number; y: number; w: number; h: number; headY: number};

// Content area. The tall one keeps clear of the Reels / TikTok buttons and caption.
export const area = (W: number, H: number): Area =>
  H > W
    ? {W, H, tall: true, x: 80, y: 350, w: W - 160, h: 1180, headY: 215}
    : {W, H, tall: false, x: 120, y: 210, w: W - 240, h: 750, headY: 80};

export const itemAt = (s: Scene, i: number, n: number, own?: number) => own ?? 0.7 + (i * (s.dur - 1.2)) / n;

export const questionBox = (a: Area): Rect =>
  a.tall ? {x: a.x, y: 590, w: a.w, h: 700, r: 44} : {x: 300, y: 270, w: a.W - 600, h: 540, r: 44};
export const takeawayBox = (a: Area): Rect =>
  a.tall ? {x: a.x, y: 520, w: a.w, h: 840, r: 52} : {x: 220, y: 240, w: a.W - 440, h: 640, r: 52};
export const speakerBox = (a: Area): Rect =>
  a.tall ? {x: a.x, y: 1310, w: 620, h: 190, r: 32} : {x: a.W - 120 - 620, y: 770, w: 620, h: 190, r: 32};
export const logoBox = (a: Area): Rect =>
  a.tall ? {x: a.W / 2 - 300, y: 620, w: 600, h: 300, r: 44} : {x: a.W / 2 - 300, y: 250, w: 600, h: 300, r: 44};

// Title block: above the content when tall, a right-hand column when wide.
export const titleBox = (a: Area): Rect =>
  a.tall ? {x: a.x, y: a.y, w: a.w, h: 280, r: 0} : {x: a.W - 120 - 560, y: a.y, w: 560, h: a.h, r: 0};
export const bodyBox = (a: Area): Rect =>
  a.tall ? {x: a.x, y: a.y + 310, w: a.w, h: a.h - 310, r: 40} : {x: a.x, y: a.y, w: a.w - 640, h: a.h, r: 40};

export const pointBox = (a: Area, i: number, n: number): Rect => {
  const b = bodyBox(a), gap = 28, h = Math.min(250, (b.h - gap * (n - 1)) / n);
  const top = a.tall ? b.y : b.y + (b.h - (h * n + gap * (n - 1))) / 2;
  return {x: b.x, y: top + i * (h + gap), w: b.w, h, r: 36};
};
export const imageBox = (a: Area, aspect: number): Rect => {
  const b = bodyBox(a);
  const w = Math.min(b.w, b.h * aspect), h = w / aspect;
  return {x: b.x + (b.w - w) / 2, y: a.tall ? b.y : b.y + (b.h - h) / 2, w, h, r: 28};
};
export const partBox = (img: Rect, p: {x: number; y: number; w: number; h: number}): Rect => ({
  x: img.x + (p.x / 100) * img.w, y: img.y + (p.y / 100) * img.h, w: (p.w / 100) * img.w, h: (p.h / 100) * img.h, r: 12,
});
export const equationRow = (a: Area, i: number, n: number): Rect => {
  const b = bodyBox(a), h = a.tall ? 150 : 130;
  return {x: b.x, y: b.y + 20 + i * (h + 20), w: b.w, h, r: 0};
};
export const resultBox = (a: Area, n: number): Rect => {
  const b = bodyBox(a), last = equationRow(a, n, n);
  return {x: b.x, y: last.y + 20, w: b.w, h: a.tall ? 300 : 260, r: 44};
};

// One yellow frame lives through the whole video. These are its stops inside a scene.
export const stops = (s: Scene, a: Area): {at: number; rect: Rect}[] => {
  switch (s.type) {
    case 'question': return [{at: 0, rect: questionBox(a)}];
    case 'takeaway': return [{at: 0, rect: takeawayBox(a)}];
    case 'speaker': return [{at: 0, rect: speakerBox(a)}];
    case 'outro': return [{at: 0, rect: logoBox(a)}];
    case 'equation': return [{at: 0, rect: resultBox(a, s.lines.length)}];
    case 'points': return s.points.map((p, i) => ({at: i ? itemAt(s, i, s.points.length, p.at) : 0, rect: pointBox(a, i, s.points.length)}));
    case 'image': {
      const img = imageBox(a, s.aspect);
      return s.boxes.map((b, i) => ({at: i ? itemAt(s, i, s.boxes.length, b.at) : 0, rect: partBox(img, b)}));
    }
  }
};

export const lerpRect = (p: number, a: Rect, b: Rect): Rect => ({
  x: mix(p, a.x, b.x), y: mix(p, a.y, b.y), w: mix(p, a.w, b.w), h: mix(p, a.h, b.h), r: mix(p, a.r, b.r),
});
export const MOVE = 0.55; // seconds the frame takes between two stops
export const frameAt = (keys: {at: number; rect: Rect}[], t: number): Rect => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].at <= t) i++;
  return i === 0 ? keys[0].rect : lerpRect(inOut(clamp01((t - keys[i].at) / MOVE)), keys[i - 1].rect, keys[i].rect);
};
