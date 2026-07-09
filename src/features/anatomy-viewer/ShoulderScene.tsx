import { Canvas, type ThreeEvent, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls, PerspectiveCamera, useGLTF } from '@react-three/drei'
import { Suspense, useCallback, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Color, Group, Mesh } from 'three'
import { motionTests } from '../../content/movementTests'
import { LAYER_LABELS } from './layerMetadata'
import type { LayerKey } from '../../state/viewerStore'
import { useViewerStore } from '../../state/viewerStore'

// ─── Tissue colours ───────────────────────────────────────────────────────────

const C = {
  bone: '#f2eeea',
  cartilage: '#c8d8ea',
  skin: '#c8987a',
  skinShade: '#b07e66',
  rib: '#7f96aa',
  supraspinatus:  '#e08060',
  infraspinatus:  '#d06090',
  teresMinor:     '#8060c8',
  subscapularis:  '#40a0c8',
}

const STERNUM_COMPONENTS = ['Manubrium', 'Sternum body', 'Xiphoid process'] as const
const RIGHT_RIB_COMPONENTS = Array.from({ length: 12 }, (_, index) => `Right rib ${index + 1}`)
const LEFT_RIB_COMPONENTS = Array.from({ length: 12 }, (_, index) => `Left rib ${index + 1}`)

type SelectableLayerKey = Exclude<LayerKey, 'skin' | 'overlay'>

type StructureDefinition = {
  name: string
  layerKey: SelectableLayerKey
}

function defineStructure(name: string, layerKey: SelectableLayerKey): StructureDefinition {
  return { name, layerKey }
}

const BONE_STRUCTURES = [
  defineStructure('Scapula', 'bones'),
  defineStructure('Clavicle', 'bones'),
  defineStructure('Humerus', 'bones'),
] as const

const RIB_CAGE_STRUCTURES = [
  ...STERNUM_COMPONENTS.map((name) => defineStructure(name, 'ribCage')),
  ...RIGHT_RIB_COMPONENTS.map((name) => defineStructure(name, 'ribCage')),
  ...LEFT_RIB_COMPONENTS.map((name) => defineStructure(name, 'ribCage')),
] as const

const ROTATOR_CUFF_STRUCTURES = [
  defineStructure('Supraspinatus', 'supraspinatus'),
  defineStructure('Infraspinatus', 'infraspinatus'),
  defineStructure('Teres minor', 'teresMinor'),
  defineStructure('Subscapularis', 'subscapularis'),
] as const

const STRUCTURE_DEFINITIONS = [
  ...BONE_STRUCTURES,
  ...RIB_CAGE_STRUCTURES,
  ...ROTATOR_CUFF_STRUCTURES,
] as const

const DRAG_SELECT_THRESHOLD = 8

function getVisibleComponentNames(layers: ReturnType<typeof useViewerStore.getState>['layers']) {
  return STRUCTURE_DEFINITIONS.flatMap((structure) => (
    layers[structure.layerKey] ? structure.name : []
  ))
}

type SceneSelection =
  | {
    kind: 'structure'
    name: string
    layerKey: SelectableLayerKey
  }
  | {
    kind: 'stress-zone'
    title: string
    detail: string
  }

type SelectStructure = (selection: SceneSelection) => void

function toStructureSelection(structure: StructureDefinition): SceneSelection {
  return {
    kind: 'structure',
    name: structure.name,
    layerKey: structure.layerKey,
  }
}

function createStructurePointerHandler(structure: StructureDefinition, onStructureSelect: SelectStructure) {
  return (event: ThreeEvent<PointerEvent>) => {
    if (event.delta > DRAG_SELECT_THRESHOLD) {
      return
    }

    event.stopPropagation()
    onStructureSelect(toStructureSelection(structure))
  }
}

function createStressZonePointerHandler(selection: SceneSelection, onStructureSelect: SelectStructure) {
  return (event: ThreeEvent<PointerEvent>) => {
    if (event.delta > DRAG_SELECT_THRESHOLD) {
      return
    }

    event.stopPropagation()
    onStructureSelect(selection)
  }
}

