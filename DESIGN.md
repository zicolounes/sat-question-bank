---
name: SAT Summit
status: approved 2026-12-25 (Direction 1, "The climb")
colors:
  bg: "#FFFFFF"
  surface: "#F3F7F7"
  surface-deep: "#E6EEEE"    # bar tracks, disabled buttons
  surface-raised: "#FFFFFF"
  ink: "#0E2324"
  ink-faint: "#5B7172"       # placeholders and disabled text
  ink-muted: "#465C5D"
  border: "#D3DFDF"          # dividers only, never the edge of a control
  border-control: "#6F8687"  # inputs, answer choices, outline buttons
  brand-primary: "#095256"
  brand-primary-hover: "#073F42"
  brand-primary-active: "#052E30"
  brand-tint: "#DCEBEB"
  brand-mint: "#BFE3D7"      # from the wordmark, on teal only
  brand-secondary: "#86B0FA" # Lounes blue, fills with ink on top
  brand-accent: "#86C28A"    # Lounes green, fills with ink on top
  data-reading: "#2B5FB8"
  data-math: "#2F7A3A"
  success: { text: "#1F6430", bg: "#E7F4E8" }
  warning: { text: "#7A4B00", bg: "#FFF3D6" }
  danger: { text: "#A92A21", bg: "#FCECEA" }
  info: { text: "#24508F", bg: "#E9F0FE" }
  focus: "#0E2324"           # white on teal
neutrals: ["#FFFFFF", "#F3F7F7", "#E6EEEE", "#D3DFDF", "#B3C4C4", "#8FA3A4", "#6F8687", "#5B7172", "#465C5D", "#0E2324"]
typography:
  display: { family: "Cabinet Grotesk", weight: 800 }
  text: { family: "Satoshi", weights: [400, 500, 700] }
  scale:
    sm: 14px
    base: 16px
    reading: 18px
    md: 20px
    lg: 25px
    xl: 31px
    2xl: "clamp(31px, 24px + 1.9vw, 39px)"
    3xl: "clamp(39px, 26px + 3.4vw, 61px)"
  line-height: { heading: 1.1, body: 1.55, reading: 1.6 }
  tracking: { display: "-0.02em", heading: "-0.01em", body: "0" }
spacing: [4, 8, 12, 16, 24, 32, 48, 64, 96, 128]
radii: { control: 6px, card: 12px, full: 999px }
shadows:
  raised: "0 1px 2px rgb(14 35 36 / .06), 0 2px 6px rgb(14 35 36 / .06)"
  popover: "0 2px 4px rgb(14 35 36 / .08), 0 8px 24px rgb(14 35 36 / .12)"
  dialog: "0 4px 8px rgb(14 35 36 / .10), 0 24px 48px rgb(14 35 36 / .18)"
motion:
  fast: 120ms
  base: 220ms
  climb: 700ms               # once, Home and results only
  ease: "cubic-bezier(.2, .7, .2, 1)"
breakpoints: { sm: 640px, md: 768px, lg: 1024px, xl: 1280px }
layout: { max-width: 1240px, columns: 12, gutter: 24px, reading: 65ch }
---

# SAT Summit design

## The idea

A student opens this app to learn what to work on next. Every screen answers that first and puts
the button beside it. The one memorable element is the climb: the student's own test scores drawn
as ledges, using the flat foot and slope of the Two-L Peak logo.

## Color

About 60% white and pale teal-gray, 30% teal and ink, 10% blue, green and status colors.

- Teal is for actions, links, the current page and one full-width band per page at most.
- The neutral scale leans toward teal. It replaces the blue-tinted grays.
- Lounes blue and green are too light for text or thin bars on white. They stay as fills with ink
  on top. Bars and lines use darker shades: blue for Reading and Writing, green for Math, always
  labeled in words.
- Status always has an icon or a word with it.

| Pair | Ratio | Needs |
|---|---|---|
| ink on bg / surface | 16.35 / 15.15 | 4.5 |
| ink-muted on bg / surface | 7.12 / 6.60 | 4.5 |
| white on brand-primary (also teal links on white) | 8.93 | 4.5 |
| teal link on surface / brand-tint | 8.27 / 7.28 | 4.5 |
| white on hover / active | 11.68 / 14.58 | 4.5 |
| brand-mint on teal | 6.45 | 4.5 |
| ink on Lounes blue / green | 7.48 / 7.86 | 4.5 |
| ink on brand-tint | 13.33 | 4.5 |
| placeholder #5B7172 on bg / surface | 5.19 / 4.80 | 4.5 |
| success / warning / danger / info text on its background | 6.33 / 6.72 / 6.03 / 7.01 | 4.5 |
| border-control on bg / surface | 3.86 / 3.58 | 3 |
| data-reading / data-math on a #E6EEEE track | 5.20 / 4.50 | 3 |
| focus ring: ink on bg, white on teal | 16.35 / 8.93 | 3 |

`border` is 1.36 on white, so it is only for dividers. Lounes blue and green on teal are 4.08 and
4.29: fine for shapes and large text, never for small text.

## Type

Cabinet Grotesk 800 for headings and scores, Satoshi for everything else. They match the heavy sans
in the SAT Summit wordmark and are what the Lounes Learning site uses. They replace DM Serif Display
and Crimson Pro.

Eight sizes replace the 48 in use. Nothing is smaller than 14px. The desktop root-size bump goes, so
spacing lands on whole pixels. Numbers that change or get compared use tabular figures. Large single
scores use normal figures, since nothing lines up under them.

## Space, shape and depth

Only the spacing tokens above. Space inside a group is about half the space between groups. Controls
are 6px, cards 12px, and full rounding is for avatars and progress bars. A card is only for something
distinct or clickable, and never sits inside another card.

## Signature: the climb

- Home and Progress draw real test scores as ledges, oldest to newest. Each ledge is a link to that
  test and shows its score range as text.
- Flat or falling scores are drawn as they are. It never implies a gain that didn't happen.
- Section-only tests don't join the total line, since they have no total.
- With no tests, it is a single ledge with the button to take the first one.
- It never appears during a test.

## Motion

120ms for hover and press, 220ms for menus and dialogs. The climb draws once on load. Nothing else
moves on its own, and with reduced motion the climb is simply there.

## Text buttons

A tertiary button has 8px of side padding for its pressed state. When it stands alone on a text edge,
pull it out by 8px (`-mx-2`) so its words line up with the text.

## Test screen

Follows Bluebook: white, quiet, no brand band, no motion. Header with section and module, a timer
that can be hidden, and one way out. Passage left and question right from 1024px. Reading text is
18px with 1.6 line-height.

## Copy

Plain and short. Sentence case. Buttons name the action and the object. The section is always called
"Reading and Writing". Module 2 is never labeled easier or harder during a test.
