import type { LayerKey } from '../../state/viewerStore'
import { useViewerStore } from '../../state/viewerStore'

type LayerGroup = {
  label: string
  keys: { key: LayerKey; label: string; color?: string }[]
}

const LAYER_GROUPS: LayerGroup[] = [
  {
    label: 'Body',
    keys: [
      { key: 'skin', label: 'Outer body (ghost shell)' },
      { key: 'bones', label: 'Bones' },
      { key: 'ribCage', label: 'Rib cage' },
    ],
  },
  {
    label: 'Rotator cuff',
    keys: [
      { key: 'supraspinatus', label: 'Supraspinatus', color: '#e08060' },
      { key: 'infraspinatus', label: 'Infraspinatus', color: '#d06090' },
      { key: 'teresMinor', label: 'Teres minor', color: '#8060c8' },
      { key: 'subscapularis', label: 'Subscapularis', color: '#40a0c8' },
    ],
  },
  {
    label: 'Overlay',
    keys: [{ key: 'overlay', label: 'Stress zone' }],
  },
]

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
