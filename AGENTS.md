# Project working conventions

## Scope
A Sea We Treasure is a standalone mobile-first GitHub Pages project. Follow the decision register and roadmap. The project owner controls milestone advancement; a request to proceed advances the named next phase, not all remaining implementation.

- Treat PRL decisions as the working design baseline, not proof that each feature is implemented or tested. Record explicit approvals, revisions and supersessions without erasing history.
- Keep production code out of Phase 0.6. Phase 0.7 is isolated prototypes only; avoid shipping experimental work on the main/public build.
- For each implementation phase: inspect current branch and files, define scope and acceptance tests, implement, run tests, record results and limitations, commit and independently verify the remote commit. Present the result for owner review before advancing significant versions.
- Preserve stable releases. Use focused development branches where appropriate; do not force-push or silently overwrite unrelated changes. Avoid deploying unapproved prototypes.
- Mobile-first; important controls should be generously sized and usable by taps. Provide keyboard access, reduced motion, clear save/export actions, and usable layouts on narrow screens.
- Use local, original or properly licensed assets. Maintain attribution for any third-party code/assets; reference-only material must not be copied. Keep private messages, personal information, secrets, and credentials out of this public repository.
- Keep dialogue and catalog data separate from rendering logic. Use relative URLs compatible with the project subpath.
- Save data must be backward-compatible through versioned migrations, transactional writes, validation, and explicit backup/restore. Do not delete or overwrite user inventory on a failed operation.
- Fantasy content (including Space/Void pearls), full 3D, cross-device sync, and other deferred items stay out of core implementation until separately scoped.
- Do not mark tests passed unless actually executed. Distinguish automated checks, browser checks, and real-device owner testing.
