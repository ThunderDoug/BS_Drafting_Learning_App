# Engineering Audit — Brawl Stars Drafting Academy

**Audit date:** 2026-12-30 (UTC)

**Session branch:** `arena/0d22af0c-bs-drafting-learning-app`

**Audit baseline:** current branch `d3bc178`; existing application located at remote `main` commit `c81a711` and to be integrated without rebuilding it.

## Repository inspection

The session branch initially contained only `README.md` and `COMPETITIVE_DRAFTING_RESEARCH.md`. A read-only fetch showed that remote `main` had advanced from the branch base `79a23f4` to `c81a711`, where the React/TypeScript application exists. The complete application source, data, views, components, and configuration at that commit were inspected before implementation. No files were changed during inspection.

The application uses React 19, TypeScript, Vite, Tailwind CSS, and `lucide-react`. There is no test script or automated test suite in the baseline `package.json`.

## Existing functionality to preserve

- Snake-style draft timeline with ban/pick steps, brawler picker, undo, reset, save, and analysis handoff.
- Map/mode selectors, tactical schematics, brawler encyclopedia, and qualitative tactical profiles.
- Draft evaluation across composition, map fit, range, damage, mobility, survivability, control, synergies, counters, lanes, and draft flexibility.
- Multiple-choice, composition-building, adaptation, and prediction challenges with structured feedback and viable alternatives.
- Local progress, quiz outcomes, challenge history, saved drafts, dashboard diagnostics, and recommended modules.
- Existing dark visual identity and responsive layouts.

These are code-present features, not a claim that the baseline passed runtime tests; baseline validation is performed during implementation.

## Verified problems

1. **Lane assignment is inferred from pick order.** `buildLanePairings` in `src/engine/draftEvaluator.ts` pairs `blueIds[idx]` with `redIds[idx]`. Neither the simulator nor `SavedDraft` stores explicit left/mid/right assignments. This is a verified implementation defect, not merely an assumption.
2. **Evaluation is insufficiently contextual.** `findTeamSynergies` awards listed pairs without map/mode/condition confidence. `getCounterLinks` ignores map, lane, range, terrain, and mobility. Composition scoring uses role counts and maximum attributes rather than a fully explained combined-team model.
3. **Challenge attempts can be duplicated.** Multiple-choice options call `onRecordAttempt` on every selection and remain clickable. Build-composition evaluation can also be repeated. Attempts do not store the selected answer, explanation, or a stable attempt identity.
4. **Learning states are conflated.** Progress stores lesson completion and one quiz outcome per question, but does not separately track lesson opened, knowledge check completed, demonstrated understanding, retention, or mastery.
5. **Persistence has no migration.** The storage key/version is `bs_drafting_academy_progress_v1` / version 1. Saved drafts cannot retain lane assignments, and loading does not migrate or validate older schemas.
6. **Data coverage and provenance are incomplete.** `src/data/brawlers.ts` contains 28 Brawlers. Profiles are marked `high` confidence with a generic note, without per-Brawler source and verification date. The map database contains simplified schematics rather than verified tile-exact geometry.

## Evidence limits and non-bugs

- The research report's 111-name roster is a **community reconciliation**, not an authoritative playable-roster API. It cannot justify inventing complete per-Brawler mechanics, matchups, or synergies.
- The report explicitly marks kit numbers, map pools, and dynamic statistics as unresolved or community-sourced. Those values must not be promoted to authoritative app data without verification.
- The baseline's heuristic scores are qualitative indices, not measured win probabilities. This is a design limitation to correct in presentation and transparency, not evidence of a statistical bug.
- No automated tests existed at baseline. TypeScript, production build, and runtime behavior must be checked after integration; no success is assumed in advance.

## Implementation constraints

Preserve the existing React/TypeScript architecture, draft timeline, visual identity, and user progress. Add explicit lane assignments and safe storage migration; make evaluation conditional and explainable; prevent duplicate challenge submissions; separate learning milestones; and add automated coverage. Expand the Brawler database only with traceable current evidence, retaining unknown values where evidence is unavailable.

## Correction implementation — 2026-12-30

### Changes and files

