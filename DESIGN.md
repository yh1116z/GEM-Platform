---
name: GEM Compass
description: A personal route through the Grand Egyptian Museum, in GEM brand on white with Apple HIG geometry.
colors:
  gem-orange: "#e86e01"
  orange-deep: "#ba5208"
  orange-pressed: "#9c4406"
  orange-tint: "#fdf1e7"
  orange-on-tint: "#9c4406"
  white: "#ffffff"
  ink: "#1c1712"
  ink-2: "#6b6157"
  ink-3: "#8c8277"
  line: "#e7e1d9"
  fill: "#f6f3ef"
  error: "#b3261e"
  error-tint: "#fcedec"
typography:
  large-title:
    fontFamily: "Greta Sans AL, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "2.125rem"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Greta Sans AL, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.16
    letterSpacing: "-0.015em"
  title-3:
    fontFamily: "Greta Sans AL, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
  headline:
    fontFamily: "Greta Sans AL, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 500
    lineHeight: 1.3
  body:
    fontFamily: "Greta Sans AL, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.45
  callout:
    fontFamily: "Greta Sans AL, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.35
  subhead:
    fontFamily: "Greta Sans AL, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.4
  footnote:
    fontFamily: "Greta Sans AL, -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.35
rounded:
  s: "10px"
  segmented: "12px"
  m: "14px"
  l: "20px"
  capsule: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  gutter: "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
components:
  button-primary:
    backgroundColor: "{colors.orange-deep}"
    textColor: "{colors.white}"
    typography: "{typography.headline}"
    rounded: "{rounded.capsule}"
    padding: "0 24px"
    height: "54px"
    width: "100%"
  button-primary-hover:
    backgroundColor: "#a84a07"
  button-primary-active:
    backgroundColor: "{colors.orange-pressed}"
  button-primary-disabled:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink-3}"
  text-button:
    textColor: "{colors.orange-deep}"
    typography: "{typography.callout}"
    rounded: "{rounded.s}"
    padding: "0 6px"
    height: "44px"
  icon-button:
    textColor: "{colors.ink}"
    rounded: "{rounded.capsule}"
    size: "44px"
  icon-button-hover:
    backgroundColor: "{colors.fill}"
  list-group:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.m}"
  row:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "10px 14px"
    height: "64px"
  row-hover:
    backgroundColor: "{colors.fill}"
  row-badge:
    backgroundColor: "{colors.orange-tint}"
    textColor: "{colors.orange-deep}"
    rounded: "{rounded.capsule}"
    size: "44px"
  choice-selected:
    backgroundColor: "{colors.orange-tint}"
  tile:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    rounded: "{rounded.m}"
    padding: "16px"
    height: "108px"
  tile-selected:
    backgroundColor: "{colors.orange-tint}"
  segmented:
    backgroundColor: "{colors.fill}"
    rounded: "{rounded.segmented}"
    padding: "3px"
  segment:
    textColor: "{colors.ink-2}"
    typography: "{typography.callout}"
    rounded: "{rounded.s}"
    height: "44px"
  segment-selected:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
  switch:
    backgroundColor: "#dcd5cc"
    rounded: "{rounded.capsule}"
    width: "51px"
    height: "31px"
  switch-on:
    backgroundColor: "{colors.orange-deep}"
  nav-bar:
    backgroundColor: "{colors.white}"
    height: "60px"
  action-bar:
    backgroundColor: "{colors.white}"
    padding: "12px 0 16px"
  stop-marker:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.capsule}"
    size: "32px"
  stop-marker-first:
    backgroundColor: "{colors.orange-deep}"
    textColor: "{colors.white}"
  error-banner:
    backgroundColor: "{colors.error-tint}"
    textColor: "{colors.error}"
    typography: "{typography.subhead}"
    rounded: "{rounded.s}"
    padding: "12px 14px"
---

# Design System: GEM Compass

## Overview

**Creative North Star: "The Orange Thread"**

