# A Sea We Treasure — v1.0 foundation

This is the first integrated application shell, following the five isolated technical labs. It provides Seaglass Harbor, its illustrated map and four destination screens with accessible hash navigation. The actual collecting/crafting systems will be integrated at v2–v5; the links to individual laboratories are explicitly separate and retain their original test data behavior. There is no production inventory, currency, timer or reward state at v1.

## Run locally
From the repo root, use Node.js (no third-party runtime dependencies):
```sh
node game/build-pages.mjs /tmp/sea-review
python -m http.server 8000 --directory /tmp/sea-review
# Open http://localhost:8000/
node --test game/*.test.mjs prototypes/prl-p*/**.test.mjs
```
The source root also serves the harbor directly but use the assembly to follow prototype links. The Pages review branch contains the exact source runtime and the five standalone labs. All paths are relative to support GitHub Pages project subpaths.

## Modules
- `world.mjs`: location/guide copy, route validation, preference handling; edit text here.
- `icons.mjs`, `art/`: original local SVG illustrations and icons (no external assets).
- `app.mjs`: world navigation, accessible active state, focus, guide, bell reaction and preference UI.
- `style.css`: mobile-first layout, five-location bottom navigation, responsive map and cards, safe-area adjustments, reduced motion.
- `build-pages.mjs`: deterministic review assembly; retained standalone labs.

## Scope and acceptance (2026-12-04)
- 45 automated tests passed: 37 earlier prototype regressions plus 8 foundation tests (route/deep-link/fallback, map/art, settings, blocked storage, guide, ambient tap, DOM wiring, build and subpath links).
- Original harbor and four destination SVGs independently rasterized and visually inspected.
- Isolated browser-local preferences key only; honors OS reduced motion, and storage denial leaves session controls functional. Does not read/write the P04 IndexedDB or other prototype data.
- All five lab builds reproduced byte-for-byte against the review branch's originals. P02's previously published relative link adjustment retained.
- Native browser viewport/focus/touch rendering remains unverified because local Chromium is missing. Owner real-device review pending. Do not describe placeholders as integrated gameplay.
- Review on phone: tap all four map pins and bottom-nav destinations, travel back/forward, try the bell, dismiss/re-enable guide, toggle reduced motion, follow preview links and return to harbor.
- Next v2: integrate the Shallow Lagoon as a playable production-path underwater scene with calm tap feedback and renewable shell collection. v3 integrates opening/generation; v4 inventory/persistence; v5 the atelier.