- **Drafting, lanes, and evaluation:** `src/engine/draft.ts`, `src/engine/lanes.ts`, `src/engine/draftEvaluator.ts`, `src/components/LaneAssignmentEditor.tsx`, and the simulator/analysis views preserve the draft timeline while requiring explicit Left/Mid/Right assignments. Missing or unknown assignments produce provisional analysis; pick order is not a lane fallback. Score factors, conditional matchup explanations, map/range/mobility context, confidence, and missing-information disclosures are exposed in the analysis UI.
- **Roster schema and provenance:** `src/types/domain.ts`, `src/data/brawlers.ts`, `src/data/roster.ts`, and `src/views/EncyclopediaView.tsx` separate detailed profiles from community roster references. Unknown tactical fields remain null and are not scored. The 111-name community reconciliation is **not** represented as an authoritative complete playable roster. Existing 28 qualitative profiles are labeled unverified with low confidence rather than retaining unsupported high-confidence labels. Official November 2026 evidence for Thunder Frogs, Rey, and Ruby is stored as scoped, dated evidence for identity/kit facts only; it does not fill tactical ratings or resolve numeric conflicts.
- **Challenges and persistence:** `src/views/ChallengesView.tsx` now separates selection from Submit, locks submitted answers, and requires an explicit retry for a new attempt. Build-composition evaluation has the same protection. `src/engine/storage.ts` persists selected answer/label, outcome, structured explanation, explanation summary, stage, stable idempotency key, and timestamp. Repeated keys are ignored; intentional retries receive new keys. Valid `viable` alternatives remain valid outcomes.
- **Reasoning assessment:** `src/data/reasoningExercises.ts` and `src/views/ReasoningLabView.tsx` add four rubric-based strategic-reasoning exercises. Each rubric totals 100 points, shows criterion-level awards, and distinguishes practice understanding from retention review. The lab is reachable from Academy and Dashboard; it is not a placeholder button.
- **Learning states, retention, and migration:** `src/engine/storage.ts` introduces schema version 2 with separate lesson opened/completed, knowledge-check, demonstrated-understanding, review, mastery, milestone, and history records. `src/views/AcademyView.tsx` records lesson opening and confirmed knowledge checks independently of completion. Understanding requires a reasoning score of at least 80%; mastery additionally requires a successful review at least 24 hours later. Weak-topic recommendations, difficulty-aware progression, retention queue, recent history, and milestones are shown in `src/views/DashboardView.tsx`. The old `bs_drafting_academy_progress_v1` value is left untouched as a backup while migrated data is written to `bs_drafting_academy_progress_v2`. Legacy missing answers/explanations/timestamps remain explicitly unknown.
- **Dashboard metrics:** `src/views/DashboardView.tsx` and `src/views/HomeView.tsx` use persisted attempt and knowledge-check records. Overall decision quality counts each decision once, while topic diagnostics can intentionally count a decision under each of its topics. Migrated records are labeled separately from current records.

### Automated and manual checks actually executed

- `npm run lint` (`tsc --noEmit`): exit 0.
- `npm test`: 6 test files, 28 tests passed. Coverage includes draft order/validation, explicit lanes, provisional evaluation, unknown-ID disclosure, roster integrity and scoped evidence, reasoning rubric integrity, challenge idempotency/retry, full attempt persistence, knowledge/understanding/mastery separation, retention scheduling, difficulty progression, overall metric counting, and localStorage migration backup behavior.
- `npm run build`: exit 0; 1,659 modules transformed. Vite reports the existing large-chunk warning (approximately 585 kB JS; gzip approximately 166 kB).
- `git diff --check`: passed.
- Development-server smoke check: Vite listened on `0.0.0.0:3000`; `/`, `/src/App.tsx`, and `/src/views/ReasoningLabView.tsx` returned HTTP 200. No interactive browser automation was run.

### Remaining limitations and missing evidence

- No authoritative current playable-roster API or complete official kit/map-pool evidence was verified. The community list and qualitative profiles must not be treated as current official statistics, universal counters, or win guarantees.
- Official November 2026 release-note review was incomplete during evidence gathering; remaining chunks and conflicting kit values still require verification before structured tactical data can be promoted to verified. The official homepage was also fetched: its “100+ Brawlers” marketing text is not a complete roster list. The community API payload contains separate `Buzz` and `Buzz Lightyear` titles; the 111-name reconciliation excludes `Buzz Lightyear` only and remains non-authoritative.
- Map geometry remains simplified and qualitative. Balance patches, Gadgets, Star Powers, Hypercharges, and execution can change matchup outcomes.
- The production build warning indicates a chunking optimization opportunity, not a failed build. Dependency audit previously reported 3 vulnerabilities (1 moderate, 2 critical); no audit fix was claimed in this correction.
- Compilation and HTTP smoke checks do not establish complete production readiness or interactive browser coverage.