GEM Compass is a route, not a brochure. Every screen asks one question or shows one answer, and the answer is drawn as a single orange line through numbered stops. The system is the Grand Egyptian Museum's identity (its logo orange, its Greta Sans AL typeface) set on a white ground and organised with the grammar of Apple's own apps: large titles, inset grouped lists, capsule buttons, segmented controls and switches. Nothing is decorative. Photography (the visitors' own pyramids-through-the-window photo and gallery shots) supplies the warmth; the interface supplies order.

Density is phone-native and calm: one 600px column, 20px gutters, 44px minimum targets, rows of 64px, and a sticky white action bar holding the one primary capsule. Warmth lives in the neutrals, which are a brown-leaning ink and stone rather than cool greys, so the white never reads clinical next to the orange logo. Desktop is the same column, centered.

Confirmed rejections, from the GEM brand brief and the user: no theme-park Egyptiana (no hieroglyph borders, papyrus textures or gold foil), no glass, no decorative blobs, no decorative gradients, and no marketing-home furniture such as eyebrows, paragraph cards or survey modals.

**Key Characteristics:**
- White ground everywhere; depth from hairlines and warm fills, not shadows.
- Two oranges with separate jobs: logo orange marks, deep orange acts and speaks.
- One family, Greta Sans AL, on a fixed Apple-like scale (34 / 28 / 20 / 17 / 16 / 15 / 13).
- Apple HIG geometry: capsules, 10/14/20px radii, inset grouped lists, segmented controls, switches.
- One drawn icon family: 24px grid, 1.75px round strokes, `currentColor`.
- The signature is the route thread: numbered 32px rings joined by a 2px orange line.

## Colors

A warm-neutral palette on pure white, with one brand hue split into a marking orange and an acting orange. Contrast figures below are against white unless stated.

### Primary
- **GEM Logo Orange** (#E86E01): the museum's own orange. Used for marks only: the route thread line, stop-marker rings, the done segments of the planner progress track, and the border of a selected tile. At 3.15:1 it passes the 3:1 non-text bar and fails as text, so it never carries text and never sits under white text.
- **Deep Orange** (#BA5208): the acting orange. Fills the primary capsule (white text 4.89:1), colors text buttons and links ("Home", "New route", "Why this route"), the first stop marker, checked switches, choice check marks, and the caret and native accent color.
- **Pressed Orange** (#9C4406): the primary capsule's active state (white text 6.48:1); the same value is the token for orange text placed on the orange tint (5.83:1 on #FDF1E7).
- **Orange Tint** (#FDF1E7): the selected-state wash behind chosen tiles and list choices, the saved-route badge, text selection, and the text-button hover.

### Neutral
- **White** (#FFFFFF): every surface: page, rows, nav bar, action bar, the checked segment thumb.
- **Warm Ink** (#1C1712): primary text and active icons (17.8:1).
- **Warm Grey** (#6B6157): secondary text: ledes, hints, row details, stop times and reasons, progress label, footnotes (6.05:1; 5.47:1 on the fill).
- **Stone** (#8C8277): non-text only: chevrons, disabled icons, unchecked tile rings, substop dots, the switch-off ring (3.77:1). Never body text.
- **Hairline** (#E7E1D9): list borders and row dividers, tile borders, the action-bar top rule, the progress track, and the "why this route" rules. Decorative at 1.3:1; every hairline-bounded control also has a label or icon carrying its meaning.
- **Warm Fill** (#F6F3EF): grouped fills: segmented-control trough, row and icon-button hover, image placeholders, the disabled capsule.

### Status
- **Error Red** (#B3261E) on **Error Tint** (#FCEDEC): the one inline error banner above the action bar (5.75:1 on the tint).

Under `prefers-contrast: more` the neutrals darken: Warm Grey becomes #4A423A, Stone becomes #6B6157, Hairline becomes #B9B0A5.

### Named Rules
**The Two Oranges Rule.** Logo orange (#E86E01) marks; deep orange (#BA5208) acts and speaks. Any orange text, or any orange fill holding white text, is deep orange. Logo orange is for lines, rings and borders only.

**The White Ground Rule.** Every surface is #FFFFFF. Separation comes from Hairline borders and Warm Fill states, never from tinted panels or a grey page behind white cards.

**The Earned Orange Rule.** Orange appears only for the primary action, selection, the route thread and status. A screen at rest is ink, grey and photography with one orange capsule.

## Typography

**Display Font:** Greta Sans AL (with -apple-system, BlinkMacSystemFont, Segoe UI, system-ui fallback)
**Body Font:** Greta Sans AL (same stack)

**Character:** The museum's own humanist sans carries everything, from 34px titles to 13px footnotes. Three weights only (Regular 400, Medium 500, Bold 700) loaded from local WOFF files with `font-display: swap`; `font-synthesis: none` forbids faux weights.

### Hierarchy
- **Large Title** (700, 34px / 2.125rem, 1.12, -0.02em, balanced wrap): one per screen at the top: "Plan your visit", the route's name.
- **Title** (700, 28px / 1.75rem, 1.16, -0.015em, balanced wrap): planner questions ("How much time do you have?") and the building state.
- **Title 3** (700, 20px / 1.25rem, 1.25): group headings above lists ("Or start from a ready route", "Don't miss") and the gallery name heading the route thread.
- **Headline** (500, 17px / 1.0625rem, 1.3): row titles, tile labels, stop names, setting labels. The primary capsule uses this size at 700.
- **Body** (400, 17px / 1.0625rem, 1.45): the root text style; ledes and question hints in Warm Grey.
- **Callout** (500, 16px / 1rem, 1.35): text buttons, segment labels, route facts (at 15px), the "why" disclosure.
- **Subhead** (400, 15px / 0.9375rem, 1.4): row details, stop reasons, substops, the error message (at 500).
- **Footnote** (500, 13px / 0.8125rem, 1.35): the hint under the primary capsule, progress label, shelf place, the estimates footnote, photo credits (at 400).

### Named Rules
**The Fixed Scale Rule.** Sizes come from the eight type tokens; there is no fluid or viewport-scaled type. Sentence case everywhere, no all-caps labels, no tracking on small text.

**The Medium Row Rule.** Anything a visitor taps or reads as an item (rows, tiles, stops) is Medium 500. Bold 700 is for titles, the primary capsule, the checked segment, and the saved-route title only.

## Layout

A single centered column: `max-width: 600px` plus a 20px gutter on each side (the gutter grows to the safe-area inset when larger); the body has a 320px minimum. Each screen is a full-height flex column (`100dvh`) with a sticky white nav bar (60px min, safe-area aware) on top and, in the planner, a sticky white action bar with a hairline top rule at the bottom.

Spacing runs on a 4pt grid. Observed rhythm: 4px inside tracks and substops, 8px between a title and its lede, 12px between tiles and above lists' headings, 14px row padding and icon gaps, 16px tile padding and stop gap, 24px between title block and controls, 28px between stops, 40px between home groups. Targets are 44px minimum; rows 64px; the primary capsule 54px.

Home order (first viewport at 375x812): logo top-left (64px tall), large title, one-line lede, the saved route group when one exists, the 4:3 hero photo at full column width, the full-width primary capsule with a one-line hint, then grouped ready routes and a horizontal "Don't miss" shelf (160px minimum 4:5 cards, scroll-snapped, bleeding to the screen edge on phones).

At 720px and wider: the logo grows to 72px, the hero photo becomes 2:1, interest tiles go from two columns to three, and the shelf stops bleeding past the column. Right-to-left journeys mirror through logical properties (`inset-inline-*`, `padding-inline-*`), flipped chevrons and a mirrored switch knob.

## Elevation & Depth

The system is flat. Depth is conveyed by 1px Hairline borders, Warm Fill states and the sticky bars' white backgrounds over scrolling content. Shadows exist only where Apple's native controls have them, as a physical cue that the thumb sits on top of a track.

### Shadow Vocabulary
- **Segment thumb** (`box-shadow: 0 1px 3px rgb(28 23 18 / 12%), 0 0 0 0.5px rgb(28 23 18 / 6%)`): the checked segment of a segmented control.
- **Switch knob** (`box-shadow: 0 2px 4px rgb(28 23 18 / 20%)`): the white knob of a switch.

### Named Rules
**The Hairline Not Shadow Rule.** Containers (lists, tiles, setting cards, bars) are bordered with a 1px or 1.5px Hairline and never lifted with shadows. Shadows belong to native control thumbs only, tinted with Warm Ink, never black.

## Shapes

Soft, Apple-style rounded geometry. Four radii: 10px for small things (row thumbnails, text-button hover, the error banner, segments), 14px for containers (grouped lists, tiles, setting cards, shelf images), 20px for the hero photo, and full capsules for the primary button, switches, badges, icon buttons and stop markers. The segmented trough sits at 12px around 10px segments, a 3px inset. Borders are 1px for list structure and 1.5px for interactive outlines (tiles, tile checks); stop rings are 2px. Images are always clipped to a radius and backed by Warm Fill while loading.

Icons are drawn, not glyphs: one family on a 24px grid, 1.75px stroke, round caps and joins, `fill: none`, `stroke: currentColor`, used at 14 to 28px, always `aria-hidden`.

## Components

### Buttons
Confident and singular: one filled capsule per screen.
- **Shape:** full capsule (999px), 54px minimum height, 24px horizontal padding, 8px gap to a trailing arrow icon.
- **Primary:** Deep Orange fill, white Headline-size text at Bold 700, usually full column width.
- **Hover / Active:** hover darkens to #A84A07; active uses Pressed Orange and scales to 0.985. Transitions 160ms on the system ease-out.
- **Disabled:** Warm Fill with Stone text, no transform ("Continue" before an interest is chosen).
- **Text button:** Deep Orange Callout text with an optional 2px-gap icon, 44px target, Orange Tint wash on hover. Used in the route nav bar ("Home", "New route").
- **Icon button:** 44px circle, Warm Ink icon, Warm Fill on hover; close or back in the planner nav bar.

### Inset Grouped Lists
iOS Settings grammar on white.
- **Container:** 1px Hairline border, 14px radius, clipped; rows divided by 1px Hairlines.
- **Row:** white, 64px minimum, 10px by 14px padding, 14px gap. Leading element is a 52px thumbnail (10px radius), a 44px Orange Tint badge with a Deep Orange icon, or a 22px Warm Grey icon. Headline title over a Subhead Warm Grey detail; trailing Stone chevron (mirrored in RTL).
- **States:** Warm Fill on hover, #EFEAE3 on press.
- **Choice rows** (planner radio and checkbox lists): a hidden native input fills the row; the checked row turns Orange Tint, its icon and trailing check turn Deep Orange. Focus draws the 3px Deep Orange ring around the whole row.

### Interest Tiles
- **Shape:** 14px radius, 1.5px Hairline border, 16px padding, 108px minimum, 2 columns (3 at 720px+), 12px gap.
- **Content:** a 28px Warm Grey icon top-left, a Headline label bottom-left, a 24px Stone check ring top-right.
- **Selected** (`aria-pressed`): border becomes Logo Orange, fill Orange Tint, icon Deep Orange, and the check ring fills Deep Orange with a white check. Hover darkens the border to #D6CEC4.

### Segmented Control and Switch
- **Segmented:** Warm Fill trough, 12px radius, 3px padding, 2px gaps; 44px segments in Warm Grey Callout. The checked segment is a white 10px-radius thumb with Warm Ink Bold text and the segment-thumb shadow.
- **Switch:** native checkbox restyled to 51 by 31px. Off: #DCD5CC track with a 1.5px inset Stone ring. On: Deep Orange track. White 27px knob slides 20px over 200ms. Lives in a setting card (1px Hairline, 14px radius, 72px minimum) beside an icon, title and detail.

### Navigation
- **Planner nav bar:** sticky, white, three-column grid: icon button, centered progress (Footnote "Step 2 of 4" over four 28 by 4px track segments, done segments in Logo Orange), and a 44px spacer.
- **Route nav bar:** the same sticky white bar with a text button at each end.
- **Action bar:** sticky bottom, white, 1px Hairline top rule, safe-area padding; holds the inline error banner and the one primary capsule.

### Route Thread (signature)
The route drawn as one orange line.
- **Stop:** a 32px marker column and a content column, 16px gap, 28px between stops.
- **Marker:** a 32px white circle with a 2px Logo Orange ring and the stop number in Medium 15px. The first stop is filled Deep Orange with a white number.
- **Thread:** a 2px Logo Orange line from each marker down to the next, drawn top to bottom over 520ms with a 90ms stagger per stop.
- **Body:** Headline stop name with its minutes in Warm Grey 15px Callout at the end of the line; an optional Subhead Warm Grey reason; nested substops as indented rows with a 6px Stone dot.
- **Building state:** the same thread in Hairline with shimmering 14px skeleton lines; only the first ring stays Logo Orange.
- **Context:** route facts (time, exhibits, walk, Step-free in Deep Orange) as an icon row above, a "Why this route" disclosure between two Hairlines, and a pin-icon Title 3 gallery heading when the route stays in one place.

### Shelf
Horizontal scroll-snapped cards (min 160px), each a 4:5 photo at 14px radius over a 15px Medium title and a Footnote place. Hover dims the photo to 94% brightness. Each card starts the planner.

### Error Banner
Error Red Subhead (500) on Error Tint, 10px radius, 12px by 14px padding, `role="alert"`, placed directly above the primary capsule it relates to.

### Motion and Focus
One easing, `cubic-bezier(0.16, 1, 0.3, 1)`: 160ms for color and press states, 200ms for switches and the disclosure chevron, 240ms for progress, 520ms for the thread draw. `prefers-reduced-motion` collapses all of it. Focus is a 3px Deep Orange outline at 2px offset on every interactive element; screen titles receive programmatic focus without a ring.

## Do's and Don'ts

### Do:
- **Do** keep every surface #FFFFFF and separate content with 1px Hairline (#E7E1D9) borders and Warm Fill (#F6F3EF) states.
- **Do** use Deep Orange (#BA5208) for any orange text and for every filled action; use Logo Orange (#E86E01) only for lines, rings, borders and the progress track.
- **Do** put orange text on the Orange Tint in Pressed Orange (#9C4406, 5.83:1), not Deep Orange.
- **Do** give each screen one large title and one full-width 54px Deep Orange capsule as its next step.
- **Do** build choices as Apple controls: inset grouped lists, 2-up tiles, segmented controls and switches, each with a 44px minimum target.
- **Do** draw routes as the numbered thread: 32px rings, a 2px Logo Orange line, the first stop filled.
- **Do** use only Greta Sans AL at 400, 500 and 700 from the eight type tokens, in sentence case.
- **Do** draw new icons in the existing family: 24px grid, 1.75px round strokes, `currentColor`.
- **Do** use logical properties so Arabic journeys mirror cleanly, and honor reduced motion and increased contrast.

### Don't:
- **Don't** put text in Logo Orange or white text on Logo Orange; it is 3.15:1.
- **Don't** use Stone (#8C8277) for text; it is for chevrons, rings and dots.
- **Don't** add shadows to lists, tiles, cards or bars; only control thumbs and switch knobs carry shadow.
- **Don't** use theme-park Egyptiana: hieroglyph borders, papyrus textures, gold foil or faux-ancient type.
- **Don't** use glass, decorative blobs or decorative gradients; the only gradient in the system is the skeleton shimmer.
- **Don't** add eyebrows, kickers, all-caps labels, paragraph cards or survey modals.
- **Don't** introduce a second typeface, faux bold, or fluid display sizes.
- **Don't** show a second filled capsule on the same screen; secondary actions are text buttons or rows.
