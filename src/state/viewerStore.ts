import { create } from 'zustand'
import type { MovementTestId } from '../content/movementTests'

export type LayerKey =
  | 'skin'
  | 'bones'
  | 'ribCage'
  | 'supraspinatus'
  | 'infraspinatus'
  | 'teresMinor'
  | 'subscapularis'
  | 'overlay'

export type SceneMode = 'normal' | 'restricted' | 'compare'

const DEFAULT_LAYERS: Record<LayerKey, boolean> = {
  skin: false,
  bones: true,
  ribCage: true,
  supraspinatus: true,
  infraspinatus: true,
  teresMinor: true,
  subscapularis: true,
  overlay: true,
}

type ViewerState = {
  selectedTestId: MovementTestId
  sceneMode: SceneMode
  motionValue: number
  layers: Record<LayerKey, boolean>
  setSelectedTestId: (id: ViewerState['selectedTestId']) => void
  setSceneMode: (mode: SceneMode) => void
  setMotionValue: (value: number) => void
  toggleLayer: (key: LayerKey) => void
}

export const useViewerStore = create<ViewerState>((set) => ({
  selectedTestId: 'er90',
  sceneMode: 'restricted',
  motionValue: 40,
  layers: DEFAULT_LAYERS,
  setSelectedTestId: (selectedTestId) => set({ selectedTestId }),
  setSceneMode: (sceneMode) => set({ sceneMode }),
  setMotionValue: (motionValue) => set({ motionValue }),
  toggleLayer: (key) =>
    set((state) => ({
      layers: {
        ...state.layers,
        [key]: !state.layers[key],
      },
    })),
}))
