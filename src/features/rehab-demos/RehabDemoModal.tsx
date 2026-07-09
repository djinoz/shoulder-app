import { useEffect, useState, type ReactNode } from 'react'
import type { RehabModule } from '../../content/movementTests'
import { DemoMediaTabs } from '../demo-media/DemoMediaTabs'

type RehabDrillId = RehabModule['mobilityDrill']['id']

type DemoStep = {
  label: string
  body: string
}

type DemoConfig = {
  section: string
  title: string
  subtitle: string
  note: string
  steps: DemoStep[]
  Stage: () => ReactNode
}

const LOOP_MS = 6000
const STEP_MS = LOOP_MS / 3

function ExerciseStage({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className="rehab-demo-stage">
      <svg viewBox="0 0 320 220" className={`rehab-demo-svg ${className}`} role="img" aria-hidden="true">
        <rect x="0" y="0" width="320" height="220" rx="28" className="rehab-demo-bg" />
        <rect x="22" y="176" width="276" height="10" rx="5" className="rehab-demo-floor" />
        {children}
      </svg>
    </div>
  )
}

function PronePressUpStage() {
  return (
    <ExerciseStage className="prone-press-up-stage">
      <rect x="78" y="142" width="112" height="24" rx="12" className="body-fill" />
      <circle cx="204" cy="152" r="16" className="body-fill" />
      <line x1="90" y1="158" x2="70" y2="176" className="limb-line" />
      <line x1="116" y1="158" x2="100" y2="178" className="limb-line" />
      <line x1="132" y1="148" x2="132" y2="174" className="arm-line static" />
      <line x1="160" y1="148" x2="160" y2="174" className="arm-line static" />
      <g className="prone-press-up-anim">
        <rect x="116" y="116" width="84" height="22" rx="11" className="body-fill accent" />
        <line x1="124" y1="126" x2="110" y2="164" className="arm-line" />
        <line x1="188" y1="126" x2="202" y2="164" className="arm-line" />
        <circle cx="212" cy="118" r="15" className="body-fill" />
      </g>
      <path d="M214 108 C228 100, 238 112, 230 124" className="breath-wave" />
    </ExerciseStage>
  )
}

function SideLyingDiagonalRaiseStage() {
  return (
    <ExerciseStage className="side-lying-diagonal-stage">
      <line x1="98" y1="140" x2="192" y2="140" className="limb-line static" />
      <line x1="98" y1="140" x2="72" y2="168" className="limb-line static" />
      <line x1="132" y1="140" x2="110" y2="168" className="limb-line static" />
      <rect x="104" y="116" width="74" height="20" rx="10" className="body-fill" />
      <circle cx="190" cy="126" r="16" className="body-fill" />
      <g className="diagonal-raise-arm">
        <line x1="126" y1="124" x2="202" y2="70" className="arm-line" />
        <circle cx="205" cy="68" r="7" className="accent-fill" />
      </g>
      <line x1="120" y1="124" x2="94" y2="138" className="arm-line static" />
      <path d="M214 78 C224 72, 236 74, 246 84" className="target-arc" />
    </ExerciseStage>
  )
}

function BandErHoldStage() {
  return (
    <ExerciseStage className="band-er-stage">
      <line x1="160" y1="62" x2="160" y2="148" className="limb-line static" />
      <circle cx="160" cy="44" r="16" className="body-fill" />
      <line x1="160" y1="84" x2="122" y2="118" className="limb-line static" />
      <line x1="160" y1="84" x2="196" y2="116" className="limb-line static" />
      <line x1="160" y1="148" x2="132" y2="176" className="limb-line static" />
      <line x1="160" y1="148" x2="186" y2="176" className="limb-line static" />
      <line x1="96" y1="86" x2="96" y2="146" className="anchor-line" />
      <circle cx="96" cy="78" r="7" className="anchor-dot" />
      <line x1="160" y1="104" x2="126" y2="104" className="arm-line static" />
      <g className="band-er-forearm">
        <line x1="126" y1="104" x2="126" y2="68" className="arm-line" />
        <line x1="96" y1="78" x2="126" y2="68" className="band-line" />
      </g>
      <path d="M132 58 A22 22 0 0 0 146 86" className="target-arc" />
    </ExerciseStage>
  )
}

