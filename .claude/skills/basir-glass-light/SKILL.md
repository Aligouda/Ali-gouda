---
name: basir-glass-light
description: "بصير جلاس لايت: a bright, airy Arabic motion reel with no voice-over, cut to a 120 BPM grid. White glass UI (search bar, answer card, choice tiles) on a pastel Basir world, one dark interlude, KOMission + Qatar 2022 fonts. Every scene is born from the one before it, something meaningful moves at least every 0.5 s, and the sound design is cut from Ali's reference video, never synthesised. Use when Ali asks for جلاس لايت، الستايل الفاتح، أو ستايل الريفرنس بتاع Gemini."
---

# بصير جلاس لايت (Basir Glass Light)

A reel where the motion, the beat and the sound design carry the message together, with no voice-over. On-screen text is the script. Output: 1080x1920, 30 fps, H.264 MP4, AAC 320k. Talk to Ali in Egyptian Arabic.

Working example (approved look): `reels/test-journey/reel_glass_sfx.mp4` and `GlassLight.tsx` in the Ali-gouda repo. The template is in `references/template/`.

## 1. Intake (one message, only what is missing)
- **Script lines** to show (Arabic). Never invent numbers, names or claims. Any label you write yourself is listed in the reply under «كلام كتبته أنا».
- **Reference video for sound** (mp4 with audio). Default: `reels/reference/ref.mp4` (Gemini promo) if Ali doesn't send another.
- **Music**: none by default (the reference has none). Only add a track Ali sends; then put the grid on that track's BPM.
- **Logo**: none unless asked. Use the Basir glyph (gradient house + lime window) from the template, never another brand's mark.

## 2. Fonts (never ask Ali for them)
Already in the repo `fonts/` folder, and in the **BASIR** design system artifact on his account (slug `f9075beb-0a44-44c0-9542-4e6819be43d9`, `project/fonts/`): `KOMission-Black.ttf`, `Qatar2022Arabic-{thin,book,medium,bold,heavy}.ttf`. Copy them to `public/` as `kom.ttf`, `qatar-book.ttf`, `qatar-medium.ttf`, `qatar-bold.ttf`.
- **KOMission**: headlines, the big swapping word, the tagline stack. Arabic only, no Latin.
- **Qatar 2022**: small lines, labels inside cards and tiles, typed text. It has Latin too, so English words can stay English here.

## 3. Look
| Role | Value |
|---|---|
| World | `#F7F3FA` + 4 slowly drifting blurred orbs: orchid `rgba(181,123,214,.55)`, lime `rgba(212,255,0,.28)`, blush `rgba(231,184,236,.6)`, mauve `rgba(123,31,162,.18)`. Add the grain layer (feTurbulence, 9%, multiply) or the orbs band. |
| Ink | `#1F1029` for text. Faded words use the solid `#8B8292`. |
| Mauve family | gradient `#7B1FA2 → #B57BD6 → #E7B8EC` on the glyph, icons, one accent word, and the bar when it flies |
| Lime `#D4FF00` | energy only, in small doses: send button, glow and ring on the selected tile, highlighter behind the last key word, a few dust particles. Never as a big fill behind body text. |
| Glass card | white 92%, radius 48, shadow `0 30px 80px rgba(73,30,98,.14)`, 2 px orchid hairline |
| Dark interlude | radial `#2A1238 → #120A18`, conic gradient ring (mauve, orchid, lime, blush), cream and lime stars, cream KOMission text with the key word in lime |

