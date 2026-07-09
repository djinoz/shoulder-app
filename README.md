# ShoulderPath

Educational prototype for explaining shoulder impingement / rotator-cuff-related restriction through a simple guided app.

## Product intent

The app should help a user:
- identify which movement test feels restricted
- see a visual explanation of the relevant shoulder / rib / scapular mechanics
- understand *why* the motion feels crowded or painful
- follow a matched rehab pathway
- retest and compare whether the chosen intervention improved the motion

This is not meant to be a diagnosis engine or a medical device. It is an educational explainer with a clearer anatomy-and-mechanics UX than a generic exercise app.

## Current design goals

### 1. Education-first flow
The app is structured as a simple sequence:
- Overview
- Explore anatomy
- Test restriction
- Why it hurts
- Rehab pathways

### 2. Movement-test-driven experience
The viewer and copy are anchored to four initial diagnostic modules:
- External rotation at 90° (`er90`)
- External rotation at side (`erside`)
- Horizontal adduction (`hadd`)
- Hand behind back (`hand-behind-back`)

### 3. Simple but legible interactive anatomy
The current prototype uses React Three Fiber to show:
- a human-like upper torso / shoulder silhouette
- internal bone and rib/scapula layers
- a cuff / highlighted restriction zone
- motion-state differences across the four diagnostic tests
- compare mode for affected vs reference pose

### 4. Explicit state architecture
The viewer is driven by shared state so later we can swap placeholder geometry for better assets without rewriting the product logic.

## Design inspiration

Primary visual inspiration provided by the user:
- YouTube reference: https://youtu.be/cW3bQ_eL39s?si=j1P6Bz4h9Y-kgyrY

What to take from it:
- more believable anatomical presentation
- stronger sense of real shoulder structure rather than abstract primitives
- cleaner educational visual storytelling

What not to copy blindly:
- any details that would overcomplicate the MVP before the core explainer flow is solid
- any rendering approach that makes interaction slower or more fragile without clear educational benefit

## Current implementation

### Stack
- React + Vite + TypeScript
- React Router
- React Three Fiber + Drei
- Zustand

### Important files
- `src/App.tsx` — app shell / routes
- `src/content/movementTests.ts` — diagnostic modules + rehab pathways content
- `src/state/viewerStore.ts` — selected test, scene mode, motion scrubber, visible layers
- `src/state/guidedSessionStore.ts` — persisted guided-session answers, derived primary restriction, and retest outcome
- `src/features/guided-session/GuidedSessionPage.tsx` — 4-test session flow, matched rehab result, and retest summary UI
- `src/features/anatomy-viewer/ViewerPanel.tsx` — explorer layout
- `src/features/anatomy-viewer/ShoulderScene.tsx` — current 3D prototype scene

### Viewer features currently implemented
- motion scrubber
- scene presets:
  - normal
  - restricted
  - compare
- layer toggles:
  - bones
  - rib cage / scapula
  - rotator cuff zone
  - outer body shape
  - pain / motion overlay
- orbit / zoom / pan camera controls
- in-code procedural textures for skin, bone, and muscle-like surfaces

## What is good enough already
- app structure exists
- diagnostic content exists
- viewer state model exists
- the scene now reads more like a body than a pile of detached primitives
- user can rotate, zoom, and pan the anatomy view

## What is still weak
- the anatomy is still a mock scene made from primitive geometry
- the procedural bitmap textures add surface variation but do **not** make it anatomically convincing
- scapula / clavicle / cuff relationships are only suggestive, not realistic
- motion is illustrative rather than biomechanically trustworthy
- compare mode is useful, but visually basic

## TODO / remaining work

### Highest-priority next step — realism
**Replace the current primitive + bitmap anatomy with actual anatomical assets or semi-realistic mesh-based anatomy.**

This should be treated as the strongest next implementation step, because the current bitmap-textured primitives are still not very impressive and do not deliver the level of anatomical realism the product wants.

Preferred direction:
1. source or build a clean upper-torso / shoulder mesh
2. source or build separate anatomical layers for:
   - skin / outer body surface
   - bones
   - scapula / clavicle / humerus emphasis
   - cuff / major muscle overlays
3. drive those assets from the existing Zustand viewer state
4. keep the current diagnostic modules, scene modes, and scrubber logic
5. only keep procedural textures as temporary fallback, not the final art direction

### Product / UX
- make the explorer copy tighter and more clinically legible
- add clearer on-canvas labels / hotspots
- improve compare mode so affected vs reference reads instantly
- connect each test directly to the matched rehab module in the scene UI

### Motion realism
- make each test animation more anatomically distinct
- tune scapular glide / humeral rotation relationships
- add cleaner restricted-vs-normal contrast
- eventually replace hand-authored transforms with mesh/rig-based animation clips

### Content
- enrich explanation copy for each restriction pattern
- add retest instructions and expected change heuristics
- add guardrails / disclaimers for pain, red flags, and when to seek care
- add a compact local-mechanism vs chain-mechanism card for each movement test
- audit whether the current drill pairings are actually the best first-pass options

### Technical
- split the heavy viewer bundle if load time becomes an issue
- add asset-loading pipeline for future glTF / texture maps
- separate scene config from rendering code once the anatomy assets mature

## Development

Install and run:

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```

## Current status summary

This repository is now a decent educational shell with a functioning viewer, but the anatomy visuals are still prototype-grade. The next serious milestone is not “more procedural detail” — it is **better source anatomy assets and more believable mesh-based rendering**.
