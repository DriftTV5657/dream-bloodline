# Development preview / 2026-12-04
The new data and engine are isolated from the public maintenance page. No legacy horse arrays, race data or media were reused.
## Contents
- review/preview/index.html: responsive search, parent selection, provenance display, random pairing, offspring name, summary and chronological race results.
- review/preview/engine.mjs: deterministic fictional inheritance, growth, surface/distance aptitude, five-generation common ancestor detection, class advancement, age restrictions, race spacing, fatigue and retirement.
- tools/test-preview-engine.mjs: 10,000 generated careers, reproducibility, constraints, counts and known 3x3 regression.
- .github/workflows/game-preview.yml: rebuilds 3,000 records and packages a local preview ZIP after test success.
## Limits
All ability values, schedules and results are fictional placeholders. Source links do not establish independent third-party provenance or historical accuracy. Missing ancestors are unknown; no biological risk percentage. The first CI run 47286796881 failed because G2 could still be selected after a G1 win; commit 5d1286b84693945a272c6f45e07c07c9a98df7ba raises the minimum calendar grade to G1 for that case. Re-test required. No actual browser/device test in this phase. Recommended pairing, realistic calendar, jockey continuity, media, history/save, retired offspring breeding, share image and achievements remain unimplemented in this new preview. Public release remains blocked.
## Local use
Download the successful workflow's dream-bloodline-development-preview artifact, extract, run `python -m http.server 8000` in the extracted folder, and open http://localhost:8000. Do not deploy.