// Preload all anatomy GLBs
useGLTF.preload('/models/scapula_r.glb')
useGLTF.preload('/models/clavicle_r.glb')
useGLTF.preload('/models/humerus_r.glb')
useGLTF.preload('/models/supraspinatus_r.glb')
useGLTF.preload('/models/infraspinatus_r.glb')
useGLTF.preload('/models/teres_minor_r.glb')
useGLTF.preload('/models/subscapularis_r.glb')
// Rib cage — BodyParts3D FMA models (same coordinate space as shoulder bones)
useGLTF.preload('/models/manubrium.glb')
useGLTF.preload('/models/sternum_body.glb')
useGLTF.preload('/models/xiphoid_process.glb')
for (let i = 1; i <= 12; i++) {
  useGLTF.preload(`/models/rib_${String(i).padStart(2, '0')}_r.glb`)
}

// Scratch objects — allocated once, reused every frame to avoid GC
const _sv = new THREE.Vector3()
const _se = new THREE.Euler()

// ─── GLB geometry hook ────────────────────────────────────────────────────────

function useBoneGeo(url: string, smooth = false): THREE.BufferGeometry | null {
  const { scene } = useGLTF(url)
  return useMemo(() => {
    let geo: THREE.BufferGeometry | null = null
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !geo) geo = (o as THREE.Mesh).geometry
    })
    if (geo && smooth) {
      geo = (geo as THREE.BufferGeometry).clone()
      ;(geo as THREE.BufferGeometry).computeVertexNormals()
    }
    return geo
  }, [scene, smooth])
}

// ─── Motion profiles ──────────────────────────────────────────────────────────

type MotionProfile = {
  humerusZ: number
  humerusX: number
  humerusY: number
  scapulaX: number
  scapulaY: number
  scapulaYaw: number
  scapUpRot: number
  clavicleZ: number
  forearmX: number
  forearmZ: number
  overlayColor: string
  primaryMuscle: 'supraspinatus' | 'infraspinatus' | 'teresMinor' | 'subscapularis'
  label: string
}

const MOTION_PROFILES: Record<string, MotionProfile> = {
  er90: {
    humerusZ: 1.40, humerusX: 0.10, humerusY: 1.22,
    scapulaX: 0.08, scapulaY: 0.06, scapulaYaw: -0.16,
    scapUpRot: 0.70, clavicleZ: 0.22,
    forearmX: 0.52, forearmZ: 0.06,
    overlayColor: '#ffac7d',
    primaryMuscle: 'supraspinatus',
    label: 'External rotation at 90°',
  },
  erside: {
    humerusZ: 0.08, humerusX: 0.08, humerusY: 1.05,
    scapulaX: 0.02, scapulaY: 0.02, scapulaYaw: -0.10,
    scapUpRot: 0.06, clavicleZ: 0.04,
    forearmX: 0.28, forearmZ: 0.04,
    overlayColor: '#7dcfff',
    primaryMuscle: 'infraspinatus',
    label: 'External rotation at side',
  },
  hadd: {
    humerusZ: 0.10, humerusX: 0.06, humerusY: 1.38,
    scapulaX: 0.16, scapulaY: 0.02, scapulaYaw: -0.42,
    scapUpRot: 0.28, clavicleZ: -0.06,
    forearmX: 0.12, forearmZ: -0.10,
    overlayColor: '#9fdf8b',
    primaryMuscle: 'infraspinatus',
    label: 'Horizontal adduction',
  },
  'hand-behind-back': {
    humerusZ: -0.34, humerusX: -0.04, humerusY: -1.20,
    scapulaX: 0.08, scapulaY: -0.10, scapulaYaw: 0.24,
    scapUpRot: -0.14, clavicleZ: -0.08,
    forearmX: -0.22, forearmZ: -0.16,
    overlayColor: '#ff94c2',
    primaryMuscle: 'subscapularis',
    label: 'Hand behind back',
  },
}

// ─── Offset constants ─────────────────────────────────────────────────────────
// BP3D_OFFSET: maps BodyParts3D model-space coords into AnatomyPose (rootRef) space.
// GH centre in model space ≈ (0.783, 6.097, 0.309) → AnatomyPose (0.903, 1.437, -0.021)
const BP3D_OFFSET: [number, number, number] = [0.12, -4.66, -0.33]

