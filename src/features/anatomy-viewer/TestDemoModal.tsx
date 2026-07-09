import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { DemoMediaTabs } from '../demo-media/DemoMediaTabs'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import type { Group } from 'three'

// ── Animation ────────────────────────────────────────────────────────────────
// Test: lie on back, knees bent, arms at 90° abduction with elbows bent 90°,
// forearms pointing up. External rotation = forearms fall back toward the floor.
// Normal: wrists reach (or nearly reach) the floor.

const CYCLE   = 7      // seconds per loop
const ER_MAX  = 1.73   // rad — wrist just touches floor at this angle

const T = { erStart: 0.12, erEnd: 0.66, holdEnd: 0.84, returnEnd: 0.97 }

function eio(t: number) { return t < 0.5 ? 2*t*t : -1+(4-2*t)*t }
function lerp01(t: number, s: number, e: number) {
  return eio(Math.max(0, Math.min(1, (t-s)/(e-s))))
}

// ── Steps ────────────────────────────────────────────────────────────────────

const STEPS = [
  {
    label: 'Start position',
    body:  'Lie on your back with knees bent and feet flat on the floor. Raise both arms out to the sides to shoulder height. Bend elbows to 90° so forearms point straight up toward the ceiling.',
  },
  {
    label: 'Let gravity do the work',
    body:  'Relax — let both forearms drop backward toward the floor without any forcing. Keep your elbows at shoulder height throughout. This gravity-assisted fall is external rotation of the shoulder joint.',
  },
  {
    label: 'Note your range',
    body:  'Normal: wrists reach (or nearly reach) the floor with roughly a 30° bend. Stopping well short means the front lower rib cage or sternum is restricting shoulder external rotation — not the shoulder itself.',
  },
]

// ── Colours ──────────────────────────────────────────────────────────────────

const SKIN  = '#c8987a'
const SHADE = '#b07e66'
const DARK  = '#0c1b30'

// ── Body geometry constants (all in body-group LOCAL space) ───────────────────
//
// Body group position: [0, 0.27, -0.10] world.
// Back of torso (radius 0.27) sits exactly on floor (world Y=0).
// Head points toward world +Z. Feet point toward world -Z (away from head).
//
// Leg triangle — order from torso: hip → knee → foot, all going toward -Z.
//   hip  = [±0.22, -0.27, -0.45]  → world Y=0 (floor), Z=-0.55 ✓
//   knee = [±0.22,  0.10, -0.75]  → world Y=0.37 (raised), Z=-0.85 ✓
//   foot = [±0.22, -0.27, -1.20]  → world Y=0 (floor), Z=-1.30 ✓
//   knee angle ≈ 89.6°
//
// Thigh: midpoint [y=-0.085, z=-0.60],  rotation.x=-0.6813, bodyLen=0.256, r=0.11
// Shin:  midpoint [y=-0.085, z=-0.975], rotation.x=-2.2589, bodyLen=0.403, r=0.09
//
// Arm: local Y=-0.22 (world Y=0.05 — arm rests on floor)
// Elbow pivot X=±1.22. At ER_MAX=1.73 rad wrist world Y≈-0.03 (touches floor). ✓

