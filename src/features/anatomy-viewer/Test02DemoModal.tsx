import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { DemoMediaTabs } from '../demo-media/DemoMediaTabs'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import type { Group } from 'three'

// Test: stand with elbows bent 90° pinned to sides, forearms pointing forward.
// External rotation = both forearms fall outward symmetrically.
// Normal: roughly 60° — forearms reach side.

const CYCLE  = 6
const ER_MAX = 1.047  // rad — 60°

const T = { erStart: 0.12, erEnd: 0.60, holdEnd: 0.80, returnEnd: 0.95 }

function eio(t: number) { return t < 0.5 ? 2*t*t : -1+(4-2*t)*t }
function lerp01(t: number, s: number, e: number) {
  return eio(Math.max(0, Math.min(1, (t-s)/(e-s))))
}

const STEPS = [
  {
    label: 'Start position',
    body: 'Stand tall, elbows bent to 90° and pinned firmly against your sides. Forearms point straight forward, parallel to the floor.',
  },
  {
    label: 'Rotate out — keep elbows anchored',
    body: 'Let both forearms rotate outward symmetrically, as if opening a book. Elbows must stay glued to the body throughout — flaring them to gain range is compensation, not rotation.',
  },
  {
    label: 'Note your range',
    body: 'Normal is roughly 60° — forearms reaching out to the sides. Stopping well short usually means the upper back ribs are staying closed, preventing the shoulder socket from opening cleanly behind the joint.',
  },
]

const SKIN  = '#c8987a'
const SHADE = '#b07e66'
const DARK  = '#0c1b30'

function DemoScene({ onStep }: { onStep: (i: number) => void }) {
  const rightRef = useRef<Group>(null!)
  const leftRef  = useRef<Group>(null!)
  const lastStep = useRef(-1)

  const matSkin  = useMemo(() => new THREE.MeshStandardMaterial({ color: SKIN,  roughness: 0.94 }), [])
  const matShade = useMemo(() => new THREE.MeshStandardMaterial({ color: SHADE, roughness: 0.90 }), [])
  const matFloor = useMemo(() => new THREE.MeshStandardMaterial({ color: DARK,  roughness: 1.0  }), [])

  useFrame(({ clock }) => {
    const t   = (clock.elapsedTime % CYCLE) / CYCLE
    const er  = lerp01(t, T.erStart, T.erEnd)
    const ret = lerp01(t, T.holdEnd, T.returnEnd)
    const angle = er * (1 - ret) * ER_MAX

    rightRef.current.rotation.y =  angle
    leftRef.current.rotation.y  = -angle

    const step = t < T.erStart ? 0 : t < T.holdEnd ? 1 : 2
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
          {/* Thigh */}
          <mesh position={[x, 0.62, 0]} material={matSkin}>
            <capsuleGeometry args={[0.10, 0.20, 8, 12]} />
          </mesh>
          {/* Knee */}
          <mesh position={[x, 0.42, 0]} material={matShade}>
            <sphereGeometry args={[0.12, 12, 12]} />
          </mesh>
          {/* Shin */}
          <mesh position={[x, 0.225, 0]} material={matSkin}>
            <capsuleGeometry args={[0.085, 0.20, 8, 12]} />
          </mesh>
          {/* Foot */}
          <mesh position={[x, 0.025, 0.07]} rotation={[0.25, 0, 0]} material={matSkin}>
            <capsuleGeometry args={[0.055, 0.08, 6, 8]} />
          </mesh>
        </group>
      ))}

      {/* ── Right arm ── */}
      <mesh position={[0.35, 1.60, 0]} material={matShade}>
        <sphereGeometry args={[0.14, 12, 12]} />
      </mesh>
      {/* Upper arm hangs along –Y: no rotation needed */}
      <mesh position={[0.35, 1.315, 0]} material={matSkin}>
        <capsuleGeometry args={[0.09, 0.37, 8, 12]} />
      </mesh>
      <mesh position={[0.35, 1.03, 0]} material={matShade}>
        <sphereGeometry args={[0.11, 12, 12]} />
      </mesh>
      {/* Forearm pivot at elbow — starts pointing +Z, rotates outward on Y */}
      <group ref={rightRef} position={[0.35, 1.03, 0]}>
        <mesh position={[0, 0, 0.22]} rotation={[Math.PI / 2, 0, 0]} material={matSkin}>
          <capsuleGeometry args={[0.07, 0.26, 8, 12]} />
        </mesh>
        <mesh position={[0, 0, 0.44]} scale={[0.09, 0.08, 0.11]} material={matShade}>
          <sphereGeometry args={[1, 12, 12]} />
        </mesh>
      </group>

      {/* ── Left arm ── */}
      <mesh position={[-0.35, 1.60, 0]} material={matShade}>
        <sphereGeometry args={[0.14, 12, 12]} />
      </mesh>
      <mesh position={[-0.35, 1.315, 0]} material={matSkin}>
        <capsuleGeometry args={[0.09, 0.37, 8, 12]} />
      </mesh>
      <mesh position={[-0.35, 1.03, 0]} material={matShade}>
        <sphereGeometry args={[0.11, 12, 12]} />
      </mesh>
      <group ref={leftRef} position={[-0.35, 1.03, 0]}>
        <mesh position={[0, 0, 0.22]} rotation={[Math.PI / 2, 0, 0]} material={matSkin}>
          <capsuleGeometry args={[0.07, 0.26, 8, 12]} />
        </mesh>
        <mesh position={[0, 0, 0.44]} scale={[0.09, 0.08, 0.11]} material={matShade}>
          <sphereGeometry args={[1, 12, 12]} />
        </mesh>
      </group>

      {/* Target markers — where forearms reach at normal 60° ER */}
      {([0.80, -0.80] as const).map((x) => (
        <mesh key={x} position={[x, 1.03, 0.23]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.07, 0.12, 28]} />
          <meshBasicMaterial color="#40b070" transparent opacity={0.50} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  )
}

export function Test02DemoModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0)

  return (
    <div className="demo-backdrop" onClick={onClose}>
      <div className="demo-modal" onClick={(e) => e.stopPropagation()}>
        <button className="demo-close" onClick={onClose} aria-label="Close">✕</button>
        <p className="eyebrow" style={{ margin: '0 0 0.4rem' }}>Test 02 · External rotation at side</p>
        <h2 className="demo-title">How to perform the test</h2>

        <div className="demo-body">
          <DemoMediaTabs
            title="Test 02 · External rotation at side"
            defaultTab="animation"
            videoTitle="Test 02 placeholder video"
            animation={
              <div className="demo-canvas-wrap">
                <Canvas>
                  <color attach="background" args={['#0a1628']} />
                  <PerspectiveCamera makeDefault position={[0, 1.6, 5]} fov={50} />
                  <ambientLight intensity={1.05} />
                  <directionalLight position={[3, 6, 2]}  intensity={1.5} />
                  <directionalLight position={[-3, 3, -1]} intensity={0.5} color="#7cc4ff" />
                  <pointLight position={[0, 2.5, 1.5]} intensity={0.55} color="#ffd7c3" />
                  <DemoScene onStep={setStep} />
                  <OrbitControls
                    target={[0, 1.3, 0]}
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
