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
        <div className="scene-guidance-card">
          <div>
            <span className="scene-guidance-label">Primary load focus</span>
            <strong>{selectedTest.targetRegionLabel}</strong>
          </div>
          <div>
            <span className="scene-guidance-label">Look for</span>
            <div className="scene-focus-list">
              {selectedTest.overlayNotes.map((note) => (
                <span key={note} className="scene-focus-pill">{note}</span>
              ))}
            </div>
          </div>
        </div>
        {sceneMode === 'compare' && (
          <div className="compare-legend-card">
            <div>
              <span className="scene-guidance-label">Compare mode</span>
              <strong>Restricted pattern vs reference range</strong>
            </div>
            <div className="compare-legend-pills">
              <span className="compare-legend-pill restricted">Left: restricted / symptom-side pattern</span>
              <span className="compare-legend-pill reference">Right: reference / target motion</span>
            </div>
            <p className="muted compare-legend-note">Reference target: {selectedTest.normalRangeLabel}</p>
          </div>
        )}
        {sceneMode === 'compare' ? (
          <div className="compare-scene-grid">
            <div className="compare-scene-column">
              <div className="compare-scene-head restricted">
                <span className="scene-guidance-label">Restricted / symptom-side pattern</span>
                <strong>Reduced available motion</strong>
              </div>
              <ShoulderScene className="canvas-shell" variant="primary" isolatedCompare />
            </div>
            <div className="compare-scene-column">
              <div className="compare-scene-head reference">
                <span className="scene-guidance-label">Reference / target range</span>
                <strong>Fuller available motion</strong>
              </div>
              <ShoulderScene className="canvas-shell" variant="compareReference" isolatedCompare />
            </div>
          </div>
        ) : (
          <ShoulderScene className="canvas-shell" />
        )}
        <div className="viewer-timeline-card">
          <MotionTimeline />
        </div>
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
      </aside>
    </div>
  )
}
