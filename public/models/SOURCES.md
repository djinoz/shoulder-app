# Anatomy Model Sources

Place GLB files here. The app loads them via `useGLTF('/models/<filename>.glb')`.

## Expected files

| File | Content | Layer key |
|------|---------|-----------|
| `torso.glb` | Upper torso + ribcage surface | `skin`, `ribCage` |
| `scapula.glb` | Right scapula (with spine, acromion, coracoid) | `bones` |
| `clavicle.glb` | Right clavicle | `bones` |
| `humerus.glb` | Right humerus (head, tubercles, shaft) | `bones` |
| `supraspinatus.glb` | Supraspinatus muscle | `supraspinatus` |
| `infraspinatus.glb` | Infraspinatus muscle | `infraspinatus` |
| `teres_minor.glb` | Teres minor muscle | `teresMinor` |
| `subscapularis.glb` | Subscapularis muscle | `subscapularis` |

## Recommended free sources

### 1. BodyParts3D (best for bones — anatomically verified)
- Repo: https://github.com/Kevin-Mattheus-Moerman/BodyParts3D
- Format: OBJ → convert to GLB with Blender (File > Export > glTF 2.0)
- License: CC-BY-SA 2.1 Japan — attribute as:
  "BodyParts3D, © The Database Center for Life Science, CC-BY-SA 2.1 Japan"
- Has: scapula, clavicle, humerus, ribcage, individual muscles

### 2. Sketchfab — University of Dundee CAHID (best for shoulder joint)
- Shoulder joint: https://sketchfab.com/3d-models/shoulder-joint-94489e01f40548b5a0b4f0a6477c36a7
- Rotator cuff: https://sketchfab.com/3d-models/rotator-cuff-87a5c9b6edfe49fdaf2b1711a10af622
- License: CC-BY-SA 4.0 — requires attribution
- Download as GLB directly from Sketchfab (free account required)

### 3. embodi3D (CT-scan-derived bones)
- Arm skeleton (scapula + clavicle + humerus): https://www.embodi3d.com/files/file/65741-3d-model-of-arm-skeleton-with-clavicle-scapula-and-hand-anatomy/
- Format: STL → convert to GLB with Blender
- License: varies per model, check before use

## OBJ/STL → GLB conversion

Option A (Blender, recommended):
1. File > Import > Wavefront OBJ (or STL)
2. Check scale, apply transformations
3. File > Export > glTF 2.0, set format to GLB

Option B (online, no install):
- https://www.gltf.report/ — drag-drop OBJ/STL, exports GLB

## Coordinate alignment notes

Models need to be aligned to match the scene coordinate system:
- Scene Y = up
- Scene Z = forward/anterior
- Right shoulder: arm extends in +X direction
- GH joint centre should be at approximately world [0.90, 0.82, -0.02]
  (AnatomyPose group is offset [0, -0.62, 0] from scene root)

Use Blender to rotate/scale models before export.
