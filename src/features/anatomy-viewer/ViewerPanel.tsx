import { motionTests } from '../../content/movementTests'
import { LayerControls } from './LayerControls'
import { MotionTimeline } from './MotionTimeline'
import { ShoulderScene } from './ShoulderScene'
import { useViewerStore } from '../../state/viewerStore'

export function ViewerPanel() {
  const selectedTestId = useViewerStore((state) => state.selectedTestId)
  const sceneMode = useViewerStore((state) => state.sceneMode)
  const setSelectedTestId = useViewerStore((state) => state.setSelectedTestId)
  const setSceneMode = useViewerStore((state) => state.setSceneMode)

  const selectedTest = motionTests.find((test) => test.id === selectedTestId) ?? motionTests[0]

  return (
    <div className="viewer-layout">
      <section className="viewer-card scene-card">
        <div className="section-header compact">
          <span className="eyebrow">3D explorer</span>
          <h1>{selectedTest.title}</h1>
          <p>{selectedTest.explanation}</p>
        </div>
        <ShoulderScene />
      </section>

      <aside className="viewer-card control-card">
        <div>
          <span className="eyebrow">Scene preset</span>
          <div className="mode-switch">
            {(['normal', 'restricted', 'compare'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`mode-button${sceneMode === mode ? ' active' : ''}`}
                onClick={() => setSceneMode(mode)}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="eyebrow">Diagnostic module</span>
          <div className="test-list">
            {motionTests.map((test) => (
              <button
                key={test.id}
                type="button"
                className={`test-button${selectedTestId === test.id ? ' active' : ''}`}
                onClick={() => setSelectedTestId(test.id)}
              >
                <strong>{test.title}</strong>
                <span>{test.targetRegionLabel}</span>
              </button>
            ))}
          </div>
        </div>

        <LayerControls />
        <MotionTimeline />
      </aside>
    </div>
  )
}
