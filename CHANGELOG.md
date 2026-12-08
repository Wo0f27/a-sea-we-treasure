# Change history

## Phase 0.6 — 2026-12-04
- Initialized documentation baseline for A Sea We Treasure (formerly provisional Pearlhaven).
- Consolidated PRL-001–066, reference research, design and architectural requirements.
- Established prototype sequence, acceptance plan, deferred scope and development rules.
- No production code, assets, deployment or test claims introduced.

## Phase 0.7 — PRL-P01 prototype branch (2026-12-04)
- Added isolated procedural pearl renderer and self-contained review laboratory in `prototypes/prl-p01/`.
- Five Node tests and 4,480 XML parses passed; 24 SVGs rasterized and visually inspected.
- Browser execution blocked by missing Chromium binary; mobile/visual acceptance pending. No production deployment.

## Phase 0.7 — PRL-P02 prototype branch (2026-12-04)
- Added isolated bracelet and necklace geometry laboratory using the unchanged P01 renderer; multiple metals, spacing, reversible editing, clasp and pendant.
- Six P02 tests and five P01 regression tests passed; 840 layout cases (659 valid, 181 safely rejected), four rendered compositions inspected.
- Browser/device acceptance pending. Preview publication uses a separate gh-pages branch, not main.

## v0.7.2.1 — Mobile layout correction (2026-12-04)
- Persistent portrait preview, independently scrolling tools, contextual tabs and contained pearl strip. Mobile safe-area and landscape fallback.
- 13 automated tests passed (11 geometry/renderer regressions and 2 DOM event harness tests). Real-browser/device acceptance pending.

## v0.7.3 — PRL-P03 Shallow Lagoon (2026-12-04)
- Owner approved the P02 mobile iteration before advancement.
- Added isolated tap-to-explore lagoon, shell basket, three-stage opening, single/cluster rewards and a session tray using the existing pearl renderer.
- 21 automated tests passed; original lagoon and four shell-stage SVGs rasterized and inspected. Browser/device review pending; no persistence or jewelry integration yet.

## v0.7.4 — PRL-P04 Pearl Collection (2026-12-04)
- Owner authorized advancement from P03 to the isolated P04 prototype.
- Seeded standard/cluster/treasure shells, matched starter batch, discovery catalog, reversible allocation test and versioned IndexedDB snapshots with revision check and validated JSON backup/restore archive.
- 31 automated tests passed (21 regressions, 10 P04); 6,000 generated shells, 15 dive/backup cycles, simulated rollback/conflict and UI event checks. Native IndexedDB and phone review remain pending; no production migration or editor integration.

## v0.7.5 — PRL-P05 Jewelry Atelier and Export (2026-12-04)
- Owner authorized advancement from P04 to the final isolated Phase 0.7 prototype.
- Shared jewelry renderer and geometry, persistent mobile preview, contextual export tab, clean fitted/square SVG and PNG preparation, explicit download/open/share paths, undoable versioned editable-design file import/export.
- 37 automated tests passed (31 prior, 6 P05), 72 export configurations, four independent PNG rasterizations inspected and pixel-checked. Native browser Canvas, phone downloads/sharing and viewport testing pending; no inventory or production integration. Final prototype review before v1.

## v1.0 — Seaglass Harbor foundation (2026-12-04)
- Owner authorized advancement beyond Phase 0.7 to application foundation. All five labs retained on the review site; no claim of native browser/phone approval.
- Added original illustrated harbor and four destination screens, hash/deep-link navigation, mobile bottom nav, optional guide, bell feedback, independently saved local preferences and reduced motion. Separate laboratory preview links; no production reward/inventory state yet.
- 45 automated tests passed (37 regressions and 8 foundation tests), five SVG scenes rasterized and inspected, static relative URL assembly validated. Native browser layout and device acceptance pending. v2 diving integration next.

## v1.0.1 — Pip's contextual tutorials (2026-12-04)
- Adapted the flower project's character-led speech bubble and optional help dialog, with original local waving sea otter Pip, five location-specific tutorials, four steps each, replay, dismissal, focus restoration and reduced-motion support. Dialogue is editable in `game/tutorial.mjs`.
- 49 automated tests passed; mascot rasterized and inspected. Browser and phone modal testing pending. No gameplay integration or changes to previous prototypes.