// Vector from GH joint to the group origin when group is at BP3D_OFFSET.
// Used to orbit the scapula complex around the GH pivot in useFrame.
const GH_TO_ORIGIN: [number, number, number] = [
  BP3D_OFFSET[0] - (BP3D_OFFSET[0] + 0.783),   // -0.783
  BP3D_OFFSET[1] - (BP3D_OFFSET[1] + 6.097),   // -6.097
  BP3D_OFFSET[2] - (BP3D_OFFSET[2] + 0.309),   // -0.309
]

// Local offsets for bones placed inside their pivot refs.
// Formula: BP3D_OFFSET - ref.restPosition
const HUMERUS_LOCAL: [number, number, number] = [
  BP3D_OFFSET[0] - 0.90,   // -0.78
  BP3D_OFFSET[1] - 1.44,   // -6.10
  BP3D_OFFSET[2] - (-0.02),// -0.31
]
const CLAVICLE_LOCAL: [number, number, number] = [
  BP3D_OFFSET[0] - 0.18,   // -0.06
  BP3D_OFFSET[1] - 1.52,   // -6.18
  BP3D_OFFSET[2] - 0.08,   // -0.41
]

// ─── Body / motion components ─────────────────────────────────────────────────

function TorsoShell({ opacity }: { opacity: number }) {
  const shellMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: C.skin,
    transparent: true,
    opacity,
    depthWrite: false,
    roughness: 0.86,
    metalness: 0.02,
    clearcoat: 0.12,
    clearcoatRoughness: 0.9,
    sheen: 0.2,
    sheenColor: new THREE.Color('#f7c1aa'),
    side: THREE.DoubleSide,
  }), [opacity])

  const shadeMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: C.skinShade,
    transparent: true,
    opacity: opacity * 0.96,
    depthWrite: false,
    roughness: 0.92,
    metalness: 0.01,
    clearcoat: 0.08,
    clearcoatRoughness: 0.95,
  }), [opacity])

  return (
    <group>
      <mesh position={[0.02, 1.14, -0.02]} scale={[0.86, 1.18, 0.64]} material={shellMat}>
        <sphereGeometry args={[0.58, 36, 28]} />
      </mesh>
      <mesh position={[0.02, 1.42, 0.12]} scale={[0.94, 0.78, 0.74]} material={shellMat}>
        <sphereGeometry args={[0.48, 30, 24]} />
      </mesh>
      <mesh position={[-0.06, 1.34, -0.18]} scale={[0.82, 0.72, 0.56]} material={shadeMat}>
        <sphereGeometry args={[0.44, 24, 22]} />
      </mesh>
      <mesh position={[0.06, 1.56, 0.08]} rotation={[0.18, 0, Math.PI / 2]} material={shadeMat}>
        <capsuleGeometry args={[0.14, 0.76, 12, 20]} />
      </mesh>
      <mesh position={[-0.40, 1.50, -0.02]} scale={[0.28, 0.26, 0.28]} material={shadeMat}>
        <sphereGeometry args={[0.5, 22, 20]} />
      </mesh>
      <mesh position={[-0.40, 1.15, -0.02]} rotation={[0.02, 0, -0.06]} material={shellMat}>
        <capsuleGeometry args={[0.10, 0.64, 12, 16]} />
      </mesh>
      <mesh position={[0.38, 1.51, 0.02]} scale={[0.32, 0.29, 0.30]} material={shadeMat}>
        <sphereGeometry args={[0.5, 22, 20]} />
      </mesh>
      <mesh position={[0.02, 1.86, 0.00]} rotation={[0.02, 0, 0.06]} material={shellMat}>
        <capsuleGeometry args={[0.11, 0.28, 12, 16]} />
      </mesh>
      <mesh position={[0, 2.18, 0.03]} scale={[0.34, 0.42, 0.34]}>
        <sphereGeometry args={[0.55, 24, 24]} />
        <primitive object={shadeMat} attach="material" />
      </mesh>
    </group>
  )
}