**No transparent text colours.** Arabic letters overlap at their joins, so `rgba()` text or a `color` with alpha shows a darker seam inside the word. Fade with a solid mixed colour (`#8B8292`) and animate `opacity` on the element only (an element's opacity composites as one layer, so no seams).

## 4. The two rules
**Rule 1: something meaningful moves at least every 0.5 s.** It must be a move that adds meaning (a word lands, a card is chosen, a check draws, a building rises), not decoration. Keep one focal action at a time, so it entertains the brain without scattering it. List every move in `export const EVENTS` in the composition and run:
```bash
python3 .claude/skills/basir-glass-light/scripts/check_rhythm.py src/GlassLight.tsx   # exits 1 and lists any gap > 0.5 s
```
**Rule 2: continuity. Every scene is born from an element of the previous one.** Nothing pops from nothing and nothing hard-cuts. The approved chain:
1. Dust converges → the **glyph** pops.
2. The glyph slides to the bar's edge as the **search bar** grows out of it, and the text is typed letter by letter (one letter per 16th note).
3. The **send button** is pressed → the **dark interlude opens as a circle from the button** (`clip-path: circle()` growing from the button centre).
4. The dark ring collapses → the **glyph bursts** out of it → white flash back to light.
5. The glyph **travels** to the header of the **answer card**, and the card **grows from that point** (`transform-origin` at the glyph).
6. The card **folds** (scales down + blur up) → two **choice tiles are born at its centre** and spread out.
7. The tiles are chosen one by one (click + lime glow), then **merge into the centre and become the send bar**.
8. Send pressed → the bar **shrinks and flies into the top glyph** of the tagline.
9. Tagline stack (one word per line), a lime highlighter on the last word, a ripple from the glyph, a gentle settle (scale 0.96), then a blur-out.

Motion grammar that keeps the brain at ease:
- One axis: entries rise up from below (+26 px, blur 18 → 0), exits leave upward with blur. Everything stays on the centre column.
- One easing family: `ease = bezier(.16,1,.3,1)` for reveals, `inOut = bezier(.65,0,.35,1)` for morphs and travels, `pop = bezier(.34,1.56,.64,1)` for objects landing, `in-cubic` for things being pulled away.
- Small line above, one big word: the small line swaps by rolling up inside a mask, and the big word blur-swaps.
- A whole-frame breath on every beat (scale +0.5% decaying), only in the light parts.

## 5. Timing grid
120 BPM: beat = 0.5 s, bar = 2 s. Words land on beats or eighths (0.25 s). Typed letters land on 16ths (0.125 s). Each scene ≈ 1-2 bars. The dark interlude is exactly one bar and opens on the downbeat with the boom. Total 16-20 s. Keep `TXT` (word, time) and `EVENTS` in the composition as the single source of truth.

## 6. Sound: only sounds from the reference
Ali rejects synthesised "AI" sounds. Never generate SFX or music with code or AI. Cut every sound sample-exact from the reference and place it on the matching move:
```bash
python3 .claude/skills/basir-glass-light/scripts/ref_sounds.py analyse ref.mp4      # silence-separated groups + low/mid/high profile
python3 .claude/skills/basir-glass-light/scripts/ref_sounds.py build ref.mp4 cues.json sfx.wav 18
ffmpeg -i video_noaudio.mp4 -i sfx.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k out.mp4
```
`references/cues-example.json` holds the slice times for the Gemini reference and the full cue map of the approved reel. Match by role, the same way the reference uses each sound:

| Move | Reference sound |
|---|---|
| glyph / logo appears, final tagline | riser that **ends** on the hit + bell chord |
| morph into a bar, a bar appears, highlighter | short sparkle |
| typing, small builds, coins | single keyboard ticks |
| send pressed | send pop |
| into the dark | glide + sub boom on the downbeat, then the "thinking" air and the "ready" hit on the key word |
| burst back to light | second riser ending on the burst + its chime |
| answer card filling | the "answer streaming" glitter |
| tiles appear | the grid-transition sparkle |
| tile chosen | the UI click (same click every time) |

Keep the reference's levels (no compression, no EQ). Leave real silence where nothing happens, as the reference does. **Copyright:** these sounds belong to the reference's owner. They're fine for tests and client pitches. For a published ad, tell Ali and swap in licensed sounds from his library (Envato or Artlist), keeping the same cue map.

## 7. Build workflow
1. Project: a Remotion project with `remotion`, `@remotion/cli`, `react`, `react-dom`. Copy `references/template/*`. Run `npm install` in the project first if `node_modules` is missing. `remotion.config.ts` uses the browser in `/opt/remotion-base` if it exists, then the cloud container's `/opt/pw-browsers`, and otherwise lets Remotion download one. Prefix network commands with `NODE_USE_ENV_PROXY=1`.
2. Fill `TXT` with Ali's lines on the grid, adapt the scenes (keep the chain from §4), and fill `EVENTS`.
3. Run `check_rhythm.py` until it passes.
4. Preview: `npx remotion render src/index.ts GlassLight preview.mp4 --scale=0.5 --muted --concurrency=2`. Tile about 20 frames into a contact sheet and check it: overflow, seams in faded words, overlapping scenes during morphs, grey mid-fades (use a white flash instead), anything too faint on the light background.
5. Full render `--crf=17 --muted` in the background. Build the soundtrack with the cue map and mux.
6. Commit and push.

## 8. Reply to Ali
A short scene list naming the morph chain, then «راجع الحاجات دي»: labels you wrote yourself, the copyright note on the sounds, and that you can't hear the result, so he should listen to the timing.