## v1.0.2 — Goma tutorial guide (2026-12-04)
- Owner requested Goma in place of Pip. All five existing tutorials and controls remain intact. References the published [Goma OK sticker](https://tenor.com/view/peach-goma-peach-and-goma-peach-cat-goma-ok-gif-26865012) on Tenor without copying the GIF. The source page and linked media URL were located; binary playback is not verified.
- Reduced motion and hidden guide state suppress requests; an unavailable GIF leaves dialogue and navigation functional. 50 automated tests passed; real-device rendering pending. No gameplay or prior lab changes.

## v1.0.3 — Guide cache correction (2026-12-04)
- Versioned stylesheet, entry module and all app module imports together; app version shown in the page metadata and footer. Public Pages previously verified serving Goma in v1.0.2 with ten-minute cache lifetime.
- Independently fetched and visually confirmed the actual Goma GIF (15 frames). 51 automated tests passed, including release version consistency. No gameplay or lab changes.

## v2.0.0 — Integrated Shallow Lagoon (2026-12-06)
- Owner authorized v2 after the Goma correction. Main-game Dive now opens a responsive interactive underwater scene with six renewable shells, hidden targets, sea-life reactions, session basket across routes and a workshop basket summary. No timer or rapid tapping; Goma’s tutorials match the integrated feature.
- 58 automated tests passed (51 regressions + seven new tests); 100 dives yielded 600 unique shells, touch-target geometry checked, lagoon SVG valid, all five labs byte-identical. Public desktop Chrome smoke test passed: collection, discovery, ambient interaction, workshop return, renewal, Goma GIF/tutorial and refresh reset. All eight changed public assets matched source bytes. Real-device phone acceptance pending. Session-only shells; generation and persistence remain scheduled for v3/v4. Main remains unchanged.

## v3.0.0 — Shell Workshop (2026-12-06)
- Owner authorized v3. Integrated three gentle taps (loosen, reveal, collect), seeded outcomes fixed at oyster collection, standard/cluster/treasure shells, starter matched trio, five rarities and shared P01 pearl renderer. Session treasure tray, bounded pages, rarity/name/size/overtone details and updated Goma tutorials. Partial openings persist across locations; no duplicate reward. Permanent inventory/backups are v4; jewelry v5.
- 65 automated tests passed (58 prior + seven new); 5,000 generated shell samples, every rarity and shell type, 90 shells/15 dives claimed once, 1–6 pearl composition geometry, stale-stage rejection, empty/renewable basket and route retention. Five SVG fixtures parsed with unique IDs. Five separate labs unchanged byte-for-byte; deployed desktop Chrome smoke test passed (two oysters yielded eight pearls, interrupted opening resumed, Goma guide visible, unopened count correct); physical-phone acceptance pending. All 11 changed public runtime assets matched tested local files. Main unchanged.

## v4.0.0 — Pearl Archive and persistent saves (2026-12-07)
- Owner authorized v4 after the v3 review. Production uses a dedicated IndexedDB database and versioned snapshot schema, distinct from all practice labs. No production save existed in v3; no lab data is imported. Existing preferences are retained when initializing a new game.
- Every state-changing tap, dive, shell opening, claim, favorite and preference change queues a revision-checked atomic transaction. A visible saving/saved/warning indicator distinguishes committed state from unsaved session data. Failed or conflicting writes never overwrite an existing save; export the current in-memory state before reloading. The committed snapshot restores exact seed, round, spots, shell stages, pearls, favorites, discovery catalog and settings. Future schema migrations must preserve v1 generator semantics.
- The integrated Archive offers individual available specimens, grouped discovery varieties (13 base core variants), favorites, rarity/shape/color filters, newest/rarity/size/name sort and bounded 12-item pages. Jewelry allocation and Creative Mode remain v5 scope.
- JSON backup download and copyable text fallback; file selection or pasted text; validation before explicit confirmation; previous save stored transactionally and recoverable via Previous save. Unsupported schemas, inconsistent seeded records, stale revisions and malformed files cannot replace current data. Storage is browser/device-local and can be cleared; backups are recommended.
- 74 automated tests passed (65 regressions + nine new); full five lab suites, production event wiring and simulated transaction rollback/conflict, backup validation, duplicate prevention, reload midway through reveal, favorite/filter/catalog/pagination, restore confirmation/recovery. All five Pages labs byte-identical. Deployed v4 independently verified in desktop Chrome with native IndexedDB: initial empty save, collected oyster and cracked stage survive refresh, first trio claimed once, three pearls and one favorite survive refresh, catalog groups three specimens into one variety, rarity filter empty state, invalid JSON rejected without enabling restore, valid backup text restored only after confirmation, previous save recovered all three pearls and favorite, backup JSON download completed, and Goma tutorial rendered. All 11 changed public runtime assets matched tested bytes. Physical-phone and mobile file-picker/download checks pending. Main unchanged.
- Owner review: collect an oyster, loosen it, wait for Saved, refresh, finish opening, enter Archive, favorite/filter/catalog, wait for Saved and refresh again. Export backup, validate it, confirm restore only if desired, and check Previous save. Next v5: actual bracelet/necklace customization using collected specimens.


## v6.1.0 — Procedural lagoon layouts (2026-12-07)
- Owner authorized procedural positioning as the first Living Lagoon milestone, deferring advanced jewelry to after the underwater sequence.
- Seeded, shuffled and jittered six-spot layout; exact old-layout backup and in-progress save compatibility. Rewards, inventory, jewelry and practice labs unchanged. 87 automated tests passed; narrow-screen geometry tested, physical-phone review pending. Full release notes in game/README.md.


## v6.2.0 — Living fish (2026-12-07)
- Independent swimming paths and speeds, direction changes, tail motion, and tap-triggered dart/bubbles; respects reduced motion and keyboard focus. No reward, save-schema or jewelry changes.
- 89 automated tests passed, including swim envelope geometry and tap isolation. Real-device checks pending; see game/README.md.

## v6.3.0 — Marine companions (2026-12-07)
- Added original jellyfish and crab with distinct gentle tap reactions, reduced-motion feedback and Goma guidance. New visitors are presentation-only; the crab occupies a separate sandy ledge so existing oyster and fish paths remain unchanged.
- 92 automated tests passed, including save-write isolation and geometry checks; all five labs retained. Physical-phone testing pending. See game/README.md.

## v6.4.0 — Interactive seabed
- Added seaweed, coral, pebbles and anemone reactions without altering oyster positions or saves. 94 automated tests passed.

## v6.5.0 — Underwater atmosphere
- Added soft sunlight, floating particles and layered current animation with reduced-motion accommodation. 95 automated tests passed.

## v6.6.0 — Occasional marine encounters
- Added optional rotating turtle, seahorse and school of fish encounters. 97 tests passed.

## v6.7.0 — Additional diving locations
- Added Coral Garden and Moonlit Grotto alongside Shallow Lagoon, with distinct palettes, resident creatures and encounter rotations. Choose a location before starting a new dive.
- Shared basket, pearl generation and progression remain unchanged; legacy dives and backups remain valid. New regional dives persist the selected area in version 2 of the dive state.
- 99 automated tests passed, including regional reactions and legacy/new backup round trips. Static Pages build succeeded. Physical-phone testing pending.

## v6.8.0 — Optional sea sounds
- Original synthesized underwater ambience with regional filtering, gentle bubble, creature, shell, pearl, dive and harbor bell effects. Sound defaults off; Settings enables it after a gesture, with a separate local preference.
- Ambient loop stops outside diving or when hidden; all audio mutes when disabled. No remote audio assets, new gameplay rewards or save schema changes.
- 103 automated tests passed, including four new audio and settings tests. Static Pages build succeeded. Actual listening and physical-phone testing pending.

## v6.9.0 — Mobile polish
- Increased mobile action and preference targets, improved narrow header and dive picker, landscape tutorial scrolling, safe-area navigation and form text sizing.
- Fish use transform motion on supporting browsers with legacy CSS fallback; hidden pages pause decorative animation; mobile removes expensive spot shadows and reduces animated particles. Cached the synthesized ambient noise buffer across dives.
- 104 automated tests passed; static Pages build succeeded. Local Chromium executable missing; physical-phone performance and battery measurements remain pending. No save schema or gameplay changes.

## v7.0.0 — Tap-first Jewelry Atelier (2026-12-08)
- Replaced technical length/gap fields and dropdowns with illustrated jewelry/style cards, metal swatches and two tap-based arrangements.
- Larger preview, simplified pearl selection and move/remove/pendant controls; automatically fit strand length on addition where feasible.
- Saved jewelry thumbnails and three tap-based image backgrounds; Goma instructions updated.
- Preserves save schema, existing jewelry and ownership. Separate charm inventory and creative mode deferred to avoid overly complex customization.


## v8.0.0 — Harbor Fishing (2026-12-08)
- Switch between diving and fishing at the dock. Cast, check bobber, reel in at any pace; each completed catch adds a shell to the shared workshop basket.
- Original surface-water illustration, animated bobber and ripple, reward reveal and Goma guidance; reduced motion respected.
- Fishing uses a distinct deterministic slot namespace and lagoon state version 3; older saves remain valid unchanged, with the new version introduced only on first catch. Diving positions and rewards are preserved.
- No timer, missed catches, penalties or new upgrade systems. Physical-phone testing remains pending.
