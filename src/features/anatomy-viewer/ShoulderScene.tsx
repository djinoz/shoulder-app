import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, useGLTF } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Color, Group, Mesh } from 'three'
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
  const profile = useMemo(() => [
    new THREE.Vector2(0.20, 0.08),
    new THREE.Vector2(0.26, 0.36),
    new THREE.Vector2(0.25, 0.62),
    new THREE.Vector2(0.20, 0.82),
    new THREE.Vector2(0.23, 1.02),
    new THREE.Vector2(0.30, 1.24),
    new THREE.Vector2(0.34, 1.46),
    new THREE.Vector2(0.32, 1.62),
    new THREE.Vector2(0.24, 1.76),
    new THREE.Vector2(0.13, 1.86),
    new THREE.Vector2(0.10, 2.00),
  ], [])

  return (
    <group>
      <mesh scale={[1.0, 1.0, 0.60]}>
        <latheGeometry args={[profile, 32]} />
        <meshStandardMaterial color={C.skin} transparent opacity={opacity}
          roughness={0.94} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 2.28, 0.04]} scale={[0.34, 0.42, 0.34]}>
        <sphereGeometry args={[0.55, 24, 24]} />
        <meshStandardMaterial color={C.skin} transparent opacity={opacity * 0.96} roughness={0.96} />
      </mesh>
    </group>
  )
}

function RibCageLayer({ opacity }: { opacity: number }) {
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
  }), [opacity])

  const ribMatLeft = useMemo(() => new THREE.MeshStandardMaterial({
    color: C.rib, roughness: 0.72, metalness: 0.02,
    transparent: true, opacity, side: THREE.FrontSide,
  }), [opacity])

  const sternumMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: C.bone, roughness: 0.62, metalness: 0.02,
    transparent: true, opacity: Math.min(1, opacity * 1.4), side: THREE.BackSide,
  }), [opacity])

  const ribGeos = [
    rib01Geo, rib02Geo, rib03Geo, rib04Geo, rib05Geo, rib06Geo,
    rib07Geo, rib08Geo, rib09Geo, rib10Geo, rib11Geo, rib12Geo,
  ]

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
      {manubriumGeo   && <mesh geometry={manubriumGeo}   material={sternumMat} />}
      {sternumBodyGeo && <mesh geometry={sternumBodyGeo} material={sternumMat} />}
      {xiphoidGeo     && <mesh geometry={xiphoidGeo}     material={sternumMat} />}

      {/* Right-side ribs — BackSide because parent scale.x<0 inverts normals */}
      {ribGeos.map((geo, i) => geo && <mesh key={i} geometry={geo} material={ribMatRight} />)}

      {/* Left-side ribs — extra scale.x=-1 cancels the parent inversion → FrontSide */}
      <group scale={[-1, 1, 1]}>
        {ribGeos.map((geo, i) => geo && <mesh key={i} geometry={geo} material={ribMatLeft} />)}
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

type AnatomyPoseProps = { compareGhost?: boolean }

