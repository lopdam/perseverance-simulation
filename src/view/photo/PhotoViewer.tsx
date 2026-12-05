import { useEffect, useRef } from 'react'
import { ageLabel, daysAgo, type RoverCamera } from '../../domain/cameras'
import type { ViewerState } from '../../domain/photoViewer'
import { ChevronLeft, ChevronRight, CloseIcon } from './icons'
import { PhotoFrame } from './PhotoFrame'

type PhotoViewerProps = {
  camera: RoverCamera | null
  state: ViewerState
  onNext: () => void
  onPrev: () => void
  onZoom: () => void
  onClose: () => void
}

export const PhotoViewer = ({ camera, state, onNext, onPrev, onZoom, onClose }: PhotoViewerProps) => {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (camera && !element.open) element.showModal()
    if (!camera && element.open) element.close()
  }, [camera])

  const photos = camera?.photos ?? []
  const photo = photos[state.index]
  const next = photos[(state.index + 1) % Math.max(photos.length, 1)]

  return (
    <dialog
      ref={dialog}
      className={state.zoomed ? 'photo-dialog photo-zoomed' : 'photo-dialog'}
      aria-label={camera ? `${camera.name} photo` : 'Mars photo'}
      onClose={onClose}
    >
      {camera && photo && (
        <>
          <button type="button" className="photo-button photo-close" onClick={onClose} aria-label="Back to the rover">
            <CloseIcon />
          </button>
          <div key={`${camera.id}-${state.openedAt}`} className="shutter" aria-hidden="true">
            <span className="shutter-blade shutter-top" />
            <span className="shutter-blade shutter-bottom" />
            <span className="shutter-flash" />
          </div>
          <figure className="photo-figure">
            <PhotoFrame key={photo.id} photo={photo} nextUrl={next.url} zoomed={state.zoomed} onZoom={onZoom} />
            <figcaption className="photo-caption">
              <span className="photo-camera">{camera.name}</span>
              <span>Sol {photo.sol}</span>
              <span>{ageLabel(daysAgo(photo.takenUtc, state.openedAt))}</span>
              <a href={photo.page} target="_blank" rel="noreferrer">
                NASA/JPL-Caltech
              </a>
            </figcaption>
          </figure>
          <nav className="photo-nav" aria-label="Photos from this camera">
            <button type="button" className="photo-button" onClick={onPrev} aria-label="Previous photo">
              <ChevronLeft />
            </button>
            <span className="photo-count">
              {state.index + 1} / {photos.length}
            </span>
            <button type="button" className="photo-button" onClick={onNext} aria-label="Next photo">
              <ChevronRight />
            </button>
          </nav>
        </>
      )}
    </dialog>
  )
}
