# PRL-P01 — Procedural Pearl Renderer

Isolated prototype; no production gameplay, generation balance, inventory, persistence, audio, or deployment.

## Review
Download **preview.html** (the self-contained review build) from this branch and open it in a browser. It does not need a server or dependencies. For development, serve the directory from the repository root (e.g. `python -m http.server 8000`) and navigate to `/prototypes/prl-p01/`. The standalone file is generated from source by `node prototypes/prl-p01/build-preview.mjs`.

- 16 body colors, seven overtones (including none), eight shapes, five surfaces, 2–18 mm adjustable specimen size, continuous luster, deterministic texture seed.
- Selected materials and shape gallery, natural variation, surprise/reset controls. This laboratory intentionally permits arbitrary combinations; environment/family compatibility and discovery probabilities belong to P04.
- Renderer is dependency-free, self-contained SVG using scoped IDs and input validation; all views use the same specimen parameters.
- `geometry()` exposes provisional dimensional estimates, not collision-accurate measurements. P02 must measure actual visible geometry and verify packing. Size in the laboratory is an illustrative preview scale, not physical onscreen millimeters.
- Rainbow is a static color effect; true optical behavior, calibrated materials, and fantasy effects are not implemented.

## Testing on 2026-12-04
| Test | Result |
|---|---|
| Node unit tests (5 cases; 4,480 combinations) | Pass |
| Every combination parsed as XML | Pass (4,480/4,480) |
| Representative SVG raster rendering | Pass (24 samples: 16 colors + eight shapes; inspected visually) |
| Same specimen/seed and scoped IDs | Pass (deterministic SVG strings) |
| Invalid input and bounds | Pass |
| Standalone preview script syntax | Pass |
| Real browser interaction/viewport tests | Blocked: local Chromium launcher exists but browser executable is absent |
| Real phone review and image saving | Pending; PNG/SVG saving is P05 |

Run `node --test prototypes/prl-p01/renderer.test.mjs`. Actual browser parity, keyboard and touch behavior, display quality on target devices, and cross-context rendering remain unverified. The draft browser harness can be run once Playwright and Chromium are available. Visual acceptance and user review remain open; this prototype is not labeled production ready.
