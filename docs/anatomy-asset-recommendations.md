# Anatomy asset recommendations for the 3D explorer

## Why this exists
The current `ShoulderScene` still relies on a procedural torso shell plus a few imported GLBs. It now reads more clearly, but the next real quality jump still depends on better source anatomy assets.

## Short recommendation
For the runtime app, standardize on `glTF/GLB` as the final delivery format.

For asset acquisition and authoring, prefer this ladder:
1. `FBX` or `OBJ` source files from a medically reviewed commercial library, then convert/optimize to `GLB` for the app.
2. Open-source `OBJ` / `STL` / `GLB` anatomy files for prototyping or isolated structures.
3. Avoid tools that only allow screenshots, presentations, or proprietary in-app viewing when the goal is a real interactive asset pipeline.

## Best-fit options researched

### 1) SciePro — strongest paid option for a serious realism pass
- Source: https://www.sciepro.com/3d-models
- FAQ: https://www.sciepro.com/faq
- Why it stands out:
  - medically reviewed
  - high-resolution and real-time variants
  - clean quad-based topology
  - explicitly supports native apps, Unity, Unreal, and WebGL environments
  - suitable for licensing only the structures needed instead of buying a whole-body pipeline if unnecessary
- Relevant formats called out by SciePro:
  - `FBX`
  - `OBJ`
  - other industry-standard formats on request
- Best use here:
  - replace the current torso shell with a real upper-torso surface
  - acquire cleaner scapula/clavicle/humerus + rotator cuff meshes with better volume and silhouette
  - keep a high-res master and derive optimized `GLB` runtime exports
- Recommendation: if budget exists, this is the best next step.

### 2) BodyParts3D — best open source fallback for bones and some structural anatomy
- Source repo: https://github.com/Kevin-Mattheus-Moerman/BodyParts3D
- Existing repo note: original BodyParts3D data is `OBJ`; this mirror converted much of it to `STL`
- Why it helps:
  - anatomically grounded open data
  - useful for scapula, clavicle, humerus, ribs, and region-specific structural work
  - already aligns with the project's current `useGLTF('/models/...')` flow after conversion
- Weak spots:
  - less polished than premium libraries
  - cleanup, retopo, shading, and coordinate alignment still required
  - not enough by itself for a premium outer-body result
- Best use here:
  - keep using it for bone truth and alignment reference
  - not as the final answer for skin-level realism

### 3) AnatomyTOOL / Open3DModel — good focused educational subsets, weaker for polished production runtime
- Source: https://anatomytool.org/open3dmodel-create
- Why it helps:
  - has upper-limb selection models and source files
  - useful when the educational goal is isolating a clean subset of shoulder structures
- Weak spots:
  - site explicitly says anatomical correctness is not guaranteed
  - not developed for 3D printing and would likely need refinement for broader production use
  - more useful as a teaching/reference source than as a premium app art source
- Best use here:
  - backup source for focused shoulder-region subsets or quick experiments

### 4) Human Reference Atlas (HRA) — interesting open GLB reference library, but not the best direct fit
- Source: https://humanatlas.io/3d-reference-library
- Why it helps:
  - open `GLB` assets
  - expert-approved organ references with ontology mapping
- Weak spots:
  - strongest on organ/reference anatomy, not shoulder-specific motion storytelling
  - less obviously suited to the shoulder explorer's muscle/bone educational UX
- Best use here:
  - reference material, not the main source for this feature

### 5) Complete Anatomy / 3D4Medical — good benchmark, poor asset-pipeline fit
- Source: https://3d4medical.com/
- Design process page: https://3d4medical.com/design
- Why it matters:
  - excellent benchmark for visual target and interaction quality
  - clearly invests in a custom real-time anatomy pipeline
- Weak spot:
  - this appears to be a proprietary platform, not a practical source of downloadable shoulder meshes for this app
  - useful for visual benchmarking, not as a realistic ingestion path
- Recommendation:
  - treat as reference inspiration, not an asset source

## Format recommendation

### Preferred runtime format: `GLB`
Use `GLB` for the app because it:
- fits the existing React Three Fiber loader path
- bundles mesh/material data cleanly
- is better suited to browser/runtime delivery than raw `OBJ`
- keeps the import side simpler than juggling separate mesh + material + texture files

### Preferred upstream/source formats: `FBX` or `OBJ`
Use these when buying or downloading source assets because they are common authoring/interchange formats and easier to clean in Blender before export.

### Use `STL` only as an intermediate fallback
`STL` is acceptable when the best available anatomy source is scan-derived bone geometry, but it is a weak final interchange format for textured interactive anatomy.

## Practical plan for this repo
1. Keep `GLB` as the runtime contract under `public/models/`.
2. If buying assets, prioritize a SciePro shoulder/upper-body package in `FBX` or `OBJ`.
3. Use Blender to:
   - isolate the right shoulder region
   - reduce topology for web runtime
   - preserve a higher-quality master file outside the app repo
   - export app-ready `GLB` files
4. Continue using BodyParts3D-derived geometry as a free alignment/reference fallback where premium coverage is missing.
5. Once better meshes exist, move more of the current procedural torso logic out of `ShoulderScene.tsx` and let Zustand continue to drive visibility/motion state.

## Final call
If the goal is a visibly better shoulder explorer rather than another incremental prototype pass:
- buy or license `FBX`/`OBJ` anatomy assets from a medically reviewed source
- convert them to optimized `GLB` for runtime
- keep open assets as fallback/reference, not the hero path
