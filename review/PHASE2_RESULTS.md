# Phase 2 実行記録 / 2026-12-04
- Run 47278674545: success, Node 22; 3 sets of 7 tests passed, 5 existing rows structurally validated.
- Downloaded and inspected both ZIP artifacts: 3000 distinct candidate keys, 2976 Wikidata IDs, 24 language-page-only keys. All 3000 source articles belong to Japanese-trained racehorse category because discovery stopped at its cap; overseas-only category coverage is not established. Candidate keys are not verified individual horses.
- First 50 articles: 49 JBIS link detected, 1 manual review required, 0 automatically approved. Link presence does not establish whether every fact derives from JBIS; absence is not evidence of independence.
- Phase 3: isolated Wikidata field review launched (run 47279273906). Collects entity revision, labels, class, sex, birth, sire, dam and claim references, preserving ambiguity. Direct JBIS reference flagged; missing and indirect references require manual review. No facts approved automatically. No coat inference or production file changes.
- Original artifact retention 7 days; structured review artifact requested 30 days. No public deployment; main remains unchanged.
- Follow-up: inspect structured data coverage and source quality, resolve identity and cross-language duplicates, add overseas-only categories separately, and review field sources and rights before approving any record.