function RotationalPressDownStage() {
  return (
    <ExerciseStage className="rotational-press-stage">
      <line x1="152" y1="66" x2="152" y2="148" className="limb-line static" />
      <circle cx="152" cy="46" r="16" className="body-fill" />
      <line x1="152" y1="148" x2="128" y2="176" className="limb-line static" />
      <line x1="152" y1="148" x2="176" y2="176" className="limb-line static" />
      <line x1="246" y1="62" x2="246" y2="156" className="anchor-line" />
      <circle cx="246" cy="54" r="7" className="anchor-dot" />
      <g className="rotational-press-arm">
        <line x1="152" y1="90" x2="184" y2="88" className="arm-line" />
        <line x1="184" y1="88" x2="206" y2="118" className="arm-line" />
        <line x1="206" y1="118" x2="246" y2="54" className="band-line" />
      </g>
      <path d="M180 84 C198 76, 214 88, 214 108" className="target-arc" />
    </ExerciseStage>
  )
}

function SupineReachHoldStage() {
  return (
    <ExerciseStage className="supine-reach-stage">
      <rect x="94" y="140" width="110" height="24" rx="12" className="body-fill" />
      <circle cx="214" cy="152" r="16" className="body-fill" />
      <line x1="108" y1="158" x2="88" y2="176" className="limb-line static" />
      <line x1="140" y1="158" x2="124" y2="176" className="limb-line static" />
      <line x1="116" y1="148" x2="116" y2="98" className="arm-line static" />
      <g className="supine-reach-arm">
        <line x1="144" y1="148" x2="180" y2="94" className="arm-line" />
        <circle cx="183" cy="92" r="7" className="accent-fill" />
      </g>
      <path d="M188 86 C198 78, 214 78, 226 88" className="breath-wave" />
    </ExerciseStage>
  )
}

function HalfKneelingLandminePressStage() {
  return (
    <ExerciseStage className="landmine-press-stage">
      <line x1="152" y1="70" x2="152" y2="138" className="limb-line static" />
      <circle cx="152" cy="50" r="16" className="body-fill" />
      <line x1="152" y1="138" x2="122" y2="176" className="limb-line static" />
      <line x1="152" y1="138" x2="198" y2="138" className="limb-line static" />
      <line x1="198" y1="138" x2="224" y2="176" className="limb-line static" />
      <line x1="72" y1="176" x2="250" y2="176" className="bench-line" />
      <g className="landmine-bar">
        <line x1="150" y1="94" x2="214" y2="52" className="bar-line" />
        <circle cx="214" cy="52" r="8" className="accent-fill" />
      </g>
      <line x1="152" y1="94" x2="180" y2="86" className="arm-line static" />
      <path d="M188 52 L232 32" className="target-arc straight" />
    </ExerciseStage>
  )
}

function ReverseTableHoldStage() {
  return (
    <ExerciseStage className="reverse-table-stage">
      <g className="reverse-table-body">
        <line x1="108" y1="122" x2="188" y2="122" className="limb-line static" />
        <circle cx="204" cy="116" r="15" className="body-fill" />
        <line x1="118" y1="122" x2="96" y2="168" className="arm-line static" />
        <line x1="176" y1="122" x2="194" y2="168" className="arm-line static" />
        <line x1="118" y1="122" x2="102" y2="172" className="limb-line static" />
        <line x1="172" y1="122" x2="186" y2="172" className="limb-line static" />
      </g>
      <path d="M216 96 C226 84, 244 82, 256 92" className="breath-wave" />
    </ExerciseStage>
  )
}

function BenchSupportedRowStage() {
  return (
    <ExerciseStage className="bench-row-stage">
      <line x1="70" y1="136" x2="208" y2="124" className="bench-line" />
      <line x1="82" y1="136" x2="66" y2="172" className="bench-line" />
      <line x1="194" y1="124" x2="210" y2="172" className="bench-line" />
      <line x1="132" y1="84" x2="112" y2="136" className="limb-line static" />
      <line x1="132" y1="84" x2="168" y2="128" className="limb-line static" />
      <line x1="132" y1="84" x2="164" y2="92" className="limb-line static" />
      <circle cx="132" cy="66" r="15" className="body-fill" />
      <line x1="168" y1="128" x2="156" y2="176" className="limb-line static" />
      <line x1="112" y1="136" x2="94" y2="176" className="limb-line static" />
      <g className="bench-row-arm">
        <line x1="164" y1="92" x2="208" y2="108" className="arm-line" />
        <circle cx="212" cy="110" r="7" className="accent-fill" />
      </g>
      <path d="M192 90 C206 80, 222 84, 232 96" className="target-arc" />
    </ExerciseStage>
  )
}

