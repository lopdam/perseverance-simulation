import { useState } from 'react'
import type { MarsPhoto } from '../../domain/cameras'

type FrameState = 'loading' | 'revealing' | 'revealed' | 'failed'

type PhotoFrameProps = { photo: MarsPhoto; nextUrl: string; zoomed: boolean; onZoom: () => void }

const preload = (url: string) => {
  new Image().src = url
}

export const PhotoFrame = ({ photo, nextUrl, zoomed, onZoom }: PhotoFrameProps) => {
  const [state, setState] = useState<FrameState>('loading')
  const [attempt, setAttempt] = useState(0)

  const retry = () => {
    setState('loading')
    setAttempt((count) => count + 1)
  }

  return (
    <div className="photo-frame" data-state={state}>
      {state === 'loading' && <p className="photo-status">Receiving from Mars…</p>}
      {state === 'failed' && (
        <p className="photo-status">
          The downlink failed.{' '}
          <button type="button" className="photo-text-button" onClick={retry}>
            Try again
          </button>
        </p>
      )}
      <button
        type="button"
        className="photo-zoom"
        onClick={onZoom}
        aria-label={zoomed ? 'Shrink photo' : 'Enlarge photo'}
        disabled={state === 'failed' || state === 'loading'}
      >
        <img
          key={attempt}
          className="photo-image"
          src={attempt ? `${photo.url}?retry=${attempt}` : photo.url}
          alt={photo.alt}
          onLoad={() => {
            setState('revealing')
            preload(nextUrl)
          }}
          onError={() => setState('failed')}
          onAnimationEnd={() => setState('revealed')}
        />
      </button>
    </div>
  )
}
