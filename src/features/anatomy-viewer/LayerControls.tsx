import { useViewerStore } from '../../state/viewerStore'
import { LAYER_GROUPS } from './layerMetadata'

export function LayerControls() {
  const layers = useViewerStore((state) => state.layers)
  const toggleLayer = useViewerStore((state) => state.toggleLayer)

  return (
    <div>
      <span className="eyebrow">Visible layers</span>
      {LAYER_GROUPS.map((group) => (
        <div key={group.label} className="layer-group">
          <span className="layer-group-label">{group.label}</span>
          <div className="toggle-list">
            {group.keys.map(({ key, label, color }) => (
              <label key={key} className="toggle-item">
                <input
                  type="checkbox"
                  checked={layers[key]}
                  onChange={() => toggleLayer(key)}
                />
                {color && (
                  <span className="layer-swatch" style={{ background: color }} />
                )}
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
