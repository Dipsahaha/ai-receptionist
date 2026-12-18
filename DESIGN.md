# Design system: Harbor Dental

Calm, premium clinic. Editorial, not SaaS. One green, one warm alert, no gradients, no glass, no emoji icons.

## Color (hex)
| Token | Hex | Use |
|---|---|---|
| paper | #F6F2EA | page background |
| paper-2 | #EDE6D8 | alternate sections, placeholders |
| surface | #FCFAF5 | cards, inputs, chat |
| ink | #16231F | headings, body, dark sections |
| ink-2 | #3F4D47 | body secondary (7.9:1 on paper) |
| muted | #5B6862 | captions, labels (5.2:1 on paper) |
| line | #DAD1BF | hairlines, borders |
| accent | #2F6A52 | primary buttons, links, active (5.9:1 on paper) |
| accent-deep | #214B3A | button hover, dark accents |
| accent-soft | #DCE8DF | tags, assistant bubble tint |
| alert | #A24A1F | errors, urgent, emergency (5.6:1 on paper) |
| alert-soft | #F4DFD0 | alert backgrounds |

Dark panels use ink as background with paper text and accent-soft highlights.

## Type
- Headings: Fraunces (variable, optical size on), weight 400 to 500, tight tracking (-0.02em).
- UI and body: Manrope, weights 400, 500, 600, 700.
- Scale (size / line height): 12/16 label (uppercase, 0.08em), 14/20 small, 16/26 body, 18/28 lead, 24/32 h3, 36/42 h2, 56/58 h1 desktop (40/44 on mobile).
- Numbers in the dashboard use tabular figures.

## Spacing and layout
- 8px grid. Allowed steps: 4, 8, 16, 24, 32, 48, 64, 96, 128.
- Container 1200 max, 24 gutter mobile, 48 desktop. Sections 96 vertical on desktop, 64 on mobile.
- Hero is asymmetric: 7 of 12 columns text, 5 of 12 photo with the live chat card overlapping the photo edge.
- Radius: 4 for inputs and buttons, 12 for cards, 999 only for status dots and chips. Borders are 1px line. Shadows only on floating things (chat panel), soft and low.

## Components
- Button primary: accent bg, paper text, 48 high, 4 radius, 600 weight. Secondary: transparent, 1px ink border. Focus: 2px accent ring with 2px paper offset, always visible.
- Input: surface bg, 1px line border, 48 high, label above in 14/20 600, helper and error text below (alert colour plus icon, never colour alone).
- Chip: 12/16 label, accent-soft bg, accent-deep text.
- Chat bubble: visitor on ink with paper text, receptionist on surface with line border. Source citations as small chips under the answer.
- Status dot: New = alert, Replied = accent, Booked = ink.
- Demo bar: 40 high, ink bg, 14 text, always on top.

## Motion
- 160 to 240ms ease-out for hover and focus. Chat opens with a 200ms rise and fade. Hero conversation types out once.
- All motion sits inside `prefers-reduced-motion: no-preference`. With reduced motion the hero shows the finished answer and nothing animates.
- No parallax, no scroll jacking, no looping animation except the typing dots (static under reduced motion).

## Imagery
Photos are real files in public/images when present. Until then a drawn placeholder with the same aspect ratio, drawn in paper-2, oak (#C9AE86) and sage (#9DB8A5), with a caption.
