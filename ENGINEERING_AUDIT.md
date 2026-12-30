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