function RibCageLayer({ opacity, onStructureSelect }: { opacity: number; onStructureSelect: SelectStructure }) {
  // Sternum — 3 parts, midline, same BP3D coordinate space
  const manubriumGeo   = useBoneGeo('/models/manubrium.glb')
  const sternumBodyGeo = useBoneGeo('/models/sternum_body.glb')
  const xiphoidGeo     = useBoneGeo('/models/xiphoid_process.glb')
  // Right ribs 1–12 — smooth=true computes vertex normals for smooth shading
  const rib01Geo = useBoneGeo('/models/rib_01_r.glb', true)
  const rib02Geo = useBoneGeo('/models/rib_02_r.glb', true)
  const rib03Geo = useBoneGeo('/models/rib_03_r.glb', true)
  const rib04Geo = useBoneGeo('/models/rib_04_r.glb', true)
  const rib05Geo = useBoneGeo('/models/rib_05_r.glb', true)
  const rib06Geo = useBoneGeo('/models/rib_06_r.glb', true)
  const rib07Geo = useBoneGeo('/models/rib_07_r.glb', true)
  const rib08Geo = useBoneGeo('/models/rib_08_r.glb', true)
  const rib09Geo = useBoneGeo('/models/rib_09_r.glb', true)
  const rib10Geo = useBoneGeo('/models/rib_10_r.glb', true)
  const rib11Geo = useBoneGeo('/models/rib_11_r.glb', true)
  const rib12Geo = useBoneGeo('/models/rib_12_r.glb', true)

  // The outer group has scale.x = -S (negative determinant → face winding inverted).
  // Right ribs + sternum: use BackSide so the outer surface is rendered despite inverted normals.
  // Left mirror group has an additional scale.x = -1, so net X = +S (positive) → normals correct → FrontSide.
  const ribMatRight = useMemo(() => new THREE.MeshStandardMaterial({
    color: C.rib, roughness: 0.72, metalness: 0.02,
    transparent: true, opacity, side: THREE.BackSide,
    depthWrite: false,
  }), [opacity])

  const ribMatLeft = useMemo(() => new THREE.MeshStandardMaterial({
    color: C.rib, roughness: 0.72, metalness: 0.02,
    transparent: true, opacity, side: THREE.FrontSide,
    depthWrite: false,
  }), [opacity])

  const sternumMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: C.bone, roughness: 0.62, metalness: 0.02,
    transparent: true, opacity: Math.min(1, opacity * 1.4), side: THREE.BackSide,
    depthWrite: false,
  }), [opacity])

  const ribGeos = [
    rib01Geo, rib02Geo, rib03Geo, rib04Geo, rib05Geo, rib06Geo,
    rib07Geo, rib08Geo, rib09Geo, rib10Geo, rib11Geo, rib12Geo,
  ]
  const [manubrium, sternumBody, xiphoid, ...ribStructures] = RIB_CAGE_STRUCTURES
  const rightRibStructures = ribStructures.slice(0, 12)
  const leftRibStructures = ribStructures.slice(12)

  // BodyParts3D STL files use a Z-up, mm, radiological-X coordinate system.
  // The existing shoulder GLBs use Y-up with ~200 mm per unit and anatomical-X
  // (right side = +X). The transform to reconcile them is:
  //   GLB_X = –STL_X / 200   (radiological X negated → anatomical X)
  //   GLB_Y =  STL_Z / 200   (Z-up → Y-up)
  //   GLB_Z = –STL_Y / 200   (posterior = negative Y → negative Z)
  //
  // In Three.js TRS order (T * R * S), this is:
  //   scale  = [–1/200,  1/200, 1/200]
  //   rotate = Rx(–π/2)        (swaps Y↔Z and negates new Z)
  //   translate = BP3D_OFFSET  (same offset used by all shoulder GLBs)
  //
  // DoubleSide is required because the negative X scale inverts face winding
  // on the right-side ribs; DoubleSide renders both faces regardless.
  const S = 1 / 200

  return (
    <group position={BP3D_OFFSET} scale={[-S, S, S]} rotation={[-Math.PI / 2, 0, 0]}>
      {/* Sternum — on the midline (STL X ≈ 0); not mirrored */}
      {manubriumGeo && (
        <mesh geometry={manubriumGeo} material={sternumMat} onPointerUp={createStructurePointerHandler(manubrium, onStructureSelect)} />
      )}
      {sternumBodyGeo && (
        <mesh geometry={sternumBodyGeo} material={sternumMat} onPointerUp={createStructurePointerHandler(sternumBody, onStructureSelect)} />
      )}
      {xiphoidGeo && (
        <mesh geometry={xiphoidGeo} material={sternumMat} onPointerUp={createStructurePointerHandler(xiphoid, onStructureSelect)} />
      )}

      {/* Right-side ribs — BackSide because parent scale.x<0 inverts normals */}
      {ribGeos.map((geo, i) => geo && (
        <mesh
          key={`right-rib-${i + 1}`}
          geometry={geo}
          material={ribMatRight}
          onPointerUp={createStructurePointerHandler(rightRibStructures[i], onStructureSelect)}
        />
      ))}

      {/* Left-side ribs — extra scale.x=-1 cancels the parent inversion → FrontSide */}
      <group scale={[-1, 1, 1]}>
        {ribGeos.map((geo, i) => geo && (
          <mesh
            key={`left-rib-${i + 1}`}
            geometry={geo}
            material={ribMatLeft}
            onPointerUp={createStructurePointerHandler(leftRibStructures[i], onStructureSelect)}
          />
        ))}
      </group>
    </group>
  )
}

