# Release gate / 2026-12-05
Status: BLOCKED — development preview only. Do not deploy or merge main.
## Browser verification
- Ref 74159370de853e8de1e03af085c4ae584647fe98, Actions run 47511968561: 38/38 checks passed, 5/5 master image SHA-256 checks passed.
- Desktop 1366x768 and mobile viewport 390x844 in Chromium; setup and results fit, initial stage visible, desktop victory stage visible, route checkpoint on mobile, 8x, retirement, persistence, PNG, leading, breeding, reload, no uncaught JS errors.
- Headless browser, accelerated test clock and speech disabled. Physical Android/iOS devices, human visual/audio review, cross-browser behavior, long collections and storage-limit recovery still pending.
## Data branch audit
Source branch wiki-discovery-run c3a1382f2e6126e1f50f6f1690b2eb70d727c22d; Actions run 47311881443 success. Current source files fetched and unified registry re-evaluated on 2026-12-05. No source dataset copied to this branch.
- Base records: 3000 (7 initial source-reviewed, 518 manually entered unverified, 2475 Wikidata development records). 1833 M, 1159 F, 8 G. Missing birth year 97, unresolved sire 1517, unresolved dam 2672, both parents resolved 226, 1811 parent links. Two normalized name collision groups; one invalid parental link.
- Existing corrected candidate workflow: merges 2 duplicate identities (Bold Ruler, Smart Strike), adds 2 review-only ancestors, corrects Somethingroyal maternal link; 3000 records / 1812 parent links / 228 both parents. Expanded candidate adds 30 ancestors and 41 links; 3030 records / 1853 links / 254 both parents / 21015 known five-generation slots / 1117 existing horses improved. Zero complete five-generation pedigrees. All results review-only. These are structural counts, not independently established historical claims.
- Publication approvals: 0. 5010 discovery keys are not unique verified horses. Do not equate record count, CC0 label, or structural validation with factual/source-rights approval.
## Mandatory remaining gates
1. Verify identity, field provenance, historical factual values and upstream restrictions; exclude JBIS-derived restricted material. Keep unknown fields null. Review corrections and aliases; never silently infer missing ancestry.
2. Create approved registry separate from raw review data, with per-field citations, license/attribution, version and explicit review decision. Distinguish hypothetical breeding eligibility from actual breeding status and fictional gameplay traits from facts.
3. Bridge only accepted versioned records to new engine; keep existing fixture-only preview and storage key intact until migration is specified and tested. Unknown pedigree must not be described as an outcross or quantified biological risk. No reuse of old JBIS payload.
4. Browser review on physical devices, audio and speech, performance with large registry/collection, save import/export and migration/replay checks.
5. Confirm horse artwork, race names, audio and data usage rights and credit text; confirm old release routes; operator explicit approval before any public deployment.
## Evidence
https://github.com/DriftTV5657/dream-bloodline/actions/runs/47511968561
https://github.com/DriftTV5657/dream-bloodline/actions/runs/47311881443
https://github.com/DriftTV5657/dream-bloodline/tree/wiki-discovery-run
Main remains 58eecf5084a052e4bcb8cdcb9e4fafcfe75d9dbf. Browser verification is not public release authorization.
