# PRL-P02 — Jewelry Geometry Laboratory
Isolated review prototype using the unchanged PRL-P01 renderer and synthetic specimens. It does not access or persist collections; no real inventory, diving, shell generation, exports or fantasy effects.

## Review
Open the GitHub Pages test build (gh-pages branch) once enabled, or download preview.html with the P01 review file available at its relative link. Serve this directory from the repository root for modular development. Regenerate the self-contained file with `node prototypes/prl-p02/build-preview.mjs`.

- Closed bracelet and open curved necklace paths in millimeters (necklace length is the **visible front path**, not a full wearable circumference).
- Mixed-size and shape placement, adjustable length and minimum gap, spread or centered cluster.
- Gold/silver/rose finishes, fixed pearl pendant and bracelet clasp.
- Tap-selected components, add/replace/remove/reorder, rotation, undo/redo and reset. Infeasible changes leave prior design intact; the UI states how to resolve them.
- Geometry uses sampled arc length and conservative shape-control hull radii; accepted placements are pairwise validated including closed seam and pendant. This is an intentionally conservative collision bound, not exact physical manufacturing or a complete packing solver. A rejected design may still fit with a more advanced geometry algorithm. No automatic size change or specimen deletion.

## Validation — 2026-12-04
- 6 P02 automated tests passed; 5 P01 regression tests passed.
- 840 layout scenarios: 659 accepted, 181 safely rejected. All accepted strand placements have no pairwise conservative-bound collisions and preserve order and count.
- Verified calibrated path lengths, closure and necklace midpoint, pendant anchor/clearance, invalid data, duplicate IDs, deterministic SVG and scoped IDs.
- Four representative bracelet/necklace renderings rasterized and inspected (spread, cluster, pendant). A zero-width gradient connector issue identified visually was fixed using solid metal coloring.
- Standalone script parsed successfully.
- Desktop browser and mobile interactions remain unverified because local browser executable is not present; real-device review pending. No claim of mobile acceptance. Gesture/keyboard checks pending; selection strip provides button alternative to SVG targeting.
- Full editor, advanced attachment types, inventory/persistence and save/export remain later milestones.
