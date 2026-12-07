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
