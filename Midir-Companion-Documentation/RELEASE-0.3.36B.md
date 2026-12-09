# 0.3.36b — Achievement Book of Heroics

**Date:** 2026-12-08. Visual and interaction update to the existing Book.

## Changes

- Closed leather-style cover, illustrated section bookmarks, prestige chapter index and previous/next/cover/index controls. Paper edges and bookmark sides reflect reading position; no page numbers or page-turn engine.
- General sections use Achievement, Noble, Heroic, Legendary, Mythic and Secret. The optional Combat section has Frontline, Wartorn, Conqueror, Immortal, Mythic and Secret and is absent when Secret Sauce is off. Hidden achievements appear only on discovery. Grades are stable ID-based presentation metadata, not altered requirements or earned data.
- Earned top-tier icons use a gentle opacity pulse on a static aura; reduced motion retains a static glow. The Book reuses its scoped model, renders up to 12 entries per spread, and adds no evidence-processing steps. EN/KO/ES copy and mobile navigation are maintained.

- A searchable Bookshelf offers game, feature and Arcana volumes, with shared achievements listed in each relevant filtered view. The original complete chronicle and unique totals remain intact.

## Verification and limitations

See the [verification ledger](VERIFICATION.md) and [current Achievement Book guide](features/11-ACHIEVEMENTS-AND-RECORDS.md). No change to scoring, backups, unlock conditions, or underlying achievement data. Further bounded achievement/archive/import work remains pending. A pre-existing music-control test assertion remains unresolved; physical-device performance and deployed PWA verification remain field checks.
