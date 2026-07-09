import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { DemoMediaTabs } from '../demo-media/DemoMediaTabs'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import type { Group } from 'three'

// Test: stand, right arm out to the side at shoulder height, palm down.
// Sweep horizontally across the body — elbow should clear the midline of the nose.
// Restriction: lower posterior rib cage / lat tethering.

const CYCLE    = 7
const HADD_MAX = 2.55  // rad — elbow crosses midline at ~2.45 rad

const T = { moveStart: 0.12, moveEnd: 0.62, holdEnd: 0.82, returnEnd: 0.96 }

function eio(t: number) { return t < 0.5 ? 2*t*t : -1+(4-2*t)*t }
function lerp01(t: number, s: number, e: number) {
  return eio(Math.max(0, Math.min(1, (t-s)/(e-s))))
}

const STEPS = [
  {
    label: 'Start position',
    body: 'Stand facing forward. Raise your right arm straight out to the side at exact shoulder height, palm facing down. Keep the elbow soft.',
  },
  {
    label: 'Sweep across at the same height',
    body: 'Bring the arm horizontally across the front of your body. Maintain shoulder height throughout — neither rising nor dropping the arm to find range.',
  },
  {
    label: 'Note your range',
    body: 'Normal: the elbow clears the midline of your nose. Stopping short — or needing to hike the shoulder — typically means the lower posterior rib cage or lat is tethering the scapula, preventing it from gliding cleanly across the back.',
  },
]

const SKIN  = '#c8987a'
const SHADE = '#b07e66'
const DARK  = '#0c1b30'

