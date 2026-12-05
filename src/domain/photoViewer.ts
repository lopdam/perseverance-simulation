import { type CameraId, cameraById } from './cameras'

export type ViewerState = { camera: CameraId | null; index: number; zoomed: boolean; openedAt: number }

export type ViewerAction =
  | { type: 'open'; camera: CameraId; now: number }
  | { type: 'step'; by: 1 | -1 }
  | { type: 'toggleZoom' }
  | { type: 'close' }

export const closedViewer: ViewerState = { camera: null, index: 0, zoomed: false, openedAt: 0 }

const wrap = (index: number, count: number) => ((index % count) + count) % count

export const photoViewer = (state: ViewerState, action: ViewerAction): ViewerState => {
  switch (action.type) {
    case 'open':
      return { camera: action.camera, index: 0, zoomed: false, openedAt: action.now }
    case 'step':
      return state.camera
        ? { ...state, zoomed: false, index: wrap(state.index + action.by, cameraById(state.camera).photos.length) }
        : state
    case 'toggleZoom':
      return state.camera ? { ...state, zoomed: !state.zoomed } : state
    case 'close':
      return closedViewer
  }
}