function AnatomyPose({ compareGhost = false }: AnatomyPoseProps) {
  const rootRef       = useRef<Group>(null)
  const scapulaRef    = useRef<Group>(null)
  const clavicleRef   = useRef<Group>(null)
  const humerusRef    = useRef<Group>(null)
  const forearmRef    = useRef<Group>(null)
  const glbScapRef    = useRef<Group>(null)   // scapula + muscles GLB complex
  const overlayRef    = useRef<Mesh>(null)

  const { selectedTestId, motionValue, sceneMode, layers } = useViewerStore()
  const profile  = MOTION_PROFILES[selectedTestId]
  const progress = motionValue / 100
  const restrictedMultiplier = sceneMode === 'restricted' ? 0.58 : 1
  const scaled   = compareGhost ? 0 : progress * restrictedMultiplier

  const skinOpacity = compareGhost ? 0.12 : 0.24
  const ribOpacity  = compareGhost ? 0.08 : 0.20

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
  }), [])

  const cuffMats = useMemo(() => ({
    supraspinatus:  new THREE.MeshStandardMaterial({ color: C.supraspinatus, roughness: 0.80 }),
    infraspinatus:  new THREE.MeshStandardMaterial({ color: C.infraspinatus, roughness: 0.80 }),
    teresMinor:     new THREE.MeshStandardMaterial({ color: C.teresMinor,    roughness: 0.80 }),
    subscapularis:  new THREE.MeshStandardMaterial({ color: C.subscapularis, roughness: 0.80 }),
  }), [])

  // Highlight the primary stressed muscle for the active test
  useMemo(() => {
    const primary = profile.primaryMuscle
    for (const [key, mat] of Object.entries(cuffMats) as [keyof typeof cuffMats, THREE.MeshStandardMaterial][]) {
      const isPrimary = key === primary
      mat.emissive.set(isPrimary ? cuffMats[key].color : new THREE.Color(0))
      mat.emissiveIntensity = isPrimary ? 0.30 : 0.0
      mat.opacity = isPrimary ? 1.0 : 0.82
      mat.transparent = !isPrimary
    }
  }, [profile.primaryMuscle, cuffMats])

  const overlayColor = useMemo(() => new Color(profile.overlayColor), [profile.overlayColor])

  useFrame(() => {
    if (!rootRef.current || !scapulaRef.current || !clavicleRef.current
      || !humerusRef.current || !forearmRef.current) return

    rootRef.current.position.x = compareGhost ? 1.55 : sceneMode === 'compare' ? -0.92 : 0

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
      {layers.skin    && <TorsoShell opacity={skinOpacity} />}
      {layers.ribCage && <RibCageLayer opacity={ribOpacity} />}

      {/* ── Scapula complex: scapula bone + all 4 cuff muscles ──────────────
          Group orbits the GH joint so upward rotation & protraction animate
          correctly with the 2:1 scapulohumeral rhythm. */}
      {!compareGhost && (
        <group ref={glbScapRef} position={BP3D_OFFSET}>
          {layers.bones && scapulaGeo && (
            <mesh geometry={scapulaGeo} material={boneMat} />
          )}
          {layers.supraspinatus && supraspinatusGeo && (
            <mesh geometry={supraspinatusGeo} material={cuffMats.supraspinatus} />
          )}
          {layers.infraspinatus && infraspinatusGeo && (
            <mesh geometry={infraspinatusGeo} material={cuffMats.infraspinatus} />
          )}
          {layers.teresMinor && teresMinorGeo && (
            <mesh geometry={teresMinorGeo} material={cuffMats.teresMinor} />
          )}
          {layers.subscapularis && subscapularisGeo && (
            <mesh geometry={subscapularisGeo} material={cuffMats.subscapularis} />
          )}
        </group>
      )}

      {/* Scapulothoracic empty pivot — kept for any future procedural overlays */}
      <group ref={scapulaRef} position={[-0.34, 1.18, -0.22]} rotation={[0.06, 0, 0.50]} />

      {/* ── Clavicle: pivots at SC joint ─────────────────────────────────── */}
      <group ref={clavicleRef} position={[0.18, 1.52, 0.08]}>
        {!compareGhost && layers.bones && clavicleGeo && (
          <mesh geometry={clavicleGeo} material={boneMat} position={CLAVICLE_LOCAL} />
        )}
      </group>

      {/* ── Humerus: pivots at GH joint ──────────────────────────────────── */}
      <group ref={humerusRef} position={[0.90, 1.44, -0.02]}>
        {!compareGhost && layers.bones && humerusGeo && (
          <mesh geometry={humerusGeo} material={boneMat} position={HUMERUS_LOCAL} />
        )}
        {layers.skin && <ArmSkin opacity={skinOpacity} />}
        <group ref={forearmRef} position={[0.04, -1.58, 0.02]}>
          {layers.skin && <ForearmSkin opacity={skinOpacity} />}
        </group>
      </group>

      {/* Stress zone */}
      {!compareGhost && layers.overlay && (
        <mesh ref={overlayRef} position={[0.92, 1.38, 0.22]} rotation={[Math.PI / 2, 0, 0.16]}>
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

export function ShoulderScene() {
  const sceneMode = useViewerStore((state) => state.sceneMode)

  return (
    <div className="canvas-shell">
      <Canvas>
        <color attach="background" args={['#07111f']} />
        <PerspectiveCamera makeDefault position={[0.26, 1.58, 5.4]} fov={34} />
        <ambientLight intensity={1.10} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} />
        <directionalLight position={[-3, 2, 3]} intensity={0.56} color="#7cc4ff" />
        <pointLight position={[1.4, 2.4, 2.8]} intensity={0.44} color="#ffd7c3" />
        <pointLight position={[0.8, 1.6, -3.0]} intensity={0.40} color="#b0c8e0" />
        <AnatomyPose />
        {sceneMode === 'compare' && <AnatomyPose compareGhost />}
        <OrbitControls
          enablePan panSpeed={0.9} screenSpacePanning
          target={[0.45, 0.92, 0]}
          minDistance={3.6} maxDistance={8.4}
        />
      </Canvas>
    </div>
  )
}
