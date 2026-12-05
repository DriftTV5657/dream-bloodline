# Integration audit / 2026-12-06
- Baseline 2fbb055: Actions 47540377925, 47540377859 succeeded: 29 native suites, 60 browser checks; new save and random pair tests passed. Pinned 3030-record review registry: 100 careers, publicationApproved=false.
- OP Beta comparison baseline: e2be37ad65d29536b97867b25015e50c106d135d (0.35). Compared controls and function names only, no legacy datasets copied.
- Retained: random/recommended pair, naming/retry, 8x, pause/skip, narration, audio controls, collection, achievements, hall, favorites, breeding, leading, demo save backup, result PNG/copy/share (review sharing deliberately disabled).
- Restored in this change: result race-detail view using already-calculated fields; new browser integration test for review loading, career, breeding, reload and isolation. Pending CI.
- Still missing or not equivalent: persistent audio preferences, detailed lap/odds (not calculated by new engine), historical sibling results (do not reuse old data), race-by-race replay share URL, beta progress/history pagination, full approved registry release/migration. Some require independent source approval or further engine work.
- Public deployment remains blocked; do not merge main. Physical device/audio testing and individual data/source review outstanding.
