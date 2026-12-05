import { useCallback, useEffect, useReducer } from 'react'
import { type CameraId, cameraById } from '../domain/cameras'
import { closedViewer, photoViewer } from '../domain/photoViewer'

const STEP_KEYS: Record<string, 1 | -1> = { ArrowRight: 1, ArrowLeft: -1 }

export const usePhotoViewer = () => {
  const [state, dispatch] = useReducer(photoViewer, closedViewer)
  const isOpen = state.camera !== null

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      const by = STEP_KEYS[event.key]
      if (!by) return
      event.preventDefault()
      dispatch({ type: 'step', by })
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  const open = useCallback((camera: CameraId) => dispatch({ type: 'open', camera, now: Date.now() }), [])
  const next = useCallback(() => dispatch({ type: 'step', by: 1 }), [])
  const prev = useCallback(() => dispatch({ type: 'step', by: -1 }), [])
  const toggleZoom = useCallback(() => dispatch({ type: 'toggleZoom' }), [])
  const close = useCallback(() => dispatch({ type: 'close' }), [])

  const camera = state.camera ? cameraById(state.camera) : null
  return { state, camera, isOpen, open, next, prev, toggleZoom, close }
}
