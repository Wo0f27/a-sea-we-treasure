# PRL-P04 — Pearl Collection (v0.7.4)

Isolated persistence, generation and physical-ownership transaction laboratory. Continue the P03 tapping loop or visit Collection. The first visible oyster at the left of the first dive contains three matched ivory pearls. Other shells are seeded with standard (65%), cluster (30%) and treasure (5%) nominal weights and curated, real-world-inspired fictional pearl variants; rarity weights are provisional. No fantasy pearls. P03 used only session data; there is no previous persistent P03 save to migrate.

## Review
1. Collect an oyster, tap twice to reveal the pearls, refresh, reopen the workshop, then collect. The appearance and quantity must remain the same and each specimen is awarded once.
2. Collect more shells and check the discovery catalog and the Collection filter. Start a test setting, select pearls, save, edit, cancel or return them. This is an allocation test, not a visual jewelry editor.
3. Show or download a JSON backup. Restore only after the previewed count and confirmation; the replaced snapshot is archived transactionally. Recover that archive if needed. Try an invalid backup: no existing data may change.
4. Open a second tab, mutate the first, and attempt a conflicting mutation in the stale tab. The stale write must be rejected; reload to continue.

## Implementation and limitations
- Dedicated IndexedDB database `a-sea-we-treasure-p04-lab`; single record transaction atomically checks the revision and writes the validated snapshot, including all generated shell outcomes, claims, discovery records, pieces and draft. Restore also writes the previous snapshot in the same transaction.
- Version 1 validates every generated specimen against its seed, unique physical identities, stage and spot integrity, catalog and ownership invariants. Explicit version 0 migration is a synthetic migration fixture, not a previously released save. Unknown versions reject.
- Browser-local only, no cross-device sync; storage permissions, eviction and private browsing may affect availability. Export backups manually. Invalid/corrupt existing saves fail closed instead of silently resetting.
- Native IDB adapter is implemented; automated storage tests use a deterministic transaction double (not native browser IndexedDB). The standalone UI event harness also uses that double. Real browser and phone testing remain pending: local Chromium executable missing.
- No production inventory migrations, complete jewelry editor, Creative Mode, real-device download assurance, or production integration. Prototype backup input has a 12 MB limit; backup archive is one prior restore snapshot.

## Verification
Run `node prototypes/prl-p04/build-preview.mjs` and `node --test prototypes/prl-p*/**.test.mjs`.
31 automated tests passed: prior 21 regressions plus 10 P04 tests; 6,000 generated shells (3,918 standard, 1,770 cluster, 312 treasure), 11,727 generated pearls; 15 complete dive/backup cycles; seed/claim integrity, editable reservation, invalid backup rejection, migration fixture, injected transaction failures, stale-tab conflicts and event-wired restore/recovery. Real-device owner review pending.
