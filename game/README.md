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

## v1.0.1 — Pip's optional tutorials
- Adapts the garden project's character/speech-bubble and optional Help dialog pattern, using an original waving sea otter rendered inline (no external GIF or copied asset).
- Five contextual four-step tutorials; replay from the header Help control even after hiding guide bubbles. Back, Next, Got it and close; native dialog, focus return, reduced-motion settings.
- All tutorial greetings and steps live in `game/tutorial.mjs`. Replace the preview-specific instruction text at each integrated gameplay milestone. It does not claim features are implemented before they are.
- 49 automated tests passed (45 previous regressions + four new guide/model/DOM-event tests). Mascot independently rasterized and inspected. Browser modal, real-device rendering and touch remain unverified; no gameplay or prototype data changes.

## v1.0.2 — Goma guide
- Owner requested Goma instead of Pip, consistent with Peach in the flower garden. Replaced the active original otter illustration with an existing published [Goma OK / You Got This sticker on Tenor](https://tenor.com/view/peach-goma-peach-and-goma-peach-cat-goma-ok-gif-26865012) (uploader toxickolache; source page lists 1.5 sec and 498 × 462).
- References the linked media URL only, no GIF bytes redistributed and no claim of artwork ownership or redistribution license. No-referrer image request; optional decorative animation is suppressed for OS/app reduced motion and hidden when the guide is not displayed. Text and controls remain functional when the CDN fails; generic pearl fallback.
- Dialogue and all five tutorials unchanged except the guide's identity. 50 automated tests passed, including mocked image success/error and reduced-motion request gating. The source page and linked CDN URL were identified; actual GIF binary playback and phone layout are not independently verified.

## v1.0.3 — Fresh guide release
- Versioned stylesheet, entry module and transitive module imports together to prevent mixed browser-cached releases. The HTML identifies its release in the footer and app-version meta tag; a fresh query on the root page bypasses the earlier HTML cache.
- Public Pages v1.0.2 already served the Goma module with a 600-second cache lifetime. Independently fetched its GIF: a transparent 200 × 186 GIF, 15 frames at 100 ms each, and visually confirmed Goma in the first frame.
- Regression checks verify the versioned entry assets, all imported runtime modules and the active Goma name. Gameplay and review labs unchanged.

## v2.0.0 — Integrated Shallow Lagoon (2026-12-06)
- Owner authorized advancing from the v1.0.3 Goma correction to the v2 interactive diving milestone. The harbor's Dive destinations now open the actual lagoon, not the review lab.
- Six renewable collectible targets (three visible oysters, three hidden behind sand or seaweed); single tap for visible shells, two relaxed taps for hidden ones. Five harmless fish, bubble and starfish interactions. No timer, oxygen, penalties, rapid tapping or purchase requirement.
- The session basket and current spot phases survive hash navigation to the harbor and workshop. The workshop shows the actual unopened-shell count and up to 12 icons with an overflow count. The session resets on reload or tab closure, explicitly disclosed in the UI. New dives preserve existing shells; stale keys and repeat claims do not grant duplicates.
- `lagoon.mjs` keeps exploration data, stable shell round/slot IDs and state transitions separate from DOM rendering. No generated pearl rewards, inventory DB writes, or legacy prototype data migrations at this stage. Generation/opening is v3; durable inventory and backup/restore are v4.
- Adapted our original P03 underwater SVG and object illustrations, with touch targets of at least 44 CSS px and reduced-motion preference honored. Goma's harbor, dock and workshop dialogue updated. The previous five labs remain separate and byte-identical.
- 58 automated tests passed: 51 regressions plus five model/layout checks and two event-wiring tests. Includes 100 complete dives / 600 unique closed shells, duplicate and stale-key rejection, session-only routing behavior, storage denial, Goma help and calculated non-overlapping targets at 278–728px playfield widths. SVG XML parsed. Local Chromium executable is missing in the shell environment; independently tested the public v2.0.0 release in desktop Chrome: visible and hidden shell collection, fish feedback, workshop basket and return, fresh dive preserving two collected shells, Goma’s tutorial and animated sticker, and intentional refresh reset all verified. Real-device phone acceptance remains pending. All eight changed deployed assets matched the local files byte-for-byte.
- Owner review: Harbor → Dive, collect all six shells (including hidden ones), tap sea life, visit Workshop, return to Dive, explore again, check the basket persists within the visit, replay Help. Next milestone v3 integrates actual shell opening and seeded pearl outcomes.

## v3.0.0 — Integrated Shell Workshop (2026-12-06)
- Owner authorized v3 after v2. The workshop uses the exact collected shells from the lagoon. The session seed is created on load; each shell has its outcome fixed on collection, including the matched starter trio (slot 0 of first dive). The three-tap closed → cracked → revealed → collected flow claims rewards once, retains partial progress across routes and new dives, and presents a bounded 12-specimen-per-page treasure tray. No permanent saves yet; refreshing or closing the tab resets all shells and pearls, explicitly disclosed. No legacy prototype data written or migrated.
- Production `pearl-catalog.mjs` and `pearl-renderer.mjs` derive from frozen P01; `pearl-generator.mjs` adapts P04 seeded generator and attaches origin/round/slot. `workshop.mjs` is a pure state machine. `workshop-art.mjs` adapts original P03 shell art and uses the same renderer as the tray, with 1–6 pearls arranged in one or two rows without overflow. SVG IDs are distinct across reveal and tiles. Preserve shared production renderer for v4/v5.
- The dock/harbor/workshop display unopened totals rather than historical shells. Archive placeholder reports current session count and links to the workshop tray; it is not yet a permanent inventory. All guides describe actual scope. Space/Void content remains deferred.
- 65 automated tests passed, including 5,000 deterministic generated shell samples and valid attribute combinations, all three shell types/five rarities, matched starter, 90 shells across 15 dives, reward idempotence, stale ID/stage defense, 1–6 pearl composition bounds, navigation/resume, empty state, replenishment and tray pagination. SVG XML fixtures for four stages and six-pearl reveal parsed with unique IDs. Five practice labs match the previous Pages blob hashes. Public v3.0.0 independently checked in desktop Chrome: two oysters collected, first shell loosened and resumed after route navigation, starter trio revealed and claimed once, second shell yielded five pearls (eight in tray), unopened count reached zero in the lagoon, treasure tray retained across navigation, Goma sticker and location-specific tutorial visible. All 11 changed public runtime assets matched tested local files byte-for-byte. Physical-phone acceptance pending.
- Review: Dive → collect visible oyster → Shells → tap once to loosen, again to reveal, again to collect. Verify matched starter pearls, visit lagoon midway, return to same opening, open more shells, view the tray, explore again, and check Goma. Next v4: durable IndexedDB collection, filters/catalog, backup/restore and safe reload behavior.

## v4.0.0 — Pearl Archive and persistent saves (2026-12-07)
- Owner authorized v4 after the v3 review. Production uses a dedicated IndexedDB database and versioned snapshot schema, distinct from all practice labs. No production save existed in v3; no lab data is imported. Existing preferences are retained when initializing a new game.
- Every state-changing tap, dive, shell opening, claim, favorite and preference change queues a revision-checked atomic transaction. A visible saving/saved/warning indicator distinguishes committed state from unsaved session data. Failed or conflicting writes never overwrite an existing save; export the current in-memory state before reloading. The committed snapshot restores exact seed, round, spots, shell stages, pearls, favorites, discovery catalog and settings. Future schema migrations must preserve v1 generator semantics.
- The integrated Archive offers individual available specimens, grouped discovery varieties (13 base core variants), favorites, rarity/shape/color filters, newest/rarity/size/name sort and bounded 12-item pages. Jewelry allocation and Creative Mode remain v5 scope.
- JSON backup download and copyable text fallback; file selection or pasted text; validation before explicit confirmation; previous save stored transactionally and recoverable via Previous save. Unsupported schemas, inconsistent seeded records, stale revisions and malformed files cannot replace current data. Storage is browser/device-local and can be cleared; backups are recommended.
- 74 automated tests passed (65 regressions + nine new); full five lab suites, production event wiring and simulated transaction rollback/conflict, backup validation, duplicate prevention, reload midway through reveal, favorite/filter/catalog/pagination, restore confirmation/recovery. All five Pages labs byte-identical. Deployed v4 independently verified in desktop Chrome with native IndexedDB: initial empty save, collected oyster and cracked stage survive refresh, first trio claimed once, three pearls and one favorite survive refresh, catalog groups three specimens into one variety, rarity filter empty state, invalid JSON rejected without enabling restore, valid backup text restored only after confirmation, previous save recovered all three pearls and favorite, backup JSON download completed, and Goma tutorial rendered. All 11 changed public runtime assets matched tested bytes. Physical-phone and mobile file-picker/download checks pending. Main unchanged.
- Owner review: collect an oyster, loosen it, wait for Saved, refresh, finish opening, enter Archive, favorite/filter/catalog, wait for Saved and refresh again. Export backup, validate it, confirm restore only if desired, and check Previous save. Next v5: actual bracelet/necklace customization using collected specimens.


## v5.0.0 — Jewelry Atelier (2026-12-07)
- Owner authorized the initial integrated bracelet and necklace editor. The actual collected specimens can be tapped into a persistent draft, arranged, rotated, reordered, removed or used as one necklace pendant. Length and gap are checked against the shared P02 geometry; three metal finishes reuse the common renderer. The preview and controls adapt to narrow screens.
- Production save schema 2 migrates strict v1 records without changing specimens, seed, shell state, favorites or preferences. A draft reserves available pearls. Saving atomically assigns them, editing retains ownership until the replacement is committed, cancel leaves the original piece unchanged, and confirmed dismantling returns pearls. Backup/restore includes drafts and pieces. The DB name and prior recovery storage remain unchanged.
- PNG and SVG export the same composition, without selection outlines, with transparent/ivory/white backgrounds. Prepare first, then download or open the image to support browsers where download is unavailable. The five practice labs are still independent. Goma tutorial describes the integrated editor.
- 79 automated tests pass, including migration, assignment and cancellation, atomic failure/reload, export dimensions and integrated event wiring. Physical-phone review remains pending. v6 additional jewelry types/materials, advanced Creative Mode and Space/Void remain outside this release.
- Public verification: all 16 changed runtime assets matched local bytes; desktop Chrome retained the v4 three-pearl collection and favorite, created a rose-gold two-pearl necklace with pendant, prepared 1600-pixel PNG and SVG previews, saved and reloaded the piece, canceled an edit and showed one available/two assigned specimens in Archive. Goma's updated tutorial and sticker were visible. Physical mobile layout and device-specific photo saving are not verified.


## v6.0.0 — Jewelry expansion (2026-12-07)
- Owner authorized v6 after v5. Added anklets (closed strand), rings (one mounted specimen, adjustable circumference, slim/classic bands), and earring pairs (two distinct physical specimens; stud/drop fittings). Bracelet and necklace preserved. Changing a type that cannot hold existing pearls is rejected without deleting or altering the draft.
- Six visual finishes: yellow gold, silver, rose gold, white gold, antique gold and dark metal. Strands support fine, cable and rope chains plus silk thread and ribbon (metal finish on fittings); contextual settings and tap swatches. These are free core materials; no currency, rarity gating, or arbitrary pearl duplication. Other decorations, advanced arrangements and Creative Mode remain v7 scope; Space/Void remain deferred.
- Save schema 3 strictly validates and migrates both v1 and v2 records; legacy pieces and drafts default to the same fine chain design. Ownership, physical specimen identity, prior restore backups and transaction behavior are preserved. The renderer uses the actual geometry for preview and export, including mounted types.
- 84 automated tests passed, including type capacity, multi-pearl pair restrictions, old-schema migration, material rendering, exports, draft preservation, and integrated UI reload. All five separate labs remain byte-identical. Mobile layout is responsive; physical-phone acceptance pending.
- Public verification: all 16 changed public runtime assets matched tested bytes. Desktop Chrome preserved the existing v5 necklace, created and saved a white-gold classic ring, prepared its 1600-pixel PNG, collected additional oysters and pearls, created dark-metal drop earrings, enforced the two-specimen minimum for saving, rejected an incompatible ring conversion without changing the draft, prepared the 1600-pixel SVG, and retained all three pieces after reload. Goma remained visible. Native browser persistence reported Saved. Physical-phone and device-specific photo saving are not verified.


## v6.1.0 — Procedural lagoon layouts (2026-12-07)
- Owner authorized the first Living Lagoon milestone. Replaced alternating mirrored collectible positions with deterministically shuffled and jittered positions across six spatially separated zones; each dive retains three visible oysters, two sand mounds and one seaweed hiding place. Decorative fish, starfish and bubbles retain their existing behavior for now.
- Separate layout-only seed stream preserves shell identities, reward generation and starter trio. The save validator accepts a complete exact pre-v6.1 layout or a complete seeded layout, not mixed/altered positions. Existing dives retain saved phases and coordinates through reload until Explore again. No schema bump, no data loss, no changes to jewelry or reward odds. Goma explains renewed layouts.
- 87 automated tests passed, including 150 unique seeded layouts, 2,400 layout/viewport geometry cases, unchanged legacy dive and shell progress, and rejection of tampered coordinates. All five labs remain byte-identical. Local real-browser runner unavailable because the Chromium binary is missing; native mobile and physical-phone acceptance pending. Next scoped milestone: v6.2 autonomous fish movement.
- Public desktop Chrome verification: previous v6 in-progress mirrored dive and unopened basket retained; generation changed positions on dives 2 and 3, seaweed revealed and collected an oyster, exact new layout and collection phase persisted after refresh, all 11 actual desktop targets were in bounds and nonoverlapping, and the existing necklace, ring and earring pair remained in the Atelier. Goma visible and native save status reported Saved. All 14 changed public runtime assets matched the tested build. Real-phone checks remain pending.


## v6.2.0 — Living fish (2026-12-07)
- Owner authorized autonomous fish movement after v6.1. Two independently timed gold and seafoam fish swim gentle side-lane loops, change facing, and animate their tails. Tap the actual moving button for a gentle dart, bubbles and status feedback. Hover on precise pointers, active touch and keyboard-visible focus pause the moving target; existing system and in-game reduced-motion settings suppress swimming and retain static feedback.
- Fish paths are confined to the clear midwater side lanes; all collectible spots and their reward stream remain unchanged. Animation is presentation-only, removes with the lagoon scene, requires no continuous JS timers or save writes, and introduces no migration or new schema. All five separate labs retained. Goma explains fish interaction and the motion setting.
- 89 automated tests passed, including 1,812 layout/viewport combinations checking entire fish travel envelopes against other targets (including legacy dives), repeated tap isolation, reduced-motion preference, route re-entry and oyster collection. Live desktop acceptance to be recorded; physical-phone verification pending. Next: v6.3 interactive marine creatures; school/group behavior and further environmental interactions are not part of this release.

- Public desktop Chrome verification: the existing v6.1 dive and basket loaded without changes; both fish moved independently at the configured 10s and 13s periods with tail animation; a pointer click triggered dart and bubbles with unchanged basket/remaining counts. Reduced motion stopped both trajectories and tail motion, preserved keyboard tap/status/static bubbles, and restoring the original setting resumed swimming. Native browser save status reported Saved, Goma was present, and all 16 changed runtime assets matched the tested bytes. Actual phone testing remains pending.

## v6.3.0 — Marine companions (2026-12-07)
- Owner authorized v6.3. Added an original lavender jellyfish with a gentle drifting/pulsing bell and tap-triggered glow, and a coral-colored crab with a sideways scuttle and claw wave. The crab lives on a separate sandy ledge, leaving the existing dive field and all collectible positions intact. Fish, starfish and bubbles remain interactive.
- Both new visitors are presentation-only, have stable generously sized buttons, keyboard/status feedback and static sparkle when motion is reduced. They never enter saved records, trigger reward generation, change progress, or write to storage; old and new dives remain compatible. Goma explains the new reactions.
- 92 automated tests passed, including repeated tap isolation, no storage transactions from visitor taps, stale visitor rejection, navigation/renewal and 1,812 layout/viewport checks for clear jellyfish and crab targets. All five labs remain byte-identical; no new save schema. Physical-phone testing pending. Next scoped milestone: v6.4 interactive vegetation and seabed objects.

- Live desktop Chrome verified v6.3.0, existing Dive 3 with three unopened shells and five remaining oysters, both new creatures' tap messages, active crab-scuttle and jelly-pulse CSS animations, visible Goma and saved status, 78px jellyfish and 72px crab button dimensions, and the unchanged basket/remaining counts after both taps. Screenshot inspection showed both creatures within the water/ledge composition and no visible overlap. Physical-phone verification remains pending.

## v6.4.0 — Interactive seabed
- Four original, optional seabed decorations: swaying seaweed, bubbling coral, sandy pebbles and curling anemone. Native buttons and status feedback; reduced motion retains static feedback. Existing oyster hiding spots, rewards, save schema and practice labs are unchanged.
- 94 automated tests passed including repeated reactions, narrow-width target spacing, stale keys and collection regressions. Physical phone testing pending.

## v6.5.0 — Underwater atmosphere
- Soft moving sunlight, two independently drifting current layers and twelve floating motes (eight on phones). Decorative layers are noninteractive, hidden from accessibility navigation and behind existing controls. Both system and in-game reduced motion stop the animation. CSS only; no continuous JS loop, new save fields or reward changes.
- 95 automated tests passed, including scene isolation and collection regression. Physical-device performance remains pending.

## v6.6.0 — Occasional marine encounters
- Alternating dives feature a turtle, seahorse or passing school of fish in rotation. Each has a tap reaction and dedicated encounter nook; the other dives remain unchanged. No timed pressure, new rewards, RNG changes or saved fields. Reduced motion retains static feedback.
- 97 automated tests passed, including rotation across 24 dives, stale keys, route re-entry and unchanged collection. Physical-device testing pending.

## v6.7.0 — Diving locations
- Select Shallow Lagoon, Coral Garden or Moonlit Grotto, then Explore again. Locations differ in visual atmosphere and marine residents, not pearl odds; all use the shared basket and deterministic rewards. The selected area is saved with the dive. 99 tests passed.

## v6.8.0 — Optional sea sounds
- Settings → Gentle sea sounds. Opt-in, local preference, starts on interaction; regional underwater ambience and quiet tap effects. Background tabs mute; collections and backups are unchanged. 103 tests passed.

## v6.9.0 — Mobile polish
- Touch-first controls, narrow/landscape layout refinements, reduced mobile decoration cost, transform swim paths with fallback, hidden-page animation pause, reused audio buffer. 104 automated tests passed. No measured device performance claims.
