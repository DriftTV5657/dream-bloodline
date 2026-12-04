# Release readiness — development-v14

Decision: **BLOCKED / development only**. Passing simulation tests do not authorize deployment. Main/public site is not changed by this review.

## Required before public release
- Review each horse's factual identity, sex, birth year and available pedigree claims against permissible sources. Preserve unknowns explicitly; never fill them with invented ancestors.
- Investigate normalized-name collisions and the Somethingroyal maternal link; retain old IDs and source snapshots until save migration is designed and tested.
- Verify dataset and race-name usage/attribution, including upstream references. Do not reuse JBIS data contrary to the provider's response.
- Decide whether the seeded fictional performance profiles should remain explicitly fictional or be replaced with independently supported estimates. Keep all versions replayable.
- Finish regression tests, verify real Android/iOS devices, audio playback, storage capacity, and restore of corrupted or older saves.
- Review simulation balance and remaining simplified rules (monthly race calendar, entry cutoffs, local rules, lap estimates). Check that UI clearly identifies these as fictional.
- Obtain explicit public-release authorization after blockers are addressed.

Audit files: generated release-readiness.json (per-record queue and source hashes), final-data-audit.json and pedigree-audit.json. These are structural reviews, not evidence of independently verified historical facts.
