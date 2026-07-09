# Guided session manual QA

Date: 2026-06-21
App URL used: `http://127.0.0.1:4173`

## Commands run
- `npm run lint`
- `npm run build`
- `npm run dev -- --host 127.0.0.1 --port 4173`

## Acceptance checks

### 1. Single-limited flow maps directly to matched rehab
Steps:
1. Open `/session`
2. Start a session
3. Mark `External rotation at 90°` = normal
4. Mark `External rotation at side` = limited
5. Mark `Horizontal adduction` = normal
6. Mark `Hand behind back` = normal

Expected:
- Session skips the chooser and derives `External rotation at side` as the primary restricted test
- Result card shows the upper-back / posterior rib expansion explanation
- Matched rehab pair is:
  - `Reached external-rotation hold with light band`
  - `Rotational cable press-down pattern`

Observed:
- Passed

### 2. Matched result preconfigures the viewer
Starting from the result above:
1. Click `Open matched 3D scene`

Expected:
- Route changes to `/explore`
- Viewer heading changes to `External rotation at side`
- `restricted` scene preset is active
- Motion scrubber remains preconfigured to `40°`

Observed:
- Passed

### 3. Retest outcome is captured and summarized
Starting from the matched result above:
1. Return to `/session`
2. Click `I reviewed the rehab path — retest now`
3. Choose `improved`

Expected:
- Session advances to `complete`
- Summary shows `Retest outcome: improved`
- Summary copy recommends keeping the same test-drill pair as the first-line reset

Observed:
- Passed

### 4. All-normal fallback still forces one primary focus
Steps:
1. Start another session
2. Mark all four tests as `normal`

Expected:
- Session does not auto-complete
- A chooser appears with all four tests as `Best fit` candidates
- User must still pick one primary restriction before seeing a rehab path

Observed:
- Passed

## Notes
- The guided session state persisted between `/session` and `/explore`, so the matched-rehab result survived route changes during verification.
- Build still emits the pre-existing large-chunk Vite warning for the viewer bundle, but the build succeeds.