function ArmSkin({ opacity }: { opacity: number }) {
  return (
    <group>
      <mesh position={[0, -0.02, 0.02]} scale={[0.52, 0.50, 0.54]}>
        <sphereGeometry args={[0.52, 20, 20]} />
        <meshStandardMaterial color={C.skinShade} transparent opacity={opacity} roughness={0.96} />
      </mesh>
      <mesh position={[0.02, -0.72, 0.02]} rotation={[0.04, 0, 0.04]}>
        <capsuleGeometry args={[0.18, 1.08, 12, 18]} />
        <meshStandardMaterial color={C.skin} transparent opacity={opacity} roughness={0.96} />
      </mesh>
    </group>
  )
}

function ForearmSkin({ opacity }: { opacity: number }) {
  return (
    <group>
      <mesh position={[0, -0.42, 0.02]} rotation={[0.02, 0, -0.10]}>
        <capsuleGeometry args={[0.13, 0.84, 12, 16]} />
        <meshStandardMaterial color={C.skin} transparent opacity={opacity} roughness={0.96} />
      </mesh>
      <mesh position={[0.06, -1.00, 0.03]} scale={[0.17, 0.18, 0.12]}>
        <sphereGeometry args={[0.5, 18, 18]} />
        <meshStandardMaterial color={C.skinShade} transparent opacity={opacity} roughness={0.96} />
      </mesh>
    </group>
  )
}

// ─── Main anatomy pose ────────────────────────────────────────────────────────

type AnatomyPoseVariant = 'primary' | 'compareReference'

type AnatomyPoseProps = {
  variant?: AnatomyPoseVariant
  isolatedCompare?: boolean
  onStructureSelect: SelectStructure
}