const DEMOS: Record<RehabDrillId, DemoConfig> = {
  'prone-press-up': {
    section: 'Open drill · Front-lower rib cage',
    title: 'Prone breathing-supported press-up',
    subtitle: 'Lift the chest gently while keeping the low back quiet and the breath broad through the front rib cage.',
    note: 'This is a small opening drill. It should feel like a chest-and-rib-cage expansion experiment, not a hard spinal push-up.',
    steps: [
      {
        label: 'Set the base',
        body: 'Lie prone with forearms under you. Let the lower ribs stay heavy on the floor and soften the jaw and neck.',
      },
      {
        label: 'Press up and breathe',
        body: 'Gently press through the forearms to float the chest up just enough to create space through the sternum. Breathe quietly into the front and side ribs.',
      },
      {
        label: 'Hold without hinging',
        body: 'Stay tall through the chest without cranking into the low back. If the shoulders pinch or the low back dominates, back off the height.',
      },
    ],
    Stage: PronePressUpStage,
  },
  'side-lying-diagonal-raise': {
    section: 'Strengthen drill · Front-lower rib cage',
    title: 'Side-lying diagonal raise',
    subtitle: 'Train a smoother shoulder blade upward-rotation path without shrugging or twisting the trunk.',
    note: 'The animation shows a long diagonal reach. The real version can be unloaded or lightly loaded.',
    steps: [
      {
        label: 'Side-lying setup',
        body: 'Lie on your side with the lower body stacked and the top shoulder relaxed away from the ear.',
      },
      {
        label: 'Reach on a diagonal',
        body: 'Sweep the top arm up and slightly forward on a long diagonal. Think reach, not yank.',
      },
      {
        label: 'Own the lower',
        body: 'Lower slowly without letting the rib cage roll backward. Keep the neck quiet and the shoulder blade moving smoothly.',
      },
    ],
    Stage: SideLyingDiagonalRaiseStage,
  },
  'band-er-hold': {
    section: 'Open drill · Upper back / posterior ribs',
    title: 'Reached external-rotation hold with light band',
    subtitle: 'Reach slightly forward first, then rotate out against a light band while keeping the elbow parked by the side.',
    note: 'The reach matters here — it keeps the shoulder from collapsing into a pinned-back posture before the rotation begins.',
    steps: [
      {
        label: 'Reach first',
        body: 'Stand tall with a light band anchored in front of you. Let the shoulder blade glide slightly forward instead of squeezing it back.',
      },
      {
        label: 'Rotate out',
        body: 'Keep the elbow by the ribs and rotate the forearm outward. The movement should come from the shoulder, not from arching or flaring the elbow.',
      },
      {
        label: 'Hold the shape',
        body: 'Pause in the opened position while keeping the collarbones relaxed and the upper back broad.',
      },
    ],
    Stage: BandErHoldStage,
  },
  'rotational-press-down': {
    section: 'Strengthen drill · Upper back / posterior ribs',
    title: 'Rotational cable press-down pattern',
    subtitle: 'Pull from the rib cage and shoulder blade, then finish down toward the opposite pocket without shrugging.',
    note: 'Use a light cable or band. This should feel like clean trunk-and-scapula sequencing, not a heavy lat yank.',
    steps: [
      {
        label: 'Start tall',
        body: 'Face the anchor with soft knees and stacked ribs. Begin with the working hand around chest height.',
      },
      {
        label: 'Press down on a diagonal',
        body: 'Rotate the trunk slightly and press the handle down toward the opposite hip. Let the shoulder blade help, but keep the neck quiet.',
      },
      {
        label: 'Return with control',
        body: 'Come back slowly so the rib cage does not pop forward and the arm does not get yanked back by the cable.',
      },
    ],
    Stage: RotationalPressDownStage,
  },
  'supine-reach-hold': {
    section: 'Open drill · Lower posterior rib cage',
    title: 'Supine 120° reach breathing hold',
    subtitle: 'Reach long through the arm while keeping the low ribs soft and the back body heavy on the floor.',
    note: 'This is a reach-and-breathe drill. The goal is quiet scapular glide and better posterior expansion, not brute-force stretching.',
    steps: [
      {
        label: 'Reach to the ceiling',
        body: 'Lie on your back with one arm lifted to about 120°. Let the shoulder blade float around the rib cage instead of pinning it down.',
      },
      {
        label: 'Breathe into the back',
        body: 'Keep the reach and take slow breaths so the back and side ribs widen against the floor.',
      },
      {
        label: 'Stay long, not tense',
        body: 'Maintain a long reach without clenching the fist or flattening the neck. Ease off if the front of the shoulder grabs.',
      },
    ],
    Stage: SupineReachHoldStage,
  },
  'half-kneeling-landmine-press': {
    section: 'Strengthen drill · Lower posterior rib cage',
    title: 'Half-kneeling landmine press',
    subtitle: 'Press up and slightly forward while the trunk stays organized and the shoulder blade rotates cleanly.',
    note: 'The half-kneeling base reduces cheating from the lower back and helps the press stay rib-cage-driven.',
    steps: [
      {
        label: 'Build the kneeling base',
        body: 'Set up in half-kneeling with the ribs stacked over the pelvis. Hold the bar close to the shoulder.',
      },
      {
        label: 'Press on the arc',
        body: 'Drive the bar up and forward without shrugging or leaning back. Let the shoulder blade rotate around the rib cage.',
      },
      {
        label: 'Return under control',
        body: 'Bring the bar back down smoothly so the trunk does not twist or dump forward.',
      },
    ],
    Stage: HalfKneelingLandminePressStage,
  },
  'reverse-table-hold': {
    section: 'Open drill · Anterior chest',
    title: 'Reverse-table chest-opening hold',
    subtitle: 'Lift the sternum and hips just enough to open the front body while keeping the shoulders broad.',
    note: 'Think chest opening and scapular support, not jamming the shoulders into end-range extension.',
    steps: [
      {
        label: 'Hands behind you',
        body: 'Sit with hands behind the hips and fingers turned out as tolerated. Plant the feet and soften the throat.',
      },
      {
        label: 'Lift into the table',
        body: 'Press the feet and hands down to float the hips up. Let the sternum rise as the shoulder blades stay broad on the back.',
      },
      {
        label: 'Hold without collapse',
        body: 'Keep the chest open without letting the shoulders dump forward or the neck crank backward.',
      },
    ],
    Stage: ReverseTableHoldStage,
  },
  'bench-supported-row': {
    section: 'Strengthen drill · Anterior chest',
    title: 'Bench-supported rotational row',
    subtitle: 'Use the bench for support, then row with a small trunk turn so the shoulder and thorax share the load.',
    note: 'This should feel controlled and heavy through the mid-back, not like wrenching the elbow as high as possible.',
    steps: [
      {
        label: 'Load the support side',
        body: 'Place one hand on the bench and let the spine stay long. The support side should feel steady, not collapsed.',
      },
      {
        label: 'Row and rotate slightly',
        body: 'Pull the working elbow toward the ribs while allowing a small, smooth trunk turn — just enough to share the motion.',
      },
      {
        label: 'Lower with reach',
        body: 'Lower the weight all the way back into a long reach instead of dropping it or hanging in the front of the shoulder.',
      },
    ],
    Stage: BenchSupportedRowStage,
  },
}

