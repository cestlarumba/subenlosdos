# Design

The visual spec. Voice and intent live in [`brief.md`](../brief.md); behaviour lives in [`spec.md`](spec.md).

**Reference mockups (agreed 2026-12-20):** https://claude.ai/artifact/YKR9xRWrSwhFWFxSWAkA9m (private to the owner). Six phone screens at 390×844: Entrar, Inicio, El Sorteo, Levantar acta, Actas, Clasificación. When this document and the mockup disagree, this document wins; update both.

## Brand assets (`assets/brand/`)

| File                    | Use                                                                         |
| ----------------------- | --------------------------------------------------------------------------- |
| `logo.webp`             | Original emblem on a cream square. Reference only.                          |
| `logo-transparent.webp` | **In the app.** Transparent outside the outer ring; sand specks kept.       |
| `logo-transparent.png`  | Lossless source for generating PWA icons.                                   |
| `seal.webp`             | Original wax seal ("ACTA CERRADA · INALTERABLE · OFICIAL"). Reference only. |
| `seal-transparent.webp` | **In the app.** Transparent background, soft shadow kept.                   |
| `seal-transparent.png`  | Lossless source.                                                            |

The emblem occupies ~61% of the logo image (ring radius 313 px of 1024). To show the emblem at size _S_, render the image at about _S_ / 0.61.

## Colour tokens

Sampled from the emblem. Names are what code uses (`--color-*`).

| Token       | Hex                  | Use                                                                                 |
| ----------- | -------------------- | ----------------------------------------------------------------------------------- |
| `paper`     | `#F8F5EA`            | App background (low glare outdoors)                                                 |
| `surface`   | `#FFFDF7`            | Cards, tab bar                                                                      |
| `ink`       | `#152649`            | Primary text, primary buttons, active states (navy)                                 |
| `ink-soft`  | `#3E4A63`            | Secondary text                                                                      |
| `ink-muted` | `#5B6478`            | Labels, captions (passes 4.5:1 on `paper`)                                          |
| `club`      | `#1B3C2B`            | Forest green: winner markers, positive stamps, "Pareja A"                           |
| `court`     | `#426585`            | Court blue: "Pareja B", secondary accents                                           |
| `sand`      | `#D3AE6C`            | Ochre: active tab indicator, small accents. **Never as text on light backgrounds.** |
| `sand-soft` | `#EFE3C8`            | Pills / chips (clauses, "P" streaks, "Presidente" badge)                            |
| `club-soft` | `#DDE6DF`            | Positive award tint                                                                 |
| `track`     | `#E7E1D2`            | Progress-bar track                                                                  |
| `rule`      | `rgba(21,38,73,.14)` | Card borders; `.08` for row dividers; `.2` dashed separators                        |
| `disabled`  | `#8A93A6`            | Disabled primary button                                                             |

Contrast: body text uses `ink`/`ink-soft`; anything smaller than 14 px uses `ink-muted` or darker.

## Typography

| Role                     | Font                                            | Size / weight             |
| ------------------------ | ----------------------------------------------- | ------------------------- |
| Display (h1)             | Libre Caslon Text                               | 28–34 px, 700             |
| Section (h2)             | Libre Caslon Text                               | 20 px, 700                |
| Decree / italic asides   | Libre Caslon Text italic                        | 13–17 px                  |
| Body / UI                | Inter                                           | 15–17 px, 400–600         |
| Eyebrow labels           | Inter, uppercase, letter-spacing .14–.18em      | 11 px, 600                |
| Numbers (scores, tables) | Inter with `font-variant-numeric: tabular-nums` | 15–22 px, 700 for winners |

Fonts are self-hosted in the app (not the Google Fonts CDN) so the PWA works offline and makes no third-party requests.

## Layout and touch

- Mobile first: design at 390 px wide; content max-width ~480 px centred on larger screens.
- Page padding 20 px; card padding 14–16 px; gaps 8 / 10 / 12 / 16 / 20 px.
- Radii: 14 px buttons, 16 px cards, 10–12 px inner tiles, 6 px pills, 20+ px chips.
- Touch targets ≥ 44 px (primary buttons 56 px).
- Bottom tab bar: Inicio, Sorteo, Actas, Clasificación. Active tab: `ink`, bold, `sand` 18×3 px indicator. Bottom padding respects the safe area.
- Screens without the tab bar (Levantar acta) have an in-app back button (installed iOS PWA has no browser back).

## Components

| Component                | Notes                                                                                                 |
| ------------------------ | ----------------------------------------------------------------------------------------------------- |
| `TabBar`                 | 4 items, icon + label, current page marked (`aria-current`)                                           |
| `Button`                 | Variants: primary (navy fill), secondary (navy outline), dashed (add). Full width on mobile           |
| `Card`                   | `surface` + `rule` border, 16 px radius                                                               |
| `Eyebrow`                | Small uppercase label                                                                                 |
| `ScoreRow` / `MatchCard` | Team names + per-set games; winner row bold with a `club` dot; set winner digits bold                 |
| `Stepper`                | − value + for games (44 px buttons)                                                                   |
| `Chip`                   | Filter chips, pressed state = navy fill                                                               |
| `Pill`                   | Small tinted label (clauses, badges, streaks)                                                         |
| `StandingsTable`         | Real `<table>`, tabular numbers                                                                       |
| `DuoBar`                 | Pair name + win-rate bar + W–L                                                                        |
| `AwardCard`              | Tinted title pill, serif name, one-line reason                                                        |
| `DecreeCard`             | Double-ruled "official document" card for El Sorteo, signed + `Seal`                                  |
| `Seal`                   | `seal-transparent.webp`, slightly rotated (−8° to −10°)                                               |
| `Loading`                | Sand ball bouncing on a court line + italic message; fades in after 200 ms; still with reduced motion |
| `Emblem`                 | `logo-transparent.webp` sized by emblem diameter                                                      |

## Voice (copy)

All UI copy is Spanish and lives in one copy file (see `engineering.md`). Deadpan club officialdom, dry banter underneath. Anchors from the mockups:

- CTAs: «Entrar con Google», «Sortear parejas y saque», «Levantar acta», «Volver a sortear», «Ver actas».
- Labels: «Pareja A / B», «Saca primero», «Elige lado», «Cláusula especial», «Firmado: la Junta».
- Empty state: «Aún no hay actas. Nadie ha subido los dos hoy.»
- Rotating footer wink: «Y se cae el de enmedio.» (secondary, never competes with scores).
- Avoid: exclamation marks, emoji, SaaS cheerfulness.
