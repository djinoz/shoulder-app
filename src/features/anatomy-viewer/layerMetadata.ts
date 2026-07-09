import type { LayerKey } from '../../state/viewerStore'

export type LayerOption = {
  key: LayerKey
  label: string
  color?: string
}

export type LayerGroup = {
  label: string
  keys: LayerOption[]
}

export const LAYER_GROUPS: LayerGroup[] = [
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

export const LAYER_LABELS = Object.fromEntries(
  LAYER_GROUPS.flatMap((group) => group.keys.map(({ key, label }) => [key, label])),
) as Record<LayerKey, string>