export function RehabDemoModal({ drillId, onClose }: { drillId: RehabDrillId; onClose: () => void }) {
  const config = DEMOS[drillId]
  const [step, setStep] = useState(0)
  const Stage = config.Stage

  useEffect(() => {
    const startedAt = window.setInterval(() => {
      setStep((current) => (current + 1) % config.steps.length)
    }, STEP_MS)

    return () => window.clearInterval(startedAt)
  }, [config.steps.length])

  return (
    <div className="demo-backdrop" onClick={onClose}>
      <div className="demo-modal rehab-demo-modal" onClick={(event) => event.stopPropagation()}>
        <button className="demo-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <p className="eyebrow rehab-demo-eyebrow">{config.section}</p>
        <h2 className="demo-title">{config.title}</h2>
        <p className="rehab-demo-subtitle">{config.subtitle}</p>

        <div className="demo-body rehab-demo-body">
          <DemoMediaTabs
            key={drillId}
            title={config.title}
            defaultTab="video"
            videoTitle={`${config.title} placeholder video`}
            animation={
              <div>
                <Stage />
                <p className="rehab-demo-note">{config.note}</p>
              </div>
            }
          />

          <div className="demo-steps rehab-demo-steps">
            <p className="demo-hint">Looping demonstration · step changes every {STEP_MS / 1000}s</p>
            {config.steps.map((item, index) => (
              <div key={item.label} className={`demo-step${step === index ? ' active' : ''}`}>
                <div className="demo-step-num">{index + 1}</div>
                <div>
                  <strong>{item.label}</strong>
                  <p>{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
