# Component study: kree8, Revmp, Lander

Checked 15 December 2026 at 1440px. Sites: [kree8.studio](https://www.kree8.studio/), [revmp.studio](https://www.revmp.studio/), [lander.studio](https://lander.studio/).

`landersstudio.com` redirects to a woodworking shop in Austin, so Lander Studio was used instead.

**M** = measured from the site's CSS or computed styles. **S** = seen on screen only. Lander is built in Framer, which keeps motion in JavaScript, so its timings were not measurable from CSS.

| Component | kree8 | Revmp | Lander | What this site does |
|---|---|---|---|---|
| Page | `#e8e8e8`, panel `#efefef` (M) | `#111112` (M) | `#f5f5f5` (M) | `#e7e9f0`, tinted to the brand |
| Primary button | 58px pill, `#304f67` (M) | 44px pill, `#f4f4f4`; 54px with 28px radius in pricing (M) | 55 to 63px, radius 12px, `#111` (M) | 56px, radius 14px, accent |
| Secondary button | White raised pill with inner glow (M) | `#171717` pill (M) | White, 50px, `0 1px 1px` + `0 5px 18px` shadow (M) | White, three tinted shadows |
| Hover | Lifts 2px, darkens (M) | Fill wipes down over about 0.5s; icons nudge 2px (M) | Dark button turns lighter grey (S) | Lift 2px; wipe is one variant |
| Press | Shrinks to 0.95 (M) | Shrinks to 0.94 to 0.99, less for bigger items (M) | Not measured | Shrinks to 0.94 to 0.985, in 90ms |
| Navigation | 280px side list, raised active row (M) | Floating dock at the bottom with an "Ask" button (S) | Segmented bar, white active tab, radius 12px (M) | Segmented bar with a pill that slides |
| Headline | 56px sans, -0.04em, two-tone (M) | 18px, very quiet (M) | 74px Instrument Serif, -0.02em, live device thumbnails inside (M) | 92px sans, two-tone, one working key |
| Work cards | Folder fans out to +8.8 and -8.8 degrees (M) | Full-width, large radius, blur at screen edges (S) | Moving strip of project boards (S) | Live interfaces instead of pictures |
| Pricing card | Not checked here | Radius about 28px, one red gradient card as the pick (S) | One card per service, "Starts at" price (S) | Left out: no real prices to show |
| Motion curve | `(.16,1,.3,1)` (M) | `(.22,1,.36,1)` (M) | `(.44,0,.56,1)` (M) | `(.22,1,.36,1)` |

## What they share

1. A press always gives way. It is quicker than the hover.
2. One strong button per area. The other is quiet.
3. Hover moves things by 2px, not 10.
4. The hero holds one thing you remember.
5. Large radii outside, smaller ones inside.

## What was not copied

No images, logos, text, fonts or code from these sites are used. Geist is open source; its licence is in `fonts/LICENSE`.

## Before publishing

- Set `CONTACT_EMAIL` at the top of `app.js`. It is `hello@example.com` now.
- Tally, Fern and Relay are invented concepts with sample data. Replace them with real projects.
- "Four weeks, start to handoff" is a placeholder plan. Change it to what you really offer.