function AnatomyPose({ variant = 'primary', isolatedCompare = false, onStructureSelect }: AnatomyPoseProps) {
  const rootRef       = useRef<Group>(null)
  const scapulaRef    = useRef<Group>(null)
  const clavicleRef   = useRef<Group>(null)
  const humerusRef    = useRef<Group>(null)
  const forearmRef    = useRef<Group>(null)
  const glbScapRef    = useRef<Group>(null)   // scapula + muscles GLB complex
  const overlayRef    = useRef<Mesh>(null)

  const { selectedTestId, motionValue, sceneMode, layers } = useViewerStore()
  const profile  = MOTION_PROFILES[selectedTestId]
  const selectedTest = motionTests.find((test) => test.id === selectedTestId) ?? motionTests[0]
  const progress = motionValue / 100
  const isCompareReference = variant === 'compareReference'
  const restrictedProgress = progress * 0.58
  const scaled = sceneMode === 'compare'
    ? (isCompareReference ? progress : restrictedProgress)
    : sceneMode === 'restricted'
      ? restrictedProgress
      : progress

  const skinOpacity = sceneMode === 'compare'
    ? (isCompareReference ? 0.10 : 0.20)
    : 0.24
  const ribOpacity = sceneMode === 'compare'
    ? (isCompareReference ? 0.14 : 0.18)
    : 0.20
  const boneOpacity = sceneMode === 'compare'
    ? (isCompareReference ? 0.38 : 0.96)
    : 1
  const muscleOpacity = sceneMode === 'compare'
    ? (isCompareReference ? 0.28 : 0.9)
    : 1
  // ── GLB geometries ────────────────────────────────────────────────────────
  const scapulaGeo       = useBoneGeo('/models/scapula_r.glb')
  const clavicleGeo      = useBoneGeo('/models/clavicle_r.glb')
  const humerusGeo       = useBoneGeo('/models/humerus_r.glb')
  const supraspinatusGeo = useBoneGeo('/models/supraspinatus_r.glb')
  const infraspinatusGeo = useBoneGeo('/models/infraspinatus_r.glb')
  const teresMinorGeo    = useBoneGeo('/models/teres_minor_r.glb')
  const subscapularisGeo = useBoneGeo('/models/subscapularis_r.glb')

  // ── Materials ─────────────────────────────────────────────────────────────
  const boneMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: C.bone, roughness: 0.62, metalness: 0.02,
    transparent: boneOpacity < 1,
    opacity: boneOpacity,
  }), [boneOpacity])

  const cuffMats = useMemo(() => ({
    supraspinatus:  new THREE.MeshStandardMaterial({ color: C.supraspinatus, roughness: 0.80, transparent: muscleOpacity < 1, opacity: muscleOpacity }),
    infraspinatus:  new THREE.MeshStandardMaterial({ color: C.infraspinatus, roughness: 0.80, transparent: muscleOpacity < 1, opacity: muscleOpacity }),
    teresMinor:     new THREE.MeshStandardMaterial({ color: C.teresMinor,    roughness: 0.80, transparent: muscleOpacity < 1, opacity: muscleOpacity }),
    subscapularis:  new THREE.MeshStandardMaterial({ color: C.subscapularis, roughness: 0.80, transparent: muscleOpacity < 1, opacity: muscleOpacity }),
  }), [muscleOpacity])

  // Highlight the primary stressed muscle for the active test
  useMemo(() => {
    const primary = profile.primaryMuscle
    for (const [key, mat] of Object.entries(cuffMats) as [keyof typeof cuffMats, THREE.MeshStandardMaterial][]) {
      const isPrimary = key === primary
      mat.emissive.set(isPrimary ? cuffMats[key].color : new THREE.Color(0))
      mat.emissiveIntensity = isPrimary ? (isCompareReference ? 0.14 : 0.30) : 0.0
      mat.opacity = isPrimary
        ? Math.max(muscleOpacity, isCompareReference ? 0.34 : 0.92)
        : Math.max(muscleOpacity * 0.78, isCompareReference ? 0.18 : 0.74)
      mat.transparent = mat.opacity < 0.99
    }
  }, [profile.primaryMuscle, cuffMats, isCompareReference, muscleOpacity])

  const overlayColor = useMemo(() => new Color(profile.overlayColor), [profile.overlayColor])
  const stressZoneSelection = useMemo<SceneSelection>(() => ({
    kind: 'stress-zone',
    title: `Stress zone: ${selectedTest.title}`,
    detail: `Primary load focus: ${selectedTest.targetRegionLabel}. ${selectedTest.overlayNotes[0]}.`,
  }), [selectedTest])

  useFrame(() => {
    if (!rootRef.current || !scapulaRef.current || !clavicleRef.current
      || !humerusRef.current || !forearmRef.current) return

    rootRef.current.position.x = sceneMode === 'compare' && !isolatedCompare
      ? (isCompareReference ? 1.18 : -1.18)
      : 0

    // Scapulothoracic motion (empty pivot, kept for reference / future use)
    scapulaRef.current.rotation.z = 0.50 - profile.scapUpRot * scaled
    scapulaRef.current.rotation.y = profile.scapulaYaw * scaled
    scapulaRef.current.position.x = -0.34 + profile.scapulaX * scaled
    scapulaRef.current.position.y =  1.18 + profile.scapulaY * scaled

    // Clavicle elevation at SC joint (geometry lives inside this ref)
    clavicleRef.current.rotation.z = profile.clavicleZ * scaled
    clavicleRef.current.rotation.y = 0.04 * scaled

    // Glenohumeral motion (humerus GLB lives inside this ref)
    humerusRef.current.rotation.z = profile.humerusZ * scaled
    humerusRef.current.rotation.x = profile.humerusX * scaled
    humerusRef.current.rotation.y = profile.humerusY * scaled

    forearmRef.current.rotation.x = profile.forearmX * scaled
    forearmRef.current.rotation.z = profile.forearmZ * scaled

    // Scapula complex GLB — orbits around the GH joint (scapulohumeral rhythm)
    if (glbScapRef.current) {
      const upRot = -profile.scapUpRot * scaled
      const yaw   =  profile.scapulaYaw * scaled

      // GH joint position in rootRef space (including ST translation)
      const ghX = BP3D_OFFSET[0] + 0.783 + profile.scapulaX * scaled
      const ghY = BP3D_OFFSET[1] + 6.097 + profile.scapulaY * scaled
      const ghZ = BP3D_OFFSET[2] + 0.309

      // Rotate the vector from GH to group origin
      _sv.set(...GH_TO_ORIGIN)
      _se.set(0, yaw, upRot)
      _sv.applyEuler(_se)

      glbScapRef.current.position.set(ghX + _sv.x, ghY + _sv.y, ghZ + _sv.z)
      glbScapRef.current.rotation.set(0, yaw, upRot)
    }

    if (overlayRef.current) {
      overlayRef.current.scale.set(1 + progress * 0.20, 1 + progress * 0.10, 1)
      overlayRef.current.position.x = 0.92 + profile.scapulaX * 0.28 * scaled
      overlayRef.current.position.y = 1.38 + profile.scapulaY * 0.32 * scaled
    }
  })

  return (
    <group ref={rootRef} position={[0, -0.62, 0]}>
      {/* Body silhouette — ghost opacity so anatomy shows through */}
      {layers.skin && <TorsoShell opacity={skinOpacity} />}
      {layers.ribCage && <RibCageLayer opacity={ribOpacity} onStructureSelect={onStructureSelect} />}

      {/* ── Scapula complex: scapula bone + all 4 cuff muscles ──────────────
          Group orbits the GH joint so upward rotation & protraction animate
          correctly with the 2:1 scapulohumeral rhythm. */}
      <group ref={glbScapRef} position={BP3D_OFFSET}>
        {layers.bones && scapulaGeo && (
          <mesh geometry={scapulaGeo} material={boneMat} onPointerUp={createStructurePointerHandler(BONE_STRUCTURES[0], onStructureSelect)} />
        )}
        {layers.supraspinatus && supraspinatusGeo && (
          <mesh geometry={supraspinatusGeo} material={cuffMats.supraspinatus} onPointerUp={createStructurePointerHandler(ROTATOR_CUFF_STRUCTURES[0], onStructureSelect)} />
        )}
        {layers.infraspinatus && infraspinatusGeo && (
          <mesh geometry={infraspinatusGeo} material={cuffMats.infraspinatus} onPointerUp={createStructurePointerHandler(ROTATOR_CUFF_STRUCTURES[1], onStructureSelect)} />
        )}
        {layers.teresMinor && teresMinorGeo && (
          <mesh geometry={teresMinorGeo} material={cuffMats.teresMinor} onPointerUp={createStructurePointerHandler(ROTATOR_CUFF_STRUCTURES[2], onStructureSelect)} />
        )}
        {layers.subscapularis && subscapularisGeo && (
          <mesh geometry={subscapularisGeo} material={cuffMats.subscapularis} onPointerUp={createStructurePointerHandler(ROTATOR_CUFF_STRUCTURES[3], onStructureSelect)} />
        )}
      </group>

      {/* Scapulothoracic empty pivot — kept for any future procedural overlays */}
      <group ref={scapulaRef} position={[-0.34, 1.18, -0.22]} rotation={[0.06, 0, 0.50]} />

      {/* ── Clavicle: pivots at SC joint ─────────────────────────────────── */}
      <group ref={clavicleRef} position={[0.18, 1.52, 0.08]}>
        {layers.bones && clavicleGeo && (
          <mesh geometry={clavicleGeo} material={boneMat} position={CLAVICLE_LOCAL} onPointerUp={createStructurePointerHandler(BONE_STRUCTURES[1], onStructureSelect)} />
        )}
      </group>

      {/* ── Humerus: pivots at GH joint ──────────────────────────────────── */}
      <group ref={humerusRef} position={[0.90, 1.44, -0.02]}>
        {layers.bones && humerusGeo && (
          <mesh geometry={humerusGeo} material={boneMat} position={HUMERUS_LOCAL} onPointerUp={createStructurePointerHandler(BONE_STRUCTURES[2], onStructureSelect)} />
        )}
        {layers.skin && <ArmSkin opacity={skinOpacity} />}
        <group ref={forearmRef} position={[0.04, -1.58, 0.02]}>
          {layers.skin && <ForearmSkin opacity={skinOpacity} />}
        </group>
      </group>

      {/* Stress zone */}
      {!isCompareReference && layers.overlay && (
        <mesh
          ref={overlayRef}
          position={[0.92, 1.38, 0.22]}
          rotation={[Math.PI / 2, 0, 0.16]}
          onPointerUp={createStressZonePointerHandler(stressZoneSelection, onStructureSelect)}
        >
          <torusGeometry args={[0.18, 0.036, 14, 40]} />
          <meshStandardMaterial
            color={overlayColor} emissive={overlayColor}
            emissiveIntensity={0.32} transparent opacity={0.75}
          />
        </mesh>
      )}
    </group>
  )
}

