import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import type { Group } from 'three'

// Test: stand and slide the right hand up the back toward the opposite shoulder blade.
//
// The key motion is strong shoulder INTERNAL ROTATION (humerus spins in its socket —
// the elbow stays below the shoulder while the arm rotates around its own long axis).
// The elbow then flexes in the rotated frame: because of the IR, local-Z flex swings
// the forearm BEHIND and UP the back rather than forward.
//
// Euler XYZ order (THREE.js default):
//   shoulderRef.rotation.y  = –IR  (–Y = IR for right arm: elbow orientation rotates backward)
//   elbowRef.rotation.z     = –FLEX (–Z in the IR-rotated frame swings forearm behind + up)
//
// Verified hand endpoint ≈ [0.33, 1.37, –0.25] world — mid-back, behind the torso. ✓

const CYCLE       = 7
const SHOULDER_IR = 1.50  // rad — strong IR: orient elbow to face backward
const ELBOW_FLEX  = 2.50  // rad — flex drives forearm behind and up the back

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
    label: 'Slide the hand up the back',
    body: 'Bring the back of your hand to your lower back, then slide it upward toward the opposite shoulder blade. No twisting the spine — keep the torso square and the front of the chest long.',
  },
  {
    label: 'Note your range',
    body: 'Normal: the back of the hand reaches roughly the lower edge of the opposite shoulder blade. Stopping low usually means the anterior chest is staying closed and the scapula cannot glide backward and downward freely.',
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

    // Step 1 – Internal rotation: humerus spins in socket, elbow orientation rotates backward.
    // No shoulder extension — the upper arm stays roughly at the side (anatomically correct).
    shoulderRef.current.rotation.y = -s * SHOULDER_IR

    // Step 2 – Elbow flex around the LOCAL Z axis of the IR-rotated arm.
    // After –1.5 rad IR, local-Z ≈ world –X, so this axis swings the forearm
    // BEHIND (–Z world) and UP (+Y world), sliding the hand up the back.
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
          shoulderRef rotates only around Y (IR). Because the elbow is on the
          local Y axis, its world position never moves — the humerus spins in
          the socket exactly as it does anatomically. ── */}
      <group ref={shoulderRef} position={[0.35, 1.60, 0]}>
        {/* Upper arm — hangs straight down; appears to twist but stays in place */}
        <mesh position={[0, -0.28, 0]} material={matSkin}>
          <capsuleGeometry args={[0.09, 0.37, 8, 12]} />
        </mesh>
        {/* Elbow sphere — child of shoulderRef; stays at world [0.35, 1.035, 0] */}
        <mesh position={[0, -0.565, 0]} material={matShade}>
          <sphereGeometry args={[0.11, 12, 12]} />
        </mesh>
        {/* Forearm pivot — rotation.z in IR-rotated frame = behind+up swing */}
        <group ref={elbowRef} position={[0, -0.565, 0]}>
          <mesh position={[0, -0.21, 0]} material={matSkin}>
            <capsuleGeometry args={[0.07, 0.26, 8, 12]} />
          </mesh>
          <mesh position={[0, -0.43, 0]} scale={[0.09, 0.10, 0.08]} material={matShade}>
            <sphereGeometry args={[1, 12, 12]} />
          </mesh>
        </group>
      </group>

      {/* Target — approximate lower edge of opposite shoulder blade */}
      <mesh position={[0.05, 1.45, -0.25]}>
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
          <div className="demo-canvas-wrap">
            <Canvas>
              <color attach="background" args={['#0a1628']} />
              {/*
                Camera behind and to the right: watch the arm disappear behind
                the torso and the hand rise up toward the opposite shoulder blade.
              */}
              <PerspectiveCamera makeDefault position={[2, 2.2, -5]} fov={48} />
              <ambientLight intensity={1.05} />
              <directionalLight position={[3, 6, 2]}  intensity={1.5} />
              <directionalLight position={[-3, 3, -1]} intensity={0.5} color="#7cc4ff" />
              <pointLight position={[0, 2.5, -2]} intensity={0.70} color="#ffd7c3" />
              <DemoScene onStep={setStep} />
              <OrbitControls
                target={[0.2, 1.4, 0]}
                enablePan={false}
                minDistance={3}
                maxDistance={10}
              />
            </Canvas>
          </div>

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
