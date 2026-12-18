# Đà Lạt Ơi! — Design System (Master)

Built with the `ui-ux-pro-max` search tool (style: Editorial Grid / Magazine; UX rules for
maps, carousels, dragging, chips) and the `frontend-design` process (plan → review → build → critique).

## Subject, audience, primary job
- Subject: Đà Lạt, a pine-covered plateau at ~1.500 m: morning fog, French-era villas, steep
  slopes, tea hills at Cầu Đất, flower farms, night market smoke from bánh tráng nướng.
- Audience: Gen Z, couples, groups of friends, families, first-time independent travellers —
  mostly on phones, often on the road.
- Primary job: find a real place quickly (search, filter, map) and turn picks into a day plan.

## Concept: "Sổ tay đi trốn" — an escape journal
The site reads like a well-made travel journal: big photographs, an editorial serif, generous
paper-white space, and deep pine-green bands that feel like walking into the forest.

## Color (from the brief; roles are ours)
| Token | Hex | Role |
|---|---|---|
| forest | #183D32 | Primary surface for "forest bands", primary buttons, headings on paper |
| pine | #285943 | Hover/secondary, links |
| sage | #A8BBA2 | Quiet accents, map clusters, dividers on dark |
| cream | #FAF8F2 | Paper background |
| beige | #E8DFCF | Secondary surface (chips, inputs) |
| terracotta | #C97956 | Spark only: favorite heart, active pin, the single key CTA |
| terracotta-ink | #A0522F | Terracotta when used as text (passes 4.5:1 on cream) |
| charcoal | #202823 | Body text |
Dark mode ("đêm Đà Lạt"): bg #0F1813, surface #16231C, raised #1D2C24, text #ECE7DC,
muted #A9B5A8, accent #DD906C.

Review note: cream + serif + terracotta is a common generated look. The brief pins this palette,
so we keep it but shift the weight: forest green carries the identity (full-bleed bands, nav,
footer, map UI), terracotta is rationed to <5% of any screen.

## Type
- Display: **Fraunces** (variable, opsz + SOFT axes) — soft, romantic editorial serif with full
  Vietnamese diacritics; used large, tight leading, optical size high.
- Text/UI: **Be Vietnam Pro** 400/500/600 — designed for Vietnamese, clear at small sizes.
- Scale (1.25 minor third, base 16px): 13 · 16 · 20 · 25 · 31 · 39 · 49 · 61 · clamp hero.
- Body line-height 1.6, measure ≤ 68ch. Sentence case everywhere; no all-caps eyebrows.

## Layout
- 12-col grid, max 1320px, gutters 24/32px. Deliberately asymmetric: text blocks sit on
  cols 2–6 or 7–12, images bleed off one edge.
- Section rhythm alternates: full-bleed photo → paper with offset text → forest band → strip.
- Cards are not uniform: mosaic (categories), tall portrait (featured carousel), menu list
  (food), magazine spread (stories), dense row (list view).

```
HERO  [ full-bleed photo + drifting mist                       ]
      [ Đà Lạt Ơi!   (huge serif, bottom-left)        12°C sương ]
      [ ─ search ─────────────────────────── ]  [Khám phá] [Lịch trình]
MOSAIC   [ big ][ s ][ s ]       STORIES  [ img 7 cols ][ text 4 ]
         [ s ][ s ][ big ]                [ text 4 ][ img 7 cols ]
```

## Signature element (spend boldness once)
The hero: a real Đà Lạt photograph under two slow layers of canvas-free CSS mist, the title
"Đà Lạt Ơi!" set enormous in Fraunces with a soft optical axis, and a live thermometer line
("12° · sương nhẹ" style, from Open-Meteo) — the first thing tells you it is cold and misty now.
Everything else stays quiet.

## Motion
- One orchestrated hero entrance (title lines rise, mist fades in). Sections reveal once, 450ms,
  ease-out, 16px travel. No per-card bounce. Hover: image scale 1.04 over 600ms.
- User-triggered motion welcome: heart pop, sheet slide, itinerary build stagger, theme fade.
- `prefers-reduced-motion`: no parallax, no mist drift, reveals render final state.

## UX rules adopted from ui-ux-pro-max
- Touch targets ≥ 44px; visible focus ring (2px pine + offset).
- Map: keep keyboard handler, zoom buttons, cluster at low zoom, click/Enter zooms a cluster,
  no flyTo under reduced motion.
- Dragging alternative: itinerary reorder also by up/down buttons.
- Filter chips wrap instead of clipping; mobile filters live in a bottom sheet.
- No emoji as icons (Lucide only). Images reserve aspect ratio (CLS).
- Unknown data shows "Đang cập nhật" — never invented.