function DemoScene({ onStep }: { onStep: (i: number) => void }) {
  const rightRef = useRef<Group>(null!)
  const leftRef  = useRef<Group>(null!)
  const lastStep = useRef(-1)

  const matSkin  = useMemo(() => new THREE.MeshStandardMaterial({ color: SKIN,  roughness: 0.94 }), [])
  const matShade = useMemo(() => new THREE.MeshStandardMaterial({ color: SHADE, roughness: 0.90 }), [])
  const matFloor = useMemo(() => new THREE.MeshStandardMaterial({ color: DARK,  roughness: 1.0  }), [])

  useFrame(({ clock }) => {
    const t     = (clock.elapsedTime % CYCLE) / CYCLE
    const er    = lerp01(t, T.erStart,  T.erEnd)
    const ret   = lerp01(t, T.holdEnd,  T.returnEnd)
    const angle = er * (1 - ret) * ER_MAX

    rightRef.current.rotation.x = angle
    leftRef.current.rotation.x  = angle

    const step = t < T.erStart ? 0 : t < T.holdEnd ? 1 : 2
    if (step !== lastStep.current) { lastStep.current = step; onStep(step) }
  })

  return (
    <>
      {/* Floor plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={matFloor}>
        <planeGeometry args={[8, 8]} />
      </mesh>

      {/* ── Body group — back on floor, head toward +Z ───────────────────── */}
      <group position={[0, 0.27, -0.10]}>

        {/* Torso — lying along Z */}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={matSkin}>
          <capsuleGeometry args={[0.27, 0.70, 12, 20]} />
        </mesh>

        {/* Head */}
        <mesh position={[0, 0.02, 0.73]} scale={[0.88, 1.0, 0.88]} material={matSkin}>
          <sphereGeometry args={[0.27, 18, 18]} />
        </mesh>
        {/* Face — camera is above-and-head-end, so face the eyes up (+Y) and
            toward camera (+Z). Z=0.84 puts them on the visible upper-front face. */}
        <mesh position={[ 0.065, 0.22, 0.84]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshBasicMaterial color="#2a1a0a" />
        </mesh>
        <mesh position={[-0.065, 0.22, 0.84]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshBasicMaterial color="#2a1a0a" />
        </mesh>
        <mesh position={[0, 0.14, 0.88]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshBasicMaterial color="#b07e66" />
        </mesh>

        {/* ── Legs — both sides share the same local offsets ─────────────── */}
        {([0.22, -0.22] as const).map((x) => (
          <group key={x} position={[x, 0, 0]}>
            {/* Thigh: hip [-0.27,-0.45] → knee [0.10,-0.75] */}
            <mesh position={[0, -0.085, -0.600]} rotation={[-0.6813, 0, 0]} material={matSkin}>
              <capsuleGeometry args={[0.11, 0.256, 8, 12]} />
            </mesh>
            {/* Knee sphere — covers capsule ends cleanly */}
            <mesh position={[0, 0.10, -0.75]} material={matShade}>
              <sphereGeometry args={[0.135, 14, 14]} />
            </mesh>
            {/* Shin: knee [0.10,-0.75] → foot [-0.27,-1.20] */}
            <mesh position={[0, -0.085, -0.975]} rotation={[-2.2589, 0, 0]} material={matSkin}>
              <capsuleGeometry args={[0.09, 0.403, 8, 12]} />
            </mesh>
          </group>
        ))}

        {/* ── Right arm ──────────────────────────────────────────────────── */}
        {/* Shoulder sphere — bridges torso surface to upper arm */}
        <mesh position={[0.22, -0.10, 0.32]} material={matShade}>
          <sphereGeometry args={[0.16, 14, 14]} />
        </mesh>
        {/* Upper arm — starts at torso surface (X=0.157), ends at elbow (X=1.22) */}
        <mesh position={[0.688, -0.22, 0.32]} rotation={[0, 0, Math.PI / 2]} material={matSkin}>
          <capsuleGeometry args={[0.10, 0.863, 8, 14]} />
        </mesh>
        {/* Elbow sphere */}
        <mesh position={[1.22, -0.22, 0.32]} material={matShade}>
          <sphereGeometry args={[0.12, 14, 14]} />
        </mesh>
        {/* Forearm — starts pointing up (+Y), falls toward head (+Z) on ER */}
        <group ref={rightRef} position={[1.22, -0.22, 0.32]}>
          <mesh position={[0, 0.22, 0]} material={matSkin}>
            <capsuleGeometry args={[0.08, 0.36, 8, 12]} />
          </mesh>
          <mesh position={[0, 0.48, 0]} scale={[0.13, 0.14, 0.10]} material={matShade}>
            <sphereGeometry args={[1, 14, 14]} />
          </mesh>
        </group>

        {/* ── Left arm (mirror of right along X) ─────────────────────────── */}
        <mesh position={[-0.22, -0.10, 0.32]} material={matShade}>
          <sphereGeometry args={[0.16, 14, 14]} />
        </mesh>
        <mesh position={[-0.688, -0.22, 0.32]} rotation={[0, 0, Math.PI / 2]} material={matSkin}>
          <capsuleGeometry args={[0.10, 0.863, 8, 14]} />
        </mesh>
        <mesh position={[-1.22, -0.22, 0.32]} material={matShade}>
          <sphereGeometry args={[0.12, 14, 14]} />
        </mesh>
        <group ref={leftRef} position={[-1.22, -0.22, 0.32]}>
          <mesh position={[0, 0.22, 0]} material={matSkin}>
            <capsuleGeometry args={[0.08, 0.36, 8, 12]} />
          </mesh>
          <mesh position={[0, 0.48, 0]} scale={[0.13, 0.14, 0.10]} material={matShade}>
            <sphereGeometry args={[1, 14, 14]} />
          </mesh>
        </group>

      </group>
      {/* ── ──────────────────────────────────────────────────────────────── */}

      {/* Target floor rings — where wrists reach at full ER */}
      {([1.22, -1.22] as const).map((x) => (
        <mesh key={x} position={[x, 0.004, 0.594]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.12, 0.18, 32]} />
          <meshBasicMaterial color="#40b070" transparent opacity={0.50} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  )
}

// ── Modal ─────────────────────────────────────────────────────────────────────

export function TestDemoModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0)

  return (
    <div className="demo-backdrop" onClick={onClose}>
      <div className="demo-modal" onClick={(e) => e.stopPropagation()}>
        <button className="demo-close" onClick={onClose} aria-label="Close">✕</button>
        <p className="eyebrow" style={{ margin: '0 0 0.4rem' }}>Test 01 · External rotation at 90°</p>
        <h2 className="demo-title">How to perform the test</h2>

        <div className="demo-body">
          <DemoMediaTabs
            title="Test 01 · External rotation at 90°"
            defaultTab="animation"
            videoTitle="Test 01 placeholder video"
            animation={
              <div className="demo-canvas-wrap">
                <Canvas>
                  <color attach="background" args={['#0a1628']} />
                  {/*
                    Camera from above the head end — forearms fall TOWARD the camera
                    as ER happens, making the motion immediately readable.
                  */}
                  <PerspectiveCamera makeDefault position={[0, 3.6, 2.4]} fov={52} />
                  <ambientLight intensity={1.05} />
                  <directionalLight position={[3, 6, 2]}  intensity={1.5} />
                  <directionalLight position={[-3, 3, -1]} intensity={0.5} color="#7cc4ff" />
                  <pointLight position={[0, 2.5, 1.5]} intensity={0.55} color="#ffd7c3" />
                  <DemoScene onStep={setStep} />
                  <OrbitControls
                    target={[0, 0.3, 0]}
                    enablePan={false}
                    minDistance={3}
                    maxDistance={10}
                  />
                </Canvas>
              </div>
            }
          />

          <div className="demo-steps">
            <p className="demo-hint">Drag to rotate the view</p>
            {STEPS.map((s, i) => (
              <div key={i} className={`demo-step${step === i ? ' active' : ''}`}>
                <div className="demo-step-num">{i + 1}</div>
                <div>
                  <strong>{s.label}</strong>
                  <p>{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