function DemoScene({ onStep }: { onStep: (i: number) => void }) {
  const armRef  = useRef<Group>(null!)
  const lastStep = useRef(-1)

  const matSkin  = useMemo(() => new THREE.MeshStandardMaterial({ color: SKIN,  roughness: 0.94 }), [])
  const matShade = useMemo(() => new THREE.MeshStandardMaterial({ color: SHADE, roughness: 0.90 }), [])
  const matFloor = useMemo(() => new THREE.MeshStandardMaterial({ color: DARK,  roughness: 1.0  }), [])

  useFrame(({ clock }) => {
    const t   = (clock.elapsedTime % CYCLE) / CYCLE
    const mv  = lerp01(t, T.moveStart, T.moveEnd)
    const ret = lerp01(t, T.holdEnd,   T.returnEnd)
    const angle = mv * (1 - ret) * HADD_MAX

    // Negative Y rotation sweeps the +X arm forward (+Z) then across (-X)
    armRef.current.rotation.y = -angle

    const step = t < T.moveStart ? 0 : t < T.holdEnd ? 1 : 2
    if (step !== lastStep.current) { lastStep.current = step; onStep(step) }
  })

  return (
    <>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={matFloor}>
        <planeGeometry args={[8, 8]} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 1.28, 0]} material={matSkin}>
        <capsuleGeometry args={[0.22, 0.55, 12, 20]} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.97, 0]} material={matSkin}>
        <sphereGeometry args={[0.23, 16, 16]} />
      </mesh>
      {/* Face — eyes on the +Z face so front of body is unambiguous */}
      <mesh position={[ 0.07, 2.02, 0.21]}>
        <sphereGeometry args={[0.033, 8, 8]} />
        <meshBasicMaterial color="#2a1a0a" />
      </mesh>
      <mesh position={[-0.07, 2.02, 0.21]}>
        <sphereGeometry args={[0.033, 8, 8]} />
        <meshBasicMaterial color="#2a1a0a" />
      </mesh>
      <mesh position={[0, 1.95, 0.228]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshBasicMaterial color={SHADE} />
      </mesh>
      {/* Pelvis bridge */}
      <mesh position={[0, 0.82, 0]} rotation={[0, 0, Math.PI / 2]} material={matSkin}>
        <capsuleGeometry args={[0.12, 0.22, 8, 12]} />
      </mesh>

      {/* Legs */}
      {([0.15, -0.15] as const).map((x) => (
        <group key={x}>
          <mesh position={[x, 0.62, 0]} material={matSkin}>
            <capsuleGeometry args={[0.10, 0.20, 8, 12]} />
          </mesh>
          <mesh position={[x, 0.42, 0]} material={matShade}>
            <sphereGeometry args={[0.12, 12, 12]} />
          </mesh>
          <mesh position={[x, 0.225, 0]} material={matSkin}>
            <capsuleGeometry args={[0.085, 0.20, 8, 12]} />
          </mesh>
          <mesh position={[x, 0.025, 0.07]} rotation={[0.25, 0, 0]} material={matSkin}>
            <capsuleGeometry args={[0.055, 0.08, 6, 8]} />
          </mesh>
        </group>
      ))}

      {/* ── Left arm — static, hanging at side ── */}
      <mesh position={[-0.35, 1.60, 0]} material={matShade}>
        <sphereGeometry args={[0.14, 12, 12]} />
      </mesh>
      <mesh position={[-0.35, 1.315, 0]} material={matSkin}>
        <capsuleGeometry args={[0.09, 0.37, 8, 12]} />
      </mesh>
      <mesh position={[-0.35, 1.03, 0]} material={matShade}>
        <sphereGeometry args={[0.11, 12, 12]} />
      </mesh>
      <mesh position={[-0.35, 0.80, 0]} material={matSkin}>
        <capsuleGeometry args={[0.07, 0.28, 8, 12]} />
      </mesh>
      <mesh position={[-0.35, 0.59, 0]} scale={[0.09, 0.10, 0.08]} material={matShade}>
        <sphereGeometry args={[1, 12, 12]} />
      </mesh>

      {/* ── Right shoulder sphere — stays fixed while arm pivots ── */}
      <mesh position={[0.35, 1.60, 0]} material={matShade}>
        <sphereGeometry args={[0.14, 12, 12]} />
      </mesh>

      {/* ── Right arm — pivots at shoulder for horizontal adduction ── */}
      {/*   rotation.y = 0: arm at +X (side); negative sweep → forward → across */}
      <group ref={armRef} position={[0.35, 1.60, 0]}>
        {/* Upper arm: shoulder to elbow along +X */}
        <mesh position={[0.28, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={matSkin}>
          <capsuleGeometry args={[0.09, 0.38, 8, 12]} />
        </mesh>
        {/* Elbow sphere */}
        <mesh position={[0.56, 0, 0]} material={matShade}>
          <sphereGeometry args={[0.11, 12, 12]} />
        </mesh>
        {/* Forearm */}
        <mesh position={[0.77, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={matSkin}>
          <capsuleGeometry args={[0.07, 0.28, 8, 12]} />
        </mesh>
        {/* Hand */}
        <mesh position={[0.98, 0, 0]} scale={[0.11, 0.08, 0.09]} material={matShade}>
          <sphereGeometry args={[1, 12, 12]} />
        </mesh>
      </group>

      {/* Target marker — elbow crossing midline */}
      <mesh position={[-0.10, 1.60, 0.30]}>
        <sphereGeometry args={[0.07, 14, 14]} />
        <meshBasicMaterial color="#40b070" transparent opacity={0.50} />
      </mesh>
    </>
  )
}

export function Test03DemoModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0)

  return (
    <div className="demo-backdrop" onClick={onClose}>
      <div className="demo-modal" onClick={(e) => e.stopPropagation()}>
        <button className="demo-close" onClick={onClose} aria-label="Close">✕</button>
        <p className="eyebrow" style={{ margin: '0 0 0.4rem' }}>Test 03 · Horizontal adduction</p>
        <h2 className="demo-title">How to perform the test</h2>

        <div className="demo-body">
          <DemoMediaTabs
            title="Test 03 · Horizontal adduction"
            defaultTab="animation"
            videoTitle="Test 03 placeholder video"
            animation={
              <div className="demo-canvas-wrap">
                <Canvas>
                  <color attach="background" args={['#0a1628']} />
                  {/*
                    Slightly elevated and off-centre: shows the full sweep from
                    arm-at-side to arm crossing well past the body midline.
                  */}
                  <PerspectiveCamera makeDefault position={[0.5, 3.5, 4.5]} fov={52} />
                  <ambientLight intensity={1.05} />
                  <directionalLight position={[3, 6, 2]}  intensity={1.5} />
                  <directionalLight position={[-3, 3, -1]} intensity={0.5} color="#7cc4ff" />
                  <pointLight position={[0, 2.5, 1.5]} intensity={0.55} color="#ffd7c3" />
                  <DemoScene onStep={setStep} />
                  <OrbitControls
                    target={[0, 1.6, 0]}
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
