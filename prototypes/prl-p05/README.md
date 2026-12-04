# PRL-P05 — Jewelry Atelier and Export (v0.7.5)

Isolated final Phase 0.7 laboratory, based on the approved mobile-oriented P02 editor. Reuses the unchanged P01 pearl renderer and P02 jewelry geometry/rendering engine. Synthetic specimens only; P04's persistent collection remains in its separate lab and is not altered by this editor.

## Review
- Use Pearls, Base and Arrange: tap select, add/replace/remove, move, rotate, choose type and metal, add/remove pendant, change path length/gap or arrangement, undo/redo/reset. An infeasible edit never silently drops or resizes pearls.
- Open Export, choose transparent/warm ivory/white, fitted/square, 1024/1600/2048 px, then Prepare PNG or SVG. Prepared images have explicit pixel dimensions, no selection marker or editor UI, and use the same render as the preview. The preview remains visible while tools scroll on portrait phones.
- Download image or Open image; the latter allows browser-native image saving if downloads are problematic. Share image appears only if file sharing is supported. An image is prepared before these separate user-gesture actions, rather than assuming automatic downloads succeed after asynchronous PNG encoding.
- Download design / Show design text creates a versioned editable JSON snapshot, separate from an image or the P04 inventory. Load a file/pasted JSON to edit again; invalid or infeasible files reject without mutation and a valid load is undoable.
- Changing the composition or export options invalidates the prepared image. Pending asynchronous results cannot replace a newer design's image.

## Tests
```sh
node prototypes/prl-p05/build-preview.mjs
node --test prototypes/prl-p*/**.test.mjs
# Optional independent rasterizer, requires Sharp installed or the runtime path:
node prototypes/prl-p05/raster-check.mjs
```
- 37 automated tests passed: 31 prior regressions + 6 P05 tests.
- 72 combinations of bracelet/necklace, pendant, 3 backgrounds, 2 frames and 3 resolutions validated; same source composition without selection, safe JSON round trip/rejection, simulated PNG canvas adapter success/failure/cleanup and DOM event flows (including stale export rejection and undo/redo).
- Four SVGs independently rasterized to actual PNG using Sharp/librsvg and visually inspected. Exact PNG dimensions, nonempty jewelry and all four corner RGBA values checked. This is independent rasterization, not native browser Canvas.
- Standalone HTML script syntax, unique static IDs and valid tab-panel references checked.
- Real-browser Canvas, viewport rendering and actual phone download/save/share are not verified (local Chromium binary missing). Test those explicitly before production release; the DOM harness is not a native browser.

No production deployment, inventory allocation integration, gallery, automatic saved designs, fantasy pearls or new jewelry types. The separate Pages review branch preserves earlier labs. Final Phase 0.7 review is required before advancing to v1 application foundation.
