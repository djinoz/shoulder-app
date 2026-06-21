import { useViewerStore } from '../../state/viewerStore'

export function MotionTimeline() {
  const motionValue = useViewerStore((state) => state.motionValue)
  const setMotionValue = useViewerStore((state) => state.setMotionValue)

  return (
    <div>
      <div className="timeline-header">
        <span className="eyebrow">Motion scrubber</span>
        <strong>{motionValue}°</strong>
      </div>
      <input
        className="timeline-slider"
        type="range"
        min={0}
        max={100}
        value={motionValue}
        onChange={(event) => setMotionValue(Number(event.target.value))}
      />
      <p className="muted">Use this as the shared state that will later drive glTF animation clips.</p>
    </div>
  )
}
