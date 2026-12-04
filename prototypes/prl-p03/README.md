# PRL-P03 — Shallow Lagoon (v0.7.3)

Isolated mobile-first exploration and shell-opening laboratory. P02's mobile iteration was approved by the owner before this prototype.

## Try it
Open `preview.html` directly or the GitHub Pages review build. Tap visible oysters, uncover sand/seaweed, and interact with fish, bubbles and a starfish. Open shells in the workshop: loosen, reveal, collect. Each dive contains six oysters, including two cluster shells, and nine sample pearls. Explore again to refill the lagoon without losing the basket or tray. No timers, penalties, rapid taps, or external resources.

## Implementation
- `state.mjs`: deterministic session state, collection, shell stages, reward identities and duplicate protection.
- `art.mjs`: original SVG scenery objects and shell art; reuses P01 pearl renderer for rewards.
- `index.html`, `style.css`, `app.mjs`: responsive interface, native button/keyboard interactions, readable status updates, reduced motion.
- `build-preview.mjs`: generates a standalone HTML review file.

Run from the repository root:
```sh
node prototypes/prl-p03/build-preview.mjs
node --test prototypes/prl-p*/**.test.mjs
```

## Verification and acceptance
- 21 automated tests passed (13 P01/P02 regressions, 6 P03 state/art tests, 2 P03 DOM-event tests).
- Tested six oysters and nine pearls per dive across 20 dives; no duplicate identities or lost rewards.
- All four shell stages and original lagoon art rasterized. DOM harness checks tap handlers and navigation, not browser layout.
- Real-browser/phone acceptance remains pending (local Chromium executable missing).
- On phone: check visible oyster/hidden-spot targets, fish/bubble feedback, three-step opening, single/cluster rewards, repeat dives, tray scrolling and keyboard navigation where applicable.

No production save or inventory integration, rarity economy, jewelry transfer, fishing, fantasy pearls, or backend. Those remain separate milestones; this is a session-only test build.