// ─── Scene root ───────────────────────────────────────────────────────────────

type ShoulderSceneProps = {
  variant?: AnatomyPoseVariant
  isolatedCompare?: boolean
  className?: string
}

export function ShoulderScene({ variant = 'primary', isolatedCompare = false, className }: ShoulderSceneProps) {
  const layers = useViewerStore((state) => state.layers)
  const [selectedStructure, setSelectedStructure] = useState<SceneSelection | null>(null)

  const visibleComponentNames = useMemo(() => getVisibleComponentNames(layers), [layers])
  const activeSelection = useMemo(() => {
    if (!selectedStructure) {
      return null
    }

    if (selectedStructure.kind === 'structure') {
      return visibleComponentNames.includes(selectedStructure.name)
        ? selectedStructure
        : null
    }

    return layers.overlay && variant !== 'compareReference'
      ? selectedStructure
      : null
  }, [layers.overlay, selectedStructure, variant, visibleComponentNames])

  const handleStructureSelect = useCallback((selection: SceneSelection) => {
    setSelectedStructure(selection)
  }, [])

  return (
    <div className={className ?? 'canvas-shell'}>
      <Canvas onPointerMissed={() => setSelectedStructure(null)}>
        <color attach="background" args={['#07111f']} />
        <PerspectiveCamera makeDefault position={[0.26, 1.58, 5.4]} fov={34} />
        <fog attach="fog" args={['#07111f', 6.4, 11.8]} />
        <ambientLight intensity={0.78} />
        <hemisphereLight args={['#d8e7ff', '#08101b', 1.05]} />
        <directionalLight position={[3.4, 5.8, 4.6]} intensity={2.1} color="#fff6ea" castShadow />
        <directionalLight position={[-3.8, 2.8, 2.4]} intensity={0.72} color="#7cc4ff" />
        <pointLight position={[1.3, 2.0, 3.0]} intensity={0.52} color="#ffd7c3" />
        <pointLight position={[0.7, 1.4, -3.4]} intensity={0.34} color="#8bb9ff" />
        <Suspense fallback={null}>
          <AnatomyPose variant={variant} isolatedCompare={isolatedCompare} onStructureSelect={handleStructureSelect} />
        </Suspense>
        <ContactShadows position={[0, -0.95, 0]} opacity={0.42} blur={2.2} scale={6.8} far={2.4} />
        <OrbitControls
          enablePan
          panSpeed={0.9}
          screenSpacePanning
          target={[0.45, 0.92, 0]}
          minDistance={3.6}
          maxDistance={8.4}
        />
      </Canvas>
      <div className="scene-hit-label" aria-live="polite">
        {activeSelection ? (
          activeSelection.kind === 'structure' ? (
            <>
              <span className="scene-hit-label__title">Selected structure: {activeSelection.name}</span>
              <span className="scene-hit-label__detail">
                Visible filter: {LAYER_LABELS[activeSelection.layerKey]}. Drag to orbit; tap or click to identify visible anatomy.
              </span>
            </>
          ) : (
            <>
              <span className="scene-hit-label__title">{activeSelection.title}</span>
              <span className="scene-hit-label__detail">{activeSelection.detail}</span>
            </>
          )
        ) : 'Tap or click a visible structure to identify it. Drag to orbit and pinch or scroll to zoom.'}
      </div>
    </div>
  )
}
