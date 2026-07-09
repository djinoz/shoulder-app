import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { DemoMediaTabs } from '../demo-media/DemoMediaTabs'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import type { Group } from 'three'

// Test: bring the right hand behind the back in a modest, clearly posterior path.
//
// The user feedback here was simple: the hand should move BEHIND the back only,
// not wrap around the side/front, and it should finish around the mid back rather
// than climbing too high. So this version keeps the upper arm close to the trunk,
// uses a conservative behind-the-back shoulder arc, and gets the extra reach from
// elbow flex once the arm is already behind the torso.
//
// Euler XYZ order (THREE.js default):
//   shoulderRef.rotation.x = 0           (no cross-body sweep)
//   shoulderRef.rotation.y = –IR         (right-arm internal rotation)
//   shoulderRef.rotation.z = +EXT        (small extension arc to bring the arm behind)
//   elbowRef.rotation.z    = –FLEX       (forearm folds up the back once behind)
//
// Verified hold-pose landmarks:
//   hand  ≈ [0.12, 1.04, -0.22]
// The hand clearly finishes on the posterior trunk around mid-back height without
// the hand drifting around to the front.

const CYCLE            = 7
const SHOULDER_SWEEP   = 0.00 // no cross-body sweep — keep the motion as a pure behind-the-back reach
const SHOULDER_IR      = 0.75 // rad ≈ 43° internal rotation — enough to turn the arm in without wrapping it forward
const SHOULDER_EXT     = 0.20 // rad ≈ 11° extension to carry the arm behind the torso
const ELBOW_FLEX       = 1.75 // rad ≈ 100° flex so the hand reaches the mid back after the arm is already behind

const T = { moveStart: 0.12, moveEnd: 0.62, holdEnd: 0.82, returnEnd: 0.96 }

function eio(t: number) { return t < 0.5 ? 2*t*t : -1+(4-2*t)*t }
function lerp01(t: number, s: number, e: number) {
  return eio(Math.max(0, Math.min(1, (t-s)/(e-s))))
}

const STEPS = [
  {
    label: 'Start position',
    body: 'Stand tall with your right arm hanging naturally at your side, palm facing inward. Chest open, shoulder blade sitting flat — not winging.',
  },
  {
    label: 'Place the hand behind the back',
    body: 'Bring the back of your hand behind you and let it settle onto the mid back. Keep the movement in the shoulder rather than hiking the shoulder or twisting through the torso.',
  },
  {
    label: 'Note your range',
    body: 'Normal: from this clean behind-the-back path, some people can climb higher toward the opposite shoulder blade. What matters here is that the hand tracks on the back without twisting the trunk to fake the motion.',
  },
]

const SKIN  = '#c8987a'
const SHADE = '#b07e66'
const DARK  = '#0c1b30'

function DemoScene({ onStep }: { onStep: (i: number) => void }) {
  const shoulderRef = useRef<Group>(null!)
  const elbowRef    = useRef<Group>(null!)
  const lastStep    = useRef(-1)

  const matSkin  = useMemo(() => new THREE.MeshStandardMaterial({ color: SKIN,  roughness: 0.94 }), [])
  const matShade = useMemo(() => new THREE.MeshStandardMaterial({ color: SHADE, roughness: 0.90 }), [])
  const matFloor = useMemo(() => new THREE.MeshStandardMaterial({ color: DARK,  roughness: 1.0  }), [])

  useFrame(({ clock }) => {
    const t   = (clock.elapsedTime % CYCLE) / CYCLE
    const mv  = lerp01(t, T.moveStart, T.moveEnd)
    const ret = lerp01(t, T.holdEnd,   T.returnEnd)
    const s   = mv * (1 - ret)

    // Keep the arm movement simple and clearly posterior: rotate the arm behind
    // the torso first, then add elbow bend only after the hand is tracking on
    // the back so the finish lands around the mid-back.
    shoulderRef.current.rotation.x = -s * SHOULDER_SWEEP
    shoulderRef.current.rotation.y = -s * SHOULDER_IR
    shoulderRef.current.rotation.z =  s * SHOULDER_EXT

    // Strong elbow flex does the mid-back reach here — the key is that the arm
    // is already behind the torso before the forearm folds up the back.
    elbowRef.current.rotation.z = -s * ELBOW_FLEX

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
      {/* Face — eyes on the +Z face so the viewer knows which way is front */}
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

      {/* ── Right shoulder sphere — fixed, bridges torso to arm ── */}
      <mesh position={[0.35, 1.60, 0]} material={matShade}>
        <sphereGeometry args={[0.14, 12, 12]} />
      </mesh>

      {/* ── Right arm ──
          Keep the path simple: rotate the arm behind the torso first, then let the
          forearm fold up the back to a mid-back finish without swinging forward. ── */}
      <group ref={shoulderRef} position={[0.35, 1.60, 0]}>
        {/* Upper arm — hangs straight down; appears to twist but stays in place */}
        <mesh position={[0, -0.28, 0]} material={matSkin}>
          <capsuleGeometry args={[0.09, 0.37, 8, 12]} />
        </mesh>
        {/* Elbow sphere — stays relaxed while the shoulder rotates the arm behind the body */}
        <mesh position={[0, -0.565, 0]} material={matShade}>
          <sphereGeometry args={[0.11, 12, 12]} />
        </mesh>
        {/* Forearm pivot — folds the hand up to the mid back once the upper arm is already behind */}
        <group ref={elbowRef} position={[0, -0.565, 0]}>
          <mesh position={[0, -0.21, 0]} material={matSkin}>
            <capsuleGeometry args={[0.07, 0.26, 8, 12]} />
          </mesh>
          <mesh position={[0, -0.43, 0]} scale={[0.09, 0.10, 0.08]} material={matShade}>
            <sphereGeometry args={[1, 12, 12]} />
          </mesh>
        </group>
      </group>

      {/* Target — mid-back landing zone for the hand */}
      <mesh position={[0.12, 1.04, -0.22]}>
        <sphereGeometry args={[0.06, 14, 14]} />
        <meshBasicMaterial color="#40b070" transparent opacity={0.55} />
      </mesh>
    </>
  )
}

export function Test04DemoModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0)

  return (
    <div className="demo-backdrop" onClick={onClose}>
      <div className="demo-modal" onClick={(e) => e.stopPropagation()}>
        <button className="demo-close" onClick={onClose} aria-label="Close">✕</button>
        <p className="eyebrow" style={{ margin: '0 0 0.4rem' }}>Test 04 · Hand behind back</p>
        <h2 className="demo-title">How to perform the test</h2>

        <div className="demo-body">
          <DemoMediaTabs
            title="Test 04 · Hand behind back"
            defaultTab="animation"
            videoTitle="Test 04 placeholder video"
            animation={
              <div className="demo-canvas-wrap">
                <Canvas>
                  <color attach="background" args={['#0a1628']} />
                  {/*
                    Camera almost straight behind: prioritize the posterior read so
                    the viewer sees the forearm disappear behind the trunk before the
                    hand climbs up the back.
                  */}
                  <PerspectiveCamera makeDefault position={[0.35, 2.05, -5.8]} fov={48} />
                  <ambientLight intensity={1.05} />
                  <directionalLight position={[3, 6, 2]}  intensity={1.5} />
                  <directionalLight position={[-3, 3, -1]} intensity={0.5} color="#7cc4ff" />
                  <pointLight position={[0, 2.5, -2]} intensity={0.70} color="#ffd7c3" />
                  <DemoScene onStep={setStep} />
                  <OrbitControls
                    target={[0, 1.4, -0.08]}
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
