# Prototype acceptance plan (not yet executed)

| ID | Test | Expected |
|---|---|---|
| T01 | Shared renderer, identical seed and attrs | Same specimen appearance across reveal/inventory/editor/export |
| T02 | Attribute compatibility and rarity weights | Only eligible variants, reproducible generation and meaningful distribution |
| T03 | Shell tap/reload/repeated claim | No rapid input required; reward once only, no reroll or loss |
| T04 | Matched cluster and starter reward | Useful sets for small jewelry, no grinding requirement |
| T05 | Bracelet and necklace geometry | Materials follow paths, closure/seam correct |
| T06 | Mixed size, rotated baroque, curvature | No unintended overlap; infeasible fit warns, never deletes/resizes physical pearl |
| T07 | Attachments and layering | Connectors stay anchored when moving pearl, correct foreground/rear order |
| T08 | Tap place/replace/remove/reorder | Immediate feedback; no drag required |
| T09 | Inventory allocation, conflicting draft, save | One physical specimen per saved piece; transaction succeeds entirely or not at all |
| T10 | Edit/cancel/delete/duplicate | Correct reversibility; no accidental duplication or loss |
| T11 | Undo/redo and auto-arrangement | Entire valid edit reversible; pattern uses available specimens |
| T12 | Refresh and interrupted writes | Consistent state, recoverable draft, no duplicated rewards |
| T13 | Backup validation and migration | Round-trip preserves data, invalid import guarded and prior saves protected |
| T14 | Mobile viewport and keyboard | Persistent usable preview, no inaccessible essential controls, touch and keyboard supported |
| T15 | Self-contained SVG + PNG export | Composition, transparency/background, layers and dimensions preserved |
| T16 | Real-device image save and gallery save | Distinct actions, usable download/share/fallback on target phones |
| T17 | Additional catalog variant | No core geometry rewrite |
| T18 | Reduced motion, sound settings | User controls motion/audio without losing gameplay functionality |
| T19 | Static subpath and stale/incompatible save | Relative assets load, safe migration/error behavior |

Record environment/browser/device, test method, result, reproduction steps, date, commit and known limitations. Browser automation cannot establish real-device download behavior by itself. Prototype acceptance is not the same as full v1 acceptance.
