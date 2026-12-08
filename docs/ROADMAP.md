# Roadmap and release gates

| Phase | Scope | Status |
|---|---|---|
| 0.1 | Reference research | Drafted |
| 0.2 | Gameplay and creative direction | Drafted |
| 0.3 | Visual identity and characters | Drafted |
| 0.4 | Pearl catalog and generation | Drafted |
| 0.5 | Jewelry engine specification | Drafted |
| 0.6 | Repository + documentation | Baseline established |
| 0.7 | Isolated technical experiments | P01–P05 implemented; real-device checks pending |
| v1 | Application foundation + world navigation | v1.0.3 implemented; owner authorized v2 |
| v2 | Interactive diving environment | v2.0.0 implemented; owner authorized v3 |
| v3 | Shell opening and pearl generation | v3.0.0 implemented; owner authorized v4 |
| v4 | Inventory, discovery catalog, persistence + backups | v4.0.0 implemented; owner authorized v5 |
| v5 | Bracelet/necklace editor foundation, early exports | v5.0.0 implemented; owner authorized v6 |
| v6 | Additional jewelry types and materials | v6.0.0 implemented |
| v6.1 | Procedural clam positioning | Owner authorized; implemented |
| v6.2 | Independent fish movement and behavior | Owner authorized; implemented |
| v6.3 | Interactive marine creatures | Owner authorized; implemented |
| v6.4 | Interactive vegetation and seabed objects | Owner authorized; implemented |
| v6.5 | Underwater lighting, particles and parallax | Owner authorized; implemented |
| v6.6 | Occasional visitors and environmental events | Owner authorized; implemented |
| v6.7 | Additional diving locations | Owner authorized; implemented |
| v6.8 | Optional ambient audio and effects | Owner authorized; implemented |
| v6.9 | Mobile performance and polish | Owner authorized; implemented |
| v7 | Tap-first jewelry presets, gallery and export presentation | Owner authorized; implemented |
| v8 | Relaxed harbor fishing with shared basket | Owner authorized; implemented |
| v9 | Accessibility, mobile/export reliability, polish, stable | Pending |
| v10+ | Optional Space/Void or other fantasy expansions | Deferred |

## Phase 0.7 proposed sequence
1. P01: shared procedural pearl renderer (shapes, color, overtone, luster, reproducibility).
2. P02: jewelry geometry and size-aware spacing (bracelet first, necklace curve second; collisions/seam; attachments).
3. P03: touch and scene feedback / shell reveal state machine.
4. P04: seed-based discovery, matched clusters, persistence and ownership transaction spike, backup validation.
5. P05: early SVG/PNG pipeline and mobile layout; undo/redo and constrained placement.
Each prototype lives on an isolated development branch or clearly isolated prototype directory, with tests and limitations. Use synthetic specimens; no production saves or deployment. Failing assumptions trigger spec revision before v1. Prototype review before integrating.

## Living Lagoon sequence
The owner requested more varied clam locations and a more lively, interactive underwater environment after v6.0; v6.1, v6.2 and v6.3 are authorized independently of subsequent proposed phases. Defer v7 until the underwater phase has been reviewed. No oxygen meter, countdown, damage, rapid tapping, forced progression, pearl loss or penalties for inactivity. Preserve all saves, Goma guidance and accessibility. Future regions and audio are proposals only; Space/Void remain final separate add-ons.

## Release discipline
Scope a version; implement incrementally; run acceptance tests; inspect mobile and desktop; commit with clear messages; independently read GitHub commit/files. Keep known limitations and deferred items in changelog. User review/approval before moving significant versions. Publish only a tested and explicitly scoped stable build; use relative paths and preserve schema migration compatibility. A green build does not imply real-device testing.

